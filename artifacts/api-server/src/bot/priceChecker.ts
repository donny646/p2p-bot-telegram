import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { fetchBestP2PPrice } from "./cryptobot";
import { fetchBinanceP2PPrice } from "./binance";
import { bot, UKRAINIAN_BANKS, getTranslationsForChat } from "./telegramBot";
import { logger } from "../lib/logger";

const CHECK_INTERVAL_MS = 5_000;

const SOURCE_LABELS: Record<string, string> = {
  binance: "Binance P2P",
  cryptopay: "CryptoPay",
};

async function fetchPrice(currency: string, source: string, amount?: number): Promise<number | null> {
  if (source === "binance") {
    return fetchBinanceP2PPrice(currency, "UAH", amount);
  }
  return fetchBestP2PPrice(currency);
}

async function runCheck() {
  logger.info("Running P2P price check");

  try {
    const alerts = await db
      .select()
      .from(alertsTable)
      .where(eq(alertsTable.active, true));

    if (alerts.length === 0) {
      logger.info("No active alerts to check");
      return;
    }

    // Fetch prices per alert (amount may differ between alerts)
    const priceResults = await Promise.all(
      alerts.map(async (alert) => {
        const source = alert.source ?? "cryptopay";
        const amount = alert.amount ? parseFloat(alert.amount) : undefined;
        const price = await fetchPrice(alert.currency, source, amount);
        return { alertId: alert.id, price };
      })
    );

    const priceByAlertId = Object.fromEntries(
      priceResults.map((r) => [r.alertId, r.price])
    );

    logger.info({ priceByAlertId }, "Fetched current prices");

    for (const alert of alerts) {
      const source = alert.source ?? "cryptopay";
      const currentPrice = priceByAlertId[alert.id];
      if (currentPrice === null || currentPrice === undefined) continue;

      const targetPrice = parseFloat(alert.targetPrice);
      const amount = alert.amount ? parseFloat(alert.amount) : undefined;

      if (currentPrice <= targetPrice) {
        logger.info(
          { alertId: alert.id, currency: alert.currency, source, currentPrice, targetPrice },
          "Price alert triggered"
        );

        try {
          const t = getTranslationsForChat(alert.telegramChatId);
          const bankList = UKRAINIAN_BANKS.map((b) => `• ${b}`).join("\n");
          const sourceLabel = SOURCE_LABELS[source] ?? source;
          const amountLine = amount ? t.amountNote(amount.toLocaleString("uk-UA")) : "";

          await bot.sendMessage(
            alert.telegramChatId,
            t.alertTriggered(
              alert.currency,
              sourceLabel,
              currentPrice.toLocaleString("uk-UA"),
              targetPrice.toLocaleString("uk-UA"),
              amountLine,
              bankList,
            ),
            { parse_mode: "Markdown" }
          );

          await db
            .update(alertsTable)
            .set({
              triggeredAt: new Date(),
              triggerCount: alert.triggerCount + 1,
              active: false,
            })
            .where(eq(alertsTable.id, alert.id));

          logger.info({ alertId: alert.id }, "Alert notification sent and deactivated");
        } catch (err) {
          logger.error({ err, alertId: alert.id }, "Failed to send alert notification");
        }
      }
    }
  } catch (err) {
    logger.error({ err }, "Price checker error");
  }
}

export function startPriceChecker() {
  logger.info({ intervalMs: CHECK_INTERVAL_MS }, "Starting P2P price checker");

  const loop = async () => {
    await runCheck();
    setTimeout(loop, CHECK_INTERVAL_MS);
  };

  loop();
}

import TelegramBot from "node-telegram-bot-api";
import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { fetchBestP2PPrice } from "./cryptobot";
import { fetchBinanceP2PPrice, fetchBinanceP2PSellPrice } from "./binance";
import { logger } from "../lib/logger";
import { translations, Lang } from "./translations";
import { fetchCryptoBotP2PData } from "./gramClient";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) throw new Error("TELEGRAM_BOT_TOKEN environment variable is required");

const BOT_PASSWORD = process.env.BOT_PASSWORD;
if (!BOT_PASSWORD) throw new Error("BOT_PASSWORD environment variable is required");

export const bot = new TelegramBot(token, { polling: true });

const verifiedUsers = new Set<string>();
const userLanguage = new Map<string, Lang>();

export const SUPPORTED_CURRENCIES = ["BTC", "ETH", "USDT", "SOL"];

export const UKRAINIAN_BANKS = [
  "Monobank", "PrivatBank", "А-Банк", "Ощадбанк",
  "ПУМБ", "Sportbank", "Raiffeisen Bank", "Укрсиббанк",
];

const SOURCES = { binance: "Binance P2P", cryptopay: "CryptoPay" };

function lang(chatId: string): Lang {
  return userLanguage.get(chatId) ?? "uk";
}

function tr(chatId: string) {
  return translations[lang(chatId)];
}

// ─── Keyboards ────────────────────────────────────────────────────────────────

function getMainKeyboard(chatId: string) {
  const t = tr(chatId);
  return {
    keyboard: [
      [{ text: t.btnCryptoChoices }, { text: t.btnMarketAnalysis }],
      [{ text: t.btnProfitCounter }, { text: t.btnCryptoBotAnalysis }],
      [{ text: t.btnMyAlerts }, { text: t.btnCancelAll }],
      [{ text: "🌐 Language" }],
    ],
    resize_keyboard: true,
    one_time_keyboard: false,
  };
}

function getCryptoBotCurrencyKeyboard(chatId: string) {
  const rows: TelegramBot.KeyboardButton[][] = [];
  for (let i = 0; i < SUPPORTED_CURRENCIES.length; i += 3) {
    rows.push(SUPPORTED_CURRENCIES.slice(i, i + 3).map((c) => ({ text: `🤖 ${c}` })));
  }
  rows.push([{ text: tr(chatId).btnBack }]);
  return { keyboard: rows, resize_keyboard: true, one_time_keyboard: false };
}

function getLanguageKeyboard() {
  return {
    keyboard: [
      [{ text: "🇺🇦 Українська" }, { text: "🇬🇧 English" }, { text: "🇷🇺 Русский" }],
    ],
    resize_keyboard: true,
    one_time_keyboard: true,
  };
}

function getCurrencyKeyboard(chatId: string) {
  const rows: TelegramBot.KeyboardButton[][] = [];
  for (let i = 0; i < SUPPORTED_CURRENCIES.length; i += 3) {
    rows.push(SUPPORTED_CURRENCIES.slice(i, i + 3).map((c) => ({ text: c })));
  }
  rows.push([{ text: tr(chatId).btnBack }]);
  return { keyboard: rows, resize_keyboard: true, one_time_keyboard: false };
}

function getAnalysisCurrencyKeyboard(chatId: string) {
  const t = tr(chatId);
  const rows: TelegramBot.KeyboardButton[][] = [];
  for (let i = 0; i < SUPPORTED_CURRENCIES.length; i += 3) {
    rows.push(SUPPORTED_CURRENCIES.slice(i, i + 3).map((c) => ({ text: `📊 ${c}` })));
  }
  rows.push([{ text: t.btnAllCurrencies }]);
  rows.push([{ text: t.btnBack }]);
  return { keyboard: rows, resize_keyboard: true, one_time_keyboard: false };
}

function getProfitCurrencyKeyboard(chatId: string) {
  const rows: TelegramBot.KeyboardButton[][] = [];
  for (let i = 0; i < SUPPORTED_CURRENCIES.length; i += 3) {
    rows.push(SUPPORTED_CURRENCIES.slice(i, i + 3).map((c) => ({ text: `💰 ${c}` })));
  }
  rows.push([{ text: tr(chatId).btnBack }]);
  return { keyboard: rows, resize_keyboard: true, one_time_keyboard: false };
}

function getMarketKeyboard(chatId: string) {
  const t = tr(chatId);
  return {
    keyboard: [
      [{ text: t.btnBinance }, { text: t.btnCryptoPay }],
      [{ text: t.btnBack }],
    ],
    resize_keyboard: true,
    one_time_keyboard: false,
  };
}

// ─── State ────────────────────────────────────────────────────────────────────

type UserState = {
  step: string;
  currency?: string;
  source?: "binance" | "cryptopay";
  targetPrice?: number;
  amount?: number;
  profitCurrency?: string;
};

const userState: Record<string, UserState> = {};

// ─── Price helper ─────────────────────────────────────────────────────────────

async function fetchPrice(currency: string, source: "binance" | "cryptopay", amount?: number): Promise<number | null> {
  if (source === "binance") return fetchBinanceP2PPrice(currency, "UAH", amount);
  return fetchBestP2PPrice(currency);
}

// ─── /start ───────────────────────────────────────────────────────────────────

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id.toString();
  if (verifiedUsers.has(chatId)) {
    userState[chatId] = { step: "idle" };
    await sendWelcome(chatId);
    return;
  }
  userState[chatId] = { step: "awaiting_password" };
  await bot.sendMessage(chatId, tr(chatId).passwordPrompt, { parse_mode: "Markdown" });
});

bot.onText(/\/alerts/, async (msg) => {
  const chatId = msg.chat.id.toString();
  if (!verifiedUsers.has(chatId)) { await sendAccessDenied(chatId); return; }
  await showAlerts(chatId);
});

bot.onText(/\/cancel/, async (msg) => {
  const chatId = msg.chat.id.toString();
  if (!verifiedUsers.has(chatId)) { await sendAccessDenied(chatId); return; }
  await cancelAllAlerts(chatId);
});

// ─── Main message handler ─────────────────────────────────────────────────────

bot.on("message", async (msg) => {
  if (!msg.text) return;
  const chatId = msg.chat.id.toString();
  const text = msg.text.trim();
  if (text.startsWith("/")) return;

  const state = userState[chatId] ?? { step: "idle" };
  const t = tr(chatId);

  // ── Password verification ──
  if (state.step === "awaiting_password" || !verifiedUsers.has(chatId)) {
    if (text === BOT_PASSWORD) {
      verifiedUsers.add(chatId);
      userState[chatId] = { step: "idle" };
      await bot.sendMessage(chatId, t.accessGranted, { parse_mode: "Markdown" });
      await sendWelcome(chatId);
    } else {
      userState[chatId] = { step: "awaiting_password" };
      await bot.sendMessage(chatId, t.wrongPassword, { parse_mode: "Markdown" });
    }
    return;
  }

  // ── Language selection button ──
  if (text === "🌐 Language") {
    await bot.sendMessage(chatId, tr(chatId).languageSelect, {
      parse_mode: "Markdown",
      reply_markup: getLanguageKeyboard(),
    });
    return;
  }

  if (text === "🇺🇦 Українська") {
    userLanguage.set(chatId, "uk");
    await bot.sendMessage(chatId, translations.uk.languageSet, { parse_mode: "Markdown", reply_markup: getMainKeyboard(chatId) });
    return;
  }
  if (text === "🇬🇧 English") {
    userLanguage.set(chatId, "en");
    await bot.sendMessage(chatId, translations.en.languageSet, { parse_mode: "Markdown", reply_markup: getMainKeyboard(chatId) });
    return;
  }
  if (text === "🇷🇺 Русский") {
    userLanguage.set(chatId, "ru");
    await bot.sendMessage(chatId, translations.ru.languageSet, { parse_mode: "Markdown", reply_markup: getMainKeyboard(chatId) });
    return;
  }

  // ── Back button (all languages) ──
  const backTexts = [translations.uk.btnBack, translations.en.btnBack, translations.ru.btnBack];
  if (backTexts.includes(text)) {
    userState[chatId] = { step: "idle" };
    await bot.sendMessage(chatId, t.mainMenu, { reply_markup: getMainKeyboard(chatId) });
    return;
  }

  // ── Crypto choices ──
  if (text === t.btnCryptoChoices) {
    userState[chatId] = { step: "idle" };
    await bot.sendMessage(chatId, t.chooseCurrency, { reply_markup: getCurrencyKeyboard(chatId) });
    return;
  }

  // ── Market analysis ──
  if (text === t.btnMarketAnalysis) {
    userState[chatId] = { step: "awaiting_analysis_currency" };
    await bot.sendMessage(chatId, t.analysisCurrencyPrompt, {
      parse_mode: "Markdown",
      reply_markup: getAnalysisCurrencyKeyboard(chatId),
    });
    return;
  }

  // All currencies (analysis) — match across all languages
  const allCurrTexts = [translations.uk.btnAllCurrencies, translations.en.btnAllCurrencies, translations.ru.btnAllCurrencies];
  if (allCurrTexts.includes(text)) {
    await showMarketAnalysis(chatId, null);
    return;
  }

  if (text.startsWith("📊 ") && SUPPORTED_CURRENCIES.includes(text.replace("📊 ", ""))) {
    await showMarketAnalysis(chatId, text.replace("📊 ", ""));
    return;
  }

  // ── CryptoBot P2P analysis ──
  if (text === t.btnCryptoBotAnalysis) {
    userState[chatId] = { step: "awaiting_cryptobot_currency" };
    await bot.sendMessage(chatId, t.cryptoBotAnalysisCurrencyPrompt, {
      parse_mode: "Markdown",
      reply_markup: getCryptoBotCurrencyKeyboard(chatId),
    });
    return;
  }

  if (text.startsWith("🤖 ") && SUPPORTED_CURRENCIES.includes(text.replace("🤖 ", ""))) {
    const cbCurrency = text.replace("🤖 ", "");
    await showCryptoBotAnalysis(chatId, cbCurrency);
    userState[chatId] = { step: "idle" };
    return;
  }

  // ── Profit counter ──
  if (text === t.btnProfitCounter) {
    userState[chatId] = { step: "awaiting_profit_currency" };
    await bot.sendMessage(chatId, t.profitCurrencyPrompt, {
      parse_mode: "Markdown",
      reply_markup: getProfitCurrencyKeyboard(chatId),
    });
    return;
  }

  if (text.startsWith("💰 ") && SUPPORTED_CURRENCIES.includes(text.replace("💰 ", ""))) {
    const profitCurrency = text.replace("💰 ", "");
    userState[chatId] = { step: "awaiting_profit_amount", profitCurrency };
    await bot.sendMessage(chatId, t.profitAmountPrompt(profitCurrency), { parse_mode: "Markdown" });
    return;
  }

  if (state.step === "awaiting_profit_amount" && state.profitCurrency) {
    const investment = parseFloat(text.replace(/[, ]/g, ""));
    if (isNaN(investment) || investment <= 0) {
      await bot.sendMessage(chatId, t.invalidAmount);
      return;
    }
    await showProfitCalculation(chatId, state.profitCurrency, investment);
    userState[chatId] = { step: "idle" };
    return;
  }

  // ── My alerts / Cancel ──
  if (text === t.btnMyAlerts) { await showAlerts(chatId); return; }
  if (text === t.btnCancelAll) { await cancelAllAlerts(chatId); return; }

  // ── Step 1: currency selected ──
  if (SUPPORTED_CURRENCIES.includes(text.toUpperCase())) {
    userState[chatId] = { step: "awaiting_source", currency: text.toUpperCase() };
    await bot.sendMessage(chatId, t.chooseMarket(text.toUpperCase()), {
      parse_mode: "Markdown",
      reply_markup: getMarketKeyboard(chatId),
    });
    return;
  }

  // ── Step 2: market source selected ──
  if (state.step === "awaiting_source" && state.currency) {
    let source: "binance" | "cryptopay" | null = null;
    if (text === t.btnBinance) source = "binance";
    else if (text === t.btnCryptoPay) source = "cryptopay";

    if (!source) {
      await bot.sendMessage(chatId, t.chooseMarketInvalid, { reply_markup: getMarketKeyboard(chatId) });
      return;
    }

    userState[chatId] = { step: "awaiting_price", currency: state.currency, source };

    const currentPrice = await fetchPrice(state.currency, source);
    const priceInfo = currentPrice
      ? t.currentPrice(SOURCES[source], currentPrice.toLocaleString("uk-UA"))
      : "";

    await bot.sendMessage(chatId, t.enterPrice(SOURCES[source], priceInfo), { parse_mode: "Markdown" });
    return;
  }

  // ── Step 3: price entered ──
  if (state.step === "awaiting_price" && state.currency && state.source) {
    const price = parseFloat(text.replace(/[, ]/g, ""));
    if (isNaN(price) || price <= 0) {
      await bot.sendMessage(chatId, t.invalidNumber);
      return;
    }

    if (state.source === "binance") {
      userState[chatId] = { ...state, step: "awaiting_amount", targetPrice: price };
      await bot.sendMessage(chatId, t.enterAmountWithPrice(price.toLocaleString("uk-UA")), { parse_mode: "Markdown" });
      return;
    }

    await saveAlert({ chatId, currency: state.currency, source: state.source, price });
    return;
  }

  // ── Step 4: amount entered (Binance only) ──
  if (state.step === "awaiting_amount" && state.currency && state.source && state.targetPrice) {
    const amount = parseFloat(text.replace(/[, ]/g, ""));
    if (isNaN(amount) || amount <= 0) {
      await bot.sendMessage(chatId, t.invalidAmount);
      return;
    }
    await saveAlert({ chatId, currency: state.currency, source: state.source, price: state.targetPrice, amount });
    return;
  }

  if (state.step === "idle") {
    await bot.sendMessage(chatId, t.defaultPrompt, { reply_markup: getMainKeyboard(chatId) });
  }
});

// ─── Save alert ───────────────────────────────────────────────────────────────

async function saveAlert({
  chatId, currency, source, price, amount,
}: { chatId: string; currency: string; source: "binance" | "cryptopay"; price: number; amount?: number }) {
  const t = tr(chatId);
  try {
    await db.insert(alertsTable).values({
      telegramChatId: chatId,
      currency,
      targetPrice: price.toString(),
      source,
      amount: amount ? amount.toString() : undefined,
    });

    userState[chatId] = { step: "idle" };

    const amountLine = amount ? t.amountLine(amount.toLocaleString("uk-UA")) : "";

    await bot.sendMessage(
      chatId,
      t.alertCreated(currency, SOURCES[source], price.toLocaleString("uk-UA"), amountLine),
      { parse_mode: "Markdown", reply_markup: getMainKeyboard(chatId) }
    );

    // Immediately check if price already matches
    const currentPrice = await fetchPrice(currency, source, amount);
    if (currentPrice !== null && currentPrice <= price) {
      const bankList = UKRAINIAN_BANKS.map((b) => `• ${b}`).join("\n");
      const amountNote = amount ? t.amountNote(amount.toLocaleString("uk-UA")) : "";
      await bot.sendMessage(
        chatId,
        t.alertTriggeredNow(
          currency, SOURCES[source],
          currentPrice.toLocaleString("uk-UA"),
          price.toLocaleString("uk-UA"),
          amountNote, bankList
        ),
        { parse_mode: "Markdown" }
      );

      await db
        .update(alertsTable)
        .set({ active: false })
        .where(and(eq(alertsTable.telegramChatId, chatId), eq(alertsTable.currency, currency), eq(alertsTable.active, true)));
    }
  } catch (err) {
    logger.error({ err }, "Failed to insert alert");
    await bot.sendMessage(chatId, t.alertSaveError);
  }
}

// ─── Profit calculation ───────────────────────────────────────────────────────

async function showProfitCalculation(chatId: string, currency: string, investment: number) {
  const t = tr(chatId);
  await bot.sendMessage(chatId, t.fetchingPrices);

  const [buyPrice, sellPrice] = await Promise.all([
    fetchBinanceP2PPrice(currency),
    fetchBinanceP2PSellPrice(currency),
  ]);

  if (!buyPrice || !sellPrice) {
    await bot.sendMessage(chatId, t.profitError, { reply_markup: getMainKeyboard(chatId) });
    return;
  }

  const cryptoAmount = investment / buyPrice;
  const revenue = cryptoAmount * sellPrice;
  const profit = revenue - investment;
  const profitPct = ((profit / investment) * 100).toFixed(2);
  const spread = sellPrice - buyPrice;
  const spreadPct = ((spread / buyPrice) * 100).toFixed(2);
  const profitEmoji = profit > 0 ? "🟢" : "🔴";

  await bot.sendMessage(
    chatId,
    t.profitResult(
      currency,
      buyPrice.toLocaleString("uk-UA"),
      sellPrice.toLocaleString("uk-UA"),
      spread.toFixed(2),
      spreadPct,
      investment.toLocaleString("uk-UA"),
      cryptoAmount.toFixed(6),
      revenue.toLocaleString("uk-UA", { maximumFractionDigits: 2 }),
      profit.toLocaleString("uk-UA", { maximumFractionDigits: 2 }),
      profitPct,
      profitEmoji,
    ),
    { parse_mode: "Markdown", reply_markup: getMainKeyboard(chatId) }
  );
}

// ─── Market analysis ──────────────────────────────────────────────────────────

async function showCryptoBotAnalysis(chatId: string, currency: string) {
  const t = tr(chatId);
  await bot.sendMessage(chatId, t.fetchingCryptoBotData);

  const data = await fetchCryptoBotP2PData(currency);

  if (!data) {
    await bot.sendMessage(chatId, t.cryptoBotAnalysisError, { reply_markup: getMainKeyboard(chatId) });
    return;
  }

  if (data.buyOffers.length === 0 && data.sellOffers.length === 0) {
    await bot.sendMessage(chatId, t.cryptoBotAnalysisNoOffers(currency), {
      parse_mode: "Markdown",
      reply_markup: getMainKeyboard(chatId),
    });
    return;
  }

  const spreadEmoji = (data.spreadPct ?? 0) >= 2 ? "🟢" : (data.spreadPct ?? 0) >= 1 ? "🟡" : "🔴";

  const buyOffersText = data.buyOffers
    .slice(0, 5)
    .map((o) => t.cryptoBotOfferRow(
      o.price.toLocaleString("uk-UA"),
      o.minAmount.toLocaleString("uk-UA"),
      o.maxAmount.toLocaleString("uk-UA"),
      o.paymentMethods.slice(0, 2).join(", ")
    ))
    .join("\n") || "—";

  const sellOffersText = data.sellOffers
    .slice(0, 5)
    .map((o) => t.cryptoBotOfferRow(
      o.price.toLocaleString("uk-UA"),
      o.minAmount.toLocaleString("uk-UA"),
      o.maxAmount.toLocaleString("uk-UA"),
      o.paymentMethods.slice(0, 2).join(", ")
    ))
    .join("\n") || "—";

  await bot.sendMessage(
    chatId,
    t.cryptoBotAnalysisResult(
      currency,
      data.bestBuyPrice?.toLocaleString("uk-UA") ?? "N/A",
      data.bestSellPrice?.toLocaleString("uk-UA") ?? "N/A",
      data.spread?.toFixed(2) ?? "N/A",
      data.spreadPct?.toFixed(2) ?? "N/A",
      spreadEmoji,
      data.buyOffers.length,
      data.sellOffers.length,
      buyOffersText,
      sellOffersText,
    ),
    { parse_mode: "Markdown", reply_markup: getMainKeyboard(chatId) }
  );
}

async function showMarketAnalysis(chatId: string, currency: string | null) {
  const t = tr(chatId);
  await bot.sendMessage(chatId, t.fetchingData);

  const currencies = currency ? [currency] : SUPPORTED_CURRENCIES;

  const results = await Promise.all(
    currencies.map(async (cur) => {
      const [buyPrice, sellPrice] = await Promise.all([
        fetchBinanceP2PPrice(cur),
        fetchBinanceP2PSellPrice(cur),
      ]);
      return { currency: cur, buyPrice, sellPrice };
    })
  );

  const lines = results.map(({ currency: cur, buyPrice, sellPrice }) => {
    if (!buyPrice || !sellPrice) return t.analysisUnavailable(cur);
    const spread = sellPrice - buyPrice;
    const spreadPct = ((spread / buyPrice) * 100).toFixed(2);
    const emoji = parseFloat(spreadPct) >= 2 ? "🟢" : parseFloat(spreadPct) >= 1 ? "🟡" : "🔴";
    return t.analysisRow(
      emoji, cur,
      buyPrice.toLocaleString("uk-UA"),
      sellPrice.toLocaleString("uk-UA"),
      spread.toFixed(2),
      spreadPct,
    );
  });

  await bot.sendMessage(
    chatId,
    t.analysisTitle + lines.join("\n\n") + t.analysisFooter,
    { parse_mode: "Markdown", reply_markup: getMainKeyboard(chatId) }
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function sendWelcome(chatId: string) {
  await bot.sendMessage(chatId, tr(chatId).welcome, {
    parse_mode: "Markdown",
    reply_markup: getMainKeyboard(chatId),
  });
}

async function sendAccessDenied(chatId: string) {
  await bot.sendMessage(chatId, tr(chatId).accessDenied, { parse_mode: "Markdown" });
}

async function showAlerts(chatId: string) {
  const t = tr(chatId);
  try {
    const alerts = await db
      .select()
      .from(alertsTable)
      .where(and(eq(alertsTable.telegramChatId, chatId), eq(alertsTable.active, true)));

    if (alerts.length === 0) {
      await bot.sendMessage(chatId, t.noAlerts, { reply_markup: getMainKeyboard(chatId) });
      return;
    }

    const list = alerts
      .map((a, i) => {
        const src = SOURCES[(a.source as "binance" | "cryptopay") ?? "cryptopay"];
        const amountPart = a.amount ? t.alertAmountPart(parseFloat(a.amount).toLocaleString("uk-UA")) : "";
        return t.alertItem(i + 1, a.currency, src, parseFloat(a.targetPrice).toLocaleString("uk-UA"), amountPart);
      })
      .join("\n");

    await bot.sendMessage(chatId, t.alertsList(list), {
      parse_mode: "Markdown",
      reply_markup: getMainKeyboard(chatId),
    });
  } catch (err) {
    logger.error({ err }, "Failed to fetch alerts");
    await bot.sendMessage(chatId, t.alertsLoadError);
  }
}

async function cancelAllAlerts(chatId: string) {
  const t = tr(chatId);
  try {
    await db
      .update(alertsTable)
      .set({ active: false })
      .where(and(eq(alertsTable.telegramChatId, chatId), eq(alertsTable.active, true)));

    await bot.sendMessage(chatId, t.cancelSuccess, { reply_markup: getMainKeyboard(chatId) });
  } catch (err) {
    logger.error({ err }, "Failed to cancel alerts");
    await bot.sendMessage(chatId, t.cancelError);
  }
}

export { fetchPrice };

export function getTranslationsForChat(chatId: string) {
  return translations[userLanguage.get(chatId) ?? "uk"];
}

logger.info("Telegram bot started with polling");

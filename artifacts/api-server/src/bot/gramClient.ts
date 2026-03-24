import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import { NewMessage, NewMessageEvent } from "telegram/events";
import * as fs from "fs";
import { logger } from "../lib/logger";

const SESSION_FILE = "/tmp/gram_session.txt";
const API_ID = parseInt(process.env.TELEGRAM_API_ID ?? "0", 10);
const API_HASH = process.env.TELEGRAM_API_HASH ?? "";

let client: TelegramClient | null = null;
let isConnected = false;

function loadSession(): string {
  // Prefer env secret (persists across restarts), fall back to file
  if (process.env.GRAM_SESSION) return process.env.GRAM_SESSION;
  try {
    if (fs.existsSync(SESSION_FILE)) {
      return fs.readFileSync(SESSION_FILE, "utf-8").trim();
    }
  } catch {}
  return "";
}

export async function getGramClient(): Promise<TelegramClient> {
  if (client && isConnected) return client;

  const sessionStr = loadSession();
  if (!sessionStr) throw new Error("No Telegram session available. Run gram-step1/step2 auth flow.");

  const session = new StringSession(sessionStr);
  client = new TelegramClient(session, API_ID, API_HASH, {
    connectionRetries: 5,
    useWSS: false,
  });

  await client.connect();
  isConnected = true;
  logger.info("GramJS client connected");
  return client;
}

export type P2POffer = {
  price: number;
  minAmount: number;
  maxAmount: number;
  paymentMethods: string[];
  side: "buy" | "sell";
};

export type CryptoBotP2PData = {
  currency: string;
  buyOffers: P2POffer[];
  sellOffers: P2POffer[];
  bestBuyPrice: number | null;
  bestSellPrice: number | null;
  spread: number | null;
  spreadPct: number | null;
};

// Cache to avoid hammering the bot too fast
const cache = new Map<string, { data: CryptoBotP2PData; ts: number }>();
const CACHE_TTL_MS = 30_000;

function waitForMessages(
  gramClient: TelegramClient,
  botPeer: any,
  timeoutMs = 10_000,
  maxMessages = 5
): Promise<string[]> {
  return new Promise((resolve) => {
    const messages: string[] = [];
    const timer = setTimeout(() => {
      gramClient.removeEventHandler(handler, event);
      resolve(messages);
    }, timeoutMs);

    const event = new NewMessage({ fromUsers: [botPeer] });

    async function handler(e: NewMessageEvent) {
      const text = e.message.text ?? "";
      if (text) messages.push(text);
      if (messages.length >= maxMessages) {
        clearTimeout(timer);
        gramClient.removeEventHandler(handler, event);
        resolve(messages);
      }
    }

    gramClient.addEventHandler(handler, event);
  });
}

/**
 * Parse P2P offers from CryptoBot P2P message text.
 * The bot sends structured messages with price, limits, payment methods.
 */
function parseOffers(texts: string[], side: "buy" | "sell"): P2POffer[] {
  const offers: P2POffer[] = [];

  for (const text of texts) {
    // Each "block" in the message is separated by blank lines
    const blocks = text.split(/\n{2,}/);

    for (const block of blocks) {
      // Match price patterns like: 41.50, 41,50, 41.5 UAH or /UAH
      const priceMatch = block.match(/(\d[\d\s]*[.,]\d+)\s*(UAH|грн)?/i) ||
        block.match(/(\d{4,6}(?:[.,]\d+)?)\s*(UAH|грн)/i);

      if (!priceMatch) continue;
      const price = parseFloat(priceMatch[1].replace(/\s/g, "").replace(",", "."));
      if (isNaN(price) || price < 100) continue; // UAH prices are always >100

      // Match limits: 500 – 10 000
      const limitsMatch = block.match(/(\d[\d\s]*)\s*[–—-]\s*(\d[\d\s]*)\s*(UAH|грн)?/i);
      const minAmount = limitsMatch
        ? parseFloat(limitsMatch[1].replace(/\s/g, ""))
        : 0;
      const maxAmount = limitsMatch
        ? parseFloat(limitsMatch[2].replace(/\s/g, ""))
        : 999999;

      // Payment methods after 💳 or on their own line
      const pmLine = block.match(/💳\s*(.+)/);
      const paymentMethods = pmLine
        ? pmLine[1].split(/[,;]/).map((s) => s.trim()).filter(Boolean)
        : [];

      offers.push({ price, minAmount, maxAmount, paymentMethods, side });
    }
  }

  return offers;
}

export async function fetchCryptoBotP2PData(
  currency: string
): Promise<CryptoBotP2PData | null> {
  const cacheKey = currency;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  try {
    const gramClient = await getGramClient();

    // Resolve the CryptoBot P2P entity
    const botEntity = await gramClient.getEntity("CryptoBot");

    // ── Buy side ──
    await gramClient.sendMessage(botEntity, { message: "buy" });
    await new Promise((r) => setTimeout(r, 800));

    // The bot will send a currency selection; pick our currency
    await gramClient.sendMessage(botEntity, { message: currency });
    const buyMessages = await waitForMessages(gramClient, botEntity, 8_000, 8);

    await new Promise((r) => setTimeout(r, 1000));

    // ── Sell side ──
    await gramClient.sendMessage(botEntity, { message: "sell" });
    await new Promise((r) => setTimeout(r, 800));
    await gramClient.sendMessage(botEntity, { message: currency });
    const sellMessages = await waitForMessages(gramClient, botEntity, 8_000, 8);

    const buyOffers = parseOffers(buyMessages, "buy");
    const sellOffers = parseOffers(sellMessages, "sell");

    const bestBuyPrice = buyOffers.length > 0
      ? Math.min(...buyOffers.map((o) => o.price))
      : null;
    const bestSellPrice = sellOffers.length > 0
      ? Math.max(...sellOffers.map((o) => o.price))
      : null;

    const spread = bestBuyPrice !== null && bestSellPrice !== null
      ? bestSellPrice - bestBuyPrice
      : null;
    const spreadPct = spread !== null && bestBuyPrice !== null
      ? (spread / bestBuyPrice) * 100
      : null;

    const data: CryptoBotP2PData = {
      currency,
      buyOffers,
      sellOffers,
      bestBuyPrice,
      bestSellPrice,
      spread,
      spreadPct,
    };

    cache.set(cacheKey, { data, ts: Date.now() });
    logger.info({ currency, bestBuyPrice, bestSellPrice, spreadPct }, "CryptoBot P2P data fetched");
    return data;
  } catch (err) {
    logger.error({ err, currency }, "Failed to fetch CryptoBot P2P data via GramJS");
    return null;
  }
}

export async function disconnectGramClient() {
  if (client) {
    try { await client.disconnect(); } catch {}
    client = null;
    isConnected = false;
  }
}

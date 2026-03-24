import axios from "axios";
import { logger } from "../lib/logger";

interface CacheEntry {
  price: number;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 4_000;

export async function fetchBinanceP2PSellPrice(
  currency: string,
  fiat: string = "UAH",
  amount?: number
): Promise<number | null> {
  const key = `SELL_${currency}_${fiat}_${amount ?? "any"}`;
  const now = Date.now();
  const cached = cache.get(key);

  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.price;
  }

  try {
    const body: Record<string, unknown> = {
      asset: currency.toUpperCase(),
      fiat: fiat.toUpperCase(),
      tradeType: "SELL",
      page: 1,
      rows: 1,
    };

    if (amount && amount > 0) {
      body.transAmount = amount.toString();
    }

    const response = await axios.post<{
      data: Array<{ adv: { price: string } }>;
    }>(
      "https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search",
      body,
      {
        headers: {
          "Content-Type": "application/json",
          "Accept-Encoding": "gzip, deflate, br",
        },
        timeout: 10000,
        decompress: true,
      }
    );

    const offers = response.data?.data;
    if (!offers || offers.length === 0) {
      logger.warn({ currency, fiat, amount }, "No Binance P2P sell offers found");
      return null;
    }

    const bestPrice = parseFloat(offers[0].adv.price);
    cache.set(key, { price: bestPrice, timestamp: now });
    return bestPrice;
  } catch (err) {
    logger.error({ err, currency, fiat }, "Failed to fetch Binance P2P sell price");
    return null;
  }
}

export async function fetchBinanceP2PPrice(
  currency: string,
  fiat: string = "UAH",
  amount?: number
): Promise<number | null> {
  const key = `${currency}_${fiat}_${amount ?? "any"}`;
  const now = Date.now();
  const cached = cache.get(key);

  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.price;
  }

  try {
    const body: Record<string, unknown> = {
      asset: currency.toUpperCase(),
      fiat: fiat.toUpperCase(),
      tradeType: "BUY",
      page: 1,
      rows: 1,
    };

    if (amount && amount > 0) {
      body.transAmount = amount.toString();
    }

    const response = await axios.post<{
      data: Array<{ adv: { price: string; minSingleTransAmount: string; maxSingleTransAmount: string } }>;
    }>(
      "https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search",
      body,
      {
        headers: {
          "Content-Type": "application/json",
          "Accept-Encoding": "gzip, deflate, br",
        },
        timeout: 10000,
        decompress: true,
      }
    );

    const offers = response.data?.data;
    if (!offers || offers.length === 0) {
      logger.warn({ currency, fiat, amount }, "No Binance P2P offers found for these parameters");
      return null;
    }

    const bestPrice = parseFloat(offers[0].adv.price);
    cache.set(key, { price: bestPrice, timestamp: now });
    return bestPrice;
  } catch (err) {
    logger.error({ err, currency, fiat, amount }, "Failed to fetch Binance P2P price");
    return null;
  }
}

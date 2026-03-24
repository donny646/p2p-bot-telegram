import axios from "axios";
import { logger } from "../lib/logger";

const CRYPTOPAY_API_URL = "https://pay.crypt.bot/api/getExchangeRates";

let cachedRates: Record<string, number> = {};
let lastFetchTime = 0;
const CACHE_TTL_MS = 4_000;

async function fetchAllRates(): Promise<Record<string, number>> {
  const now = Date.now();
  if (now - lastFetchTime < CACHE_TTL_MS && Object.keys(cachedRates).length > 0) {
    return cachedRates;
  }

  const token = process.env.CRYPTOPAY_API_TOKEN;
  if (!token) {
    throw new Error("CRYPTOPAY_API_TOKEN environment variable is required");
  }

  const response = await axios.get<{
    ok: boolean;
    result: Array<{ source: string; target: string; rate: string; is_valid: boolean }>;
  }>(CRYPTOPAY_API_URL, {
    headers: { "Crypto-Pay-API-Token": token },
    timeout: 10000,
  });

  if (!response.data.ok || !response.data.result) {
    throw new Error("CryptoPay API returned an error");
  }

  const rates: Record<string, number> = {};
  for (const entry of response.data.result) {
    if (entry.target === "UAH" && entry.is_valid) {
      rates[entry.source] = parseFloat(entry.rate);
    }
  }

  cachedRates = rates;
  lastFetchTime = now;
  return rates;
}

export async function fetchBestP2PPrice(currency: string): Promise<number | null> {
  try {
    const rates = await fetchAllRates();
    const price = rates[currency.toUpperCase()];
    if (price === undefined) {
      logger.warn({ currency }, "No exchange rate found for currency");
      return null;
    }
    return price;
  } catch (err) {
    logger.error({ err, currency }, "Failed to fetch exchange rate from CryptoPay");
    return null;
  }
}

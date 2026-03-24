# CryptoBot P2P Alert Bot — Setup Guide

## Requirements

- Node.js 20+
- pnpm 9+ (`npm install -g pnpm`)
- PostgreSQL database

## Environment Variables / Secrets

Set these environment variables on your hosting server:

| Variable | Description |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Your Telegram bot token from @BotFather |
| `BOT_PASSWORD` | Password users must enter to access the bot |
| `TELEGRAM_API_ID` | API ID from my.telegram.org (for GramJS) |
| `TELEGRAM_API_HASH` | API Hash from my.telegram.org (for GramJS) |
| `GRAM_PHONE` | Phone number used for GramJS account |
| `GRAM_SESSION` | GramJS session string (obtained during initial auth) |
| `CRYPTOPAY_API_TOKEN` | CryptoPay API token |
| `DATABASE_URL` | PostgreSQL connection string |

## First-time GramJS Authentication

If `GRAM_SESSION` is not set, run the auth flow once:

```bash
# Step 1 — request Telegram code
node artifacts/api-server/gram-step1.mjs

# Step 2 — sign in with received code
GRAM_CODE=12345 node artifacts/api-server/gram-step2.mjs
```

The session is saved to `/tmp/gram_session.txt`. Copy its contents and set it as `GRAM_SESSION`.

## Installation

```bash
# Install dependencies
pnpm install

# Run database migrations
pnpm --filter @workspace/db db:push

# Start the bot (development)
pnpm --filter @workspace/api-server dev

# Start the bot (production)
pnpm --filter @workspace/api-server build
pnpm --filter @workspace/api-server start
```

## Production (PM2)

```bash
npm install -g pm2
pnpm --filter @workspace/api-server build
pm2 start artifacts/api-server/dist/index.mjs --name cryptobot
pm2 save
pm2 startup
```

## Project Structure

```
artifacts/
  api-server/
    src/
      bot/
        telegramBot.ts     — main bot logic + handlers
        gramClient.ts      — GramJS client for CryptoBot P2P
        binance.ts         — Binance P2P price fetcher
        cryptobot.ts       — CryptoPay price fetcher
        priceChecker.ts    — background price checker (every 5s)
        translations.ts    — UK / EN / RU translations
lib/
  db/
    src/schema/            — database schema (Drizzle ORM)
```

## Features

- Real-time price alerts for BTC, ETH, USDT, SOL (Binance P2P + CryptoPay)
- CryptoBot P2P live market analysis via GramJS
- Binance P2P market spread analysis
- Profit calculator
- 3 languages: Ukrainian, English, Russian
- Password-protected access

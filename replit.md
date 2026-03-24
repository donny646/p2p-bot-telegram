# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Telegram Bot**: node-telegram-bot-api
- **Scheduling**: node-cron
- **HTTP client**: axios

## Features

### CryptoBot P2P Price Alert Telegram Bot

A Telegram bot that monitors CryptoBot's P2P market prices and sends notifications when prices drop below a user-specified target.

- Users send a target price via Telegram
- Bot checks CryptoBot P2P API every 5 minutes
- Sends a Telegram notification when the price drops below the target
- Supports: BTC, ETH, TON, USDT, BNB, TRX, SOL, USDC
- Prices are compared in RUB
- Alerts are stored in PostgreSQL and deactivated after triggering

**Required secret**: `TELEGRAM_BOT_TOKEN`

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server + Telegram bot
│       └── src/bot/        # Bot logic
│           ├── telegramBot.ts   # Bot commands & conversation
│           ├── priceChecker.ts  # Cron job for price monitoring
│           └── cryptobot.ts     # CryptoBot P2P API client
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           └── alerts.ts   # Price alerts table
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server + Telegram bot runner. Routes live in `src/routes/`, bot logic in `src/bot/`.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`, starts bot and price checker
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /healthz` (full path: `/api/healthz`)
- Bot: `src/bot/telegramBot.ts` — handles Telegram messages and commands
- Checker: `src/bot/priceChecker.ts` — cron job that runs every 5 minutes
- API client: `src/bot/cryptobot.ts` — fetches prices from CryptoBot P2P API
- Depends on: `@workspace/db`, `@workspace/api-zod`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

- `src/schema/alerts.ts` — alerts table (chat ID, currency, target price, active status)
- `drizzle.config.ts` — Drizzle Kit config

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec and Orval codegen config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

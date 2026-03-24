/**
 * Run this script ONCE to authenticate with Telegram and save the session.
 * Usage: npx ts-node src/bot/gramAuth.ts
 * Or: node -r ts-node/register src/bot/gramAuth.ts
 */
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import * as readline from "readline";
import * as fs from "fs";
import * as path from "path";

const SESSION_FILE = path.resolve("/tmp/gram_session.txt");

const API_ID = parseInt(process.env.TELEGRAM_API_ID ?? "0", 10);
const API_HASH = process.env.TELEGRAM_API_HASH ?? "";
const PHONE = process.env.GRAM_PHONE ?? "";

function rl(question: string): Promise<string> {
  const iface = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    iface.question(question, (ans) => {
      iface.close();
      resolve(ans.trim());
    });
  });
}

async function main() {
  const existingSession = fs.existsSync(SESSION_FILE)
    ? fs.readFileSync(SESSION_FILE, "utf-8").trim()
    : "";

  const session = new StringSession(existingSession);
  const client = new TelegramClient(session, API_ID, API_HASH, { connectionRetries: 5 });

  console.log("Connecting to Telegram...");

  await client.start({
    phoneNumber: async () => PHONE || (await rl("Enter your phone number: ")),
    password: async () => rl("Enter your 2FA password (if enabled, else press Enter): "),
    phoneCode: async () => rl("Enter the code you received on Telegram: "),
    onError: (err) => console.error("Auth error:", err),
  });

  const sessionStr = (client.session as StringSession).save();
  fs.writeFileSync(SESSION_FILE, sessionStr, "utf-8");
  console.log("\n✅ Session saved to", SESSION_FILE);
  console.log("You can now start the bot normally.\n");

  await client.disconnect();
  process.exit(0);
}

main().catch(console.error);

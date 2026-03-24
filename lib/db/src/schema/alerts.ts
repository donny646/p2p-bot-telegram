import { pgTable, serial, text, numeric, boolean, timestamp, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  telegramChatId: text("telegram_chat_id").notNull(),
  currency: text("currency").notNull(),
  targetPrice: numeric("target_price", { precision: 20, scale: 8 }).notNull(),
  preferredBank: varchar("preferred_bank", { length: 100 }),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  triggeredAt: timestamp("triggered_at"),
  triggerCount: integer("trigger_count").notNull().default(0),
  source: varchar("source", { length: 20 }).notNull().default("cryptopay"),
  amount: numeric("amount", { precision: 20, scale: 2 }),
});

export const insertAlertSchema = createInsertSchema(alertsTable).omit({
  id: true,
  createdAt: true,
  triggeredAt: true,
  triggerCount: true,
  active: true,
});

export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alertsTable.$inferSelect;

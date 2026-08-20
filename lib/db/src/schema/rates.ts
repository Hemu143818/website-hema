import { pgTable, serial, timestamp, real, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const goldSilverRatesTable = pgTable("gold_silver_rates", {
  id: serial("id").primaryKey(),
  goldRate22k: real("gold_rate_22k").notNull().default(7250), // per gram
  goldRate24k: real("gold_rate_24k").notNull().default(7910), // per gram
  silverRate1g: real("silver_rate_1g").notNull().default(95),  // per gram
  silverRate10g: real("silver_rate_10g").notNull().default(950), // per 10g
  silverRate1kg: real("silver_rate_1kg").notNull().default(95000), // per kg
  sellerRateEditAllowed: boolean("seller_rate_edit_allowed").notNull().default(true),
  updatedBy: integer("updated_by").references(() => usersTable.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertGoldSilverRatesSchema = createInsertSchema(goldSilverRatesTable).omit({ id: true, updatedAt: true });
export type InsertGoldSilverRates = z.infer<typeof insertGoldSilverRatesSchema>;
export type GoldSilverRates = typeof goldSilverRatesTable.$inferSelect;

import { pgTable, text, serial, timestamp, boolean, real, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

import { usersTable } from "./users";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  metal: text("metal").notNull(), // gold | silver
  category: text("category").notNull(),
  price: real("price").notNull(),
  weightGrams: real("weight_grams").notNull(),
  available: boolean("available").notNull().default(true),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  isFeatured: boolean("is_featured").notNull().default(false),
  isNewArrival: boolean("is_new_arrival").notNull().default(false),
  purity: text("purity"),
  makingCharges: real("making_charges").notNull().default(0),
  wastagePercent: real("wastage_percent").notNull().default(0),
  stockCount: integer("stock_count").notNull().default(10),
  sellerId: integer("seller_id").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;

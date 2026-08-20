import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { productsTable } from "./products";

export const preOrdersTable = pgTable("pre_orders", {
  id: serial("id").primaryKey(),
  preOrderNumber: text("pre_order_number").notNull().unique(), // e.g. "BJ-PRE-1001"
  userId: integer("user_id").references(() => usersTable.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "restrict" }),
  productName: text("product_name").notNull(),
  productImage: text("product_image"),
  metal: text("metal").notNull(), // gold | silver
  purity: text("purity"),
  weightGrams: real("weight_grams").notNull(),
  priceAtBooking: real("price_at_booking").notNull(),
  advanceAmount: real("advance_amount").notNull().default(0),
  quantity: integer("quantity").notNull().default(1),
  totalAmount: real("total_amount").notNull(),
  collectionDate: text("collection_date").notNull(), // YYYY-MM-DD
  sellerId: integer("seller_id").references(() => usersTable.id, { onDelete: "set null" }),
  status: text("status").notNull().default("pending"), // pending | confirmed | ready_for_collection | collected | cancelled | expired
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPreOrderSchema = createInsertSchema(preOrdersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPreOrder = z.infer<typeof insertPreOrderSchema>;
export type PreOrder = typeof preOrdersTable.$inferSelect;

import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, productsTable, usersTable, Order, OrderItem } from "@workspace/db";
import { UpdateOrderStatusBody, UpdateOrderStatusParams } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

router.get("/admin/dashboard", requireAdmin, async (_req, res): Promise<void> => {
  const [productStats] = await db.select({
    total: sql<number>`count(*)`,
    gold: sql<number>`sum(case when metal = 'gold' then 1 else 0 end)`,
    silver: sql<number>`sum(case when metal = 'silver' then 1 else 0 end)`,
  }).from(productsTable);

  const [orderStats] = await db.select({
    total: sql<number>`count(*)`,
    pending: sql<number>`sum(case when status = 'pending' then 1 else 0 end)`,
    revenue: sql<number>`sum(total_amount)`,
  }).from(ordersTable);

  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);

  const recentOrders = await db.select().from(ordersTable).orderBy(sql`created_at desc`).limit(5);

  const categoryStats = await db.select({
    category: productsTable.category,
    count: sql<number>`count(*)`,
  }).from(productsTable).groupBy(productsTable.category).orderBy(sql`count(*) desc`).limit(5);

  const recentWithItems = await Promise.all(recentOrders.map(async (order: Order) => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return {
      id: order.id,
      userId: order.userId ?? null,
      status: order.status,
      totalAmount: order.totalAmount,
      shippingName: order.shippingName ?? null,
      shippingAddress: order.shippingAddress ?? null,
      shippingPhone: order.shippingPhone ?? null,
      createdAt: order.createdAt.toISOString(),
      items: items.map((i: OrderItem) => ({
        id: i.id,
        productId: i.productId,
        quantity: i.quantity,
        price: i.price,
        productName: i.productName,
        productImage: i.productImage ?? null,
      })),
    };
  }));

  res.json({
    totalProducts: Number(productStats.total ?? 0),
    goldProducts: Number(productStats.gold ?? 0),
    silverProducts: Number(productStats.silver ?? 0),
    totalOrders: Number(orderStats.total ?? 0),
    pendingOrders: Number(orderStats.pending ?? 0),
    totalUsers: Number(userCount.count ?? 0),
    totalRevenue: Number(orderStats.revenue ?? 0),
    recentOrders: recentWithItems,
    topCategories: categoryStats.map((c: { category: string | null, count: number }) => ({ category: c.category, count: Number(c.count) })),
  });
});

router.get("/admin/orders", requireAdmin, async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(sql`created_at desc`);
  const result = await Promise.all(orders.map(async (order: Order) => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return {
      id: order.id,
      userId: order.userId ?? null,
      status: order.status,
      totalAmount: order.totalAmount,
      shippingName: order.shippingName ?? null,
      shippingAddress: order.shippingAddress ?? null,
      shippingPhone: order.shippingPhone ?? null,
      createdAt: order.createdAt.toISOString(),
      items: items.map((i: OrderItem) => ({
        id: i.id,
        productId: i.productId,
        quantity: i.quantity,
        price: i.price,
        productName: i.productName,
        productImage: i.productImage ?? null,
      })),
    };
  }));
  res.json(result);
});

router.patch("/admin/orders/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateOrderStatusParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [order] = await db.update(ordersTable).set({ status: parsed.data.status }).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  res.json({
    id: order.id,
    userId: order.userId ?? null,
    status: order.status,
    totalAmount: order.totalAmount,
    shippingName: order.shippingName ?? null,
    shippingAddress: order.shippingAddress ?? null,
    shippingPhone: order.shippingPhone ?? null,
    createdAt: order.createdAt.toISOString(),
    items: items.map((i: OrderItem) => ({
      id: i.id,
      productId: i.productId,
      quantity: i.quantity,
      price: i.price,
      productName: i.productName,
      productImage: i.productImage ?? null,
    })),
  });
});

export default router;

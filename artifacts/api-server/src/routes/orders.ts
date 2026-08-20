import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, cartItemsTable, productsTable } from "@workspace/db";
import { CreateOrderBody, GetOrderParams } from "@workspace/api-zod";
import { requireAuth, optionalAuth } from "../middlewares/requireAuth";

const router = Router();

async function orderToResponse(order: typeof ordersTable.$inferSelect) {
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
    items: items.map((i: any) => ({
      id: i.id,
      productId: i.productId,
      quantity: i.quantity,
      price: i.price,
      productName: i.productName,
      productImage: i.productImage ?? null,
    })),
  };
}

router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number;
  const orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, userId));
  const result = await Promise.all(orders.map(orderToResponse));
  res.json(result);
});

router.post("/orders", optionalAuth, async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const userId = (req as any).userId as number | undefined;
  const sessionId = parsed.data.sessionId ?? (req.headers["x-session-id"] as string | undefined);

  const cartItems = userId
    ? await db.select().from(cartItemsTable).where(eq(cartItemsTable.userId, userId))
    : sessionId
      ? await db.select().from(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId))
      : [];

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  let totalAmount = 0;
  const orderItemsData = [];
  for (const item of cartItems) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    if (product) {
      totalAmount += product.price * item.quantity;
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        productName: product.name,
        productImage: ((product.images as string[]) ?? [])[0] ?? null,
      });
    }
  }

  const [order] = await db.insert(ordersTable).values({
    userId: userId ?? null,
    totalAmount,
    shippingName: parsed.data.shippingName,
    shippingAddress: parsed.data.shippingAddress,
    shippingPhone: parsed.data.shippingPhone,
    status: "pending",
  }).returning();

  for (const item of orderItemsData) {
    await db.insert(orderItemsTable).values({ orderId: order.id, ...item });
  }

  if (userId) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));
  } else if (sessionId) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  }

  res.status(201).json(await orderToResponse(order));
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const userId = (req as any).userId as number;
  const [order] = await db.select().from(ordersTable)
    .where(and(eq(ordersTable.id, params.data.id), eq(ordersTable.userId, userId)));
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await orderToResponse(order));
});

export default router;

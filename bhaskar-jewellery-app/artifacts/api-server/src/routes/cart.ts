import { Router } from "express";
import { eq, and, or, isNull } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { AddToCartBody, UpdateCartItemBody, UpdateCartItemParams, RemoveFromCartParams } from "@workspace/api-zod";
import { optionalAuth } from "../middlewares/requireAuth";

const router = Router();

function cartItemToResponse(item: typeof cartItemsTable.$inferSelect & { product: typeof productsTable.$inferSelect }) {
  return {
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    createdAt: item.createdAt.toISOString(),
    product: {
      ...item.product,
      images: (item.product.images as string[]) ?? [],
      createdAt: item.product.createdAt.toISOString(),
    },
  };
}

router.get("/cart", optionalAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number | undefined;
  const sessionId = req.headers["x-session-id"] as string | undefined;

  let cartItems: (typeof cartItemsTable.$inferSelect)[] = [];
  if (userId) {
    cartItems = await db.select().from(cartItemsTable).where(eq(cartItemsTable.userId, userId));
  } else if (sessionId) {
    cartItems = await db.select().from(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  }

  const result = [];
  for (const item of cartItems) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    if (product) result.push(cartItemToResponse({ ...item, product }));
  }
  res.json(result);
});

router.post("/cart", optionalAuth, async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const userId = (req as any).userId as number | undefined;
  const sessionId = parsed.data.sessionId ?? (req.headers["x-session-id"] as string | undefined);

  if (!userId && !sessionId) {
    res.status(400).json({ error: "Authentication or session required" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const condition = userId
    ? and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, parsed.data.productId))
    : and(eq(cartItemsTable.sessionId, sessionId!), eq(cartItemsTable.productId, parsed.data.productId));

  const [existing] = await db.select().from(cartItemsTable).where(condition);

  let cartItem: typeof cartItemsTable.$inferSelect;
  if (existing) {
    [cartItem] = await db.update(cartItemsTable).set({ quantity: existing.quantity + parsed.data.quantity }).where(eq(cartItemsTable.id, existing.id)).returning();
  } else {
    [cartItem] = await db.insert(cartItemsTable).values({
      userId: userId ?? null,
      sessionId: userId ? null : sessionId!,
      productId: parsed.data.productId,
      quantity: parsed.data.quantity,
    }).returning();
  }

  res.status(201).json(cartItemToResponse({ ...cartItem, product }));
});

router.patch("/cart/:id", optionalAuth, async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [cartItem] = await db.update(cartItemsTable).set({ quantity: parsed.data.quantity }).where(eq(cartItemsTable.id, params.data.id)).returning();
  if (!cartItem) { res.status(404).json({ error: "Cart item not found" }); return; }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, cartItem.productId));
  res.json(cartItemToResponse({ ...cartItem, product: product! }));
});

router.delete("/cart/clear", optionalAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number | undefined;
  const sessionId = req.headers["x-session-id"] as string | undefined;
  if (userId) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));
  } else if (sessionId) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  }
  res.sendStatus(204);
});

router.delete("/cart/:id", optionalAuth, async (req, res): Promise<void> => {
  const params = RemoveFromCartParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [item] = await db.delete(cartItemsTable).where(eq(cartItemsTable.id, params.data.id)).returning();
  if (!item) { res.status(404).json({ error: "Cart item not found" }); return; }
  res.sendStatus(204);
});

export default router;

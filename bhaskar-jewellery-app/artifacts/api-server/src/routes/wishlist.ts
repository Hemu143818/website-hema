import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, wishlistItemsTable, productsTable } from "@workspace/db";
import { AddToWishlistBody, RemoveFromWishlistParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

function wishlistItemToResponse(item: typeof wishlistItemsTable.$inferSelect & { product: typeof productsTable.$inferSelect }) {
  return {
    id: item.id,
    productId: item.productId,
    createdAt: item.createdAt.toISOString(),
    product: {
      ...item.product,
      images: (item.product.images as string[]) ?? [],
      createdAt: item.product.createdAt.toISOString(),
    },
  };
}

router.get("/wishlist", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number;
  const items = await db.select().from(wishlistItemsTable).where(eq(wishlistItemsTable.userId, userId));
  const result = [];
  for (const item of items) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    if (product) result.push(wishlistItemToResponse({ ...item, product }));
  }
  res.json(result);
});

router.post("/wishlist", requireAuth, async (req, res): Promise<void> => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const userId = (req as any).userId as number;

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const [existing] = await db.select().from(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.productId, parsed.data.productId)));
  if (existing) { res.status(201).json(wishlistItemToResponse({ ...existing, product })); return; }

  const [item] = await db.insert(wishlistItemsTable).values({ userId, productId: parsed.data.productId }).returning();
  res.status(201).json(wishlistItemToResponse({ ...item, product }));
});

router.delete("/wishlist/:productId", requireAuth, async (req, res): Promise<void> => {
  const params = RemoveFromWishlistParams.safeParse({ productId: Number(req.params.productId) });
  if (!params.success) { res.status(400).json({ error: "Invalid productId" }); return; }
  const userId = (req as any).userId as number;
  await db.delete(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.productId, params.data.productId)));
  res.sendStatus(204);
});

export default router;

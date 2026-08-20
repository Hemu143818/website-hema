import { Router } from "express";
import { eq, and, gte, lte, like, desc, asc, sql } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import { CreateProductBody, UpdateProductBody, GetProductParams, UpdateProductParams, DeleteProductParams, ListProductsQueryParams } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

function productToResponse(p: typeof productsTable.$inferSelect) {
  return {
    ...p,
    images: (p.images as string[]) ?? [],
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  const conditions = [];
  if (q.metal && q.metal !== "all") conditions.push(eq(productsTable.metal, q.metal));
  if (q.category) conditions.push(eq(productsTable.category, q.category));
  if (q.minPrice != null) conditions.push(gte(productsTable.price, q.minPrice));
  if (q.maxPrice != null) conditions.push(lte(productsTable.price, q.maxPrice));
  if (q.minWeight != null) conditions.push(gte(productsTable.weightGrams, q.minWeight));
  if (q.maxWeight != null) conditions.push(lte(productsTable.weightGrams, q.maxWeight));
  if (q.available != null) conditions.push(eq(productsTable.available, q.available));
  if (q.search) conditions.push(like(productsTable.name, `%${q.search}%`));

  const page = q.page ?? 1;
  const limit = q.limit ?? 20;
  const offset = (page - 1) * limit;

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [products, countResult] = await Promise.all([
    db.select().from(productsTable).where(whereClause).orderBy(desc(productsTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(productsTable).where(whereClause),
  ]);

  const total = Number(countResult[0]?.count ?? 0);
  res.json({ products: products.map(productToResponse), total, page, limit });
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable)
    .where(and(eq(productsTable.isFeatured, true), eq(productsTable.available, true)))
    .orderBy(desc(productsTable.createdAt)).limit(8);
  res.json(products.map(productToResponse));
});

router.get("/products/new-arrivals", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable)
    .where(and(eq(productsTable.isNewArrival, true), eq(productsTable.available, true)))
    .orderBy(desc(productsTable.createdAt)).limit(8);
  res.json(products.map(productToResponse));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, params.data.id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(productToResponse(product));
});

router.post("/products", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    images: parsed.data.images ?? [],
    available: parsed.data.available ?? true,
    isFeatured: parsed.data.isFeatured ?? false,
    isNewArrival: parsed.data.isNewArrival ?? false,
  }).returning();
  res.status(201).json(productToResponse(product));
});

router.patch("/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateProductParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [product] = await db.update(productsTable).set(parsed.data).where(eq(productsTable.id, params.data.id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(productToResponse(product));
});

router.delete("/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteProductParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [product] = await db.delete(productsTable).where(eq(productsTable.id, params.data.id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.sendStatus(204);
});

export default router;

import { Router } from "express";
import { eq, and, gte, lte, ilike, desc, asc, sql } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import { CreateProductBody, UpdateProductBody, GetProductParams, UpdateProductParams, DeleteProductParams, ListProductsQueryParams } from "@workspace/api-zod";
import { requireAdminOrSeller, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router = Router();

function productToResponse(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? null,
    metal: p.metal,
    category: p.category,
    price: p.price,
    weightGrams: p.weightGrams,
    available: p.available,
    images: (p.images as string[]) ?? [],
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    purity: p.purity ?? null,
    makingCharges: p.makingCharges,
    wastagePercent: p.wastagePercent,
    stockCount: p.stockCount,
    sellerId: p.sellerId ?? null,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  const conditions = [];
  if (q.metal && q.metal !== "all") conditions.push(eq(productsTable.metal, q.metal));
  if (q.category && q.category !== "all") conditions.push(eq(productsTable.category, q.category));
  if (q.minPrice != null) conditions.push(gte(productsTable.price, q.minPrice));
  if (q.maxPrice != null) conditions.push(lte(productsTable.price, q.maxPrice));
  if (q.minWeight != null) conditions.push(gte(productsTable.weightGrams, q.minWeight));
  if (q.maxWeight != null) conditions.push(lte(productsTable.weightGrams, q.maxWeight));
  if (q.purity) conditions.push(eq(productsTable.purity, q.purity));
  if (q.available != null) conditions.push(eq(productsTable.available, q.available));
  if (q.sellerId != null) conditions.push(eq(productsTable.sellerId, q.sellerId));
  if (q.search) {
    conditions.push(sql`(${productsTable.name} ILIKE ${`%${q.search}%`} OR ${productsTable.description} ILIKE ${`%${q.search}%`} OR ${productsTable.category} ILIKE ${`%${q.search}%`})`);
  }

  const page = q.page ?? 1;
  const limit = q.limit ?? 24;
  const offset = (page - 1) * limit;

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  let orderByClause = desc(productsTable.createdAt);
  if (q.sortBy === "price_asc") orderByClause = asc(productsTable.price);
  else if (q.sortBy === "price_desc") orderByClause = desc(productsTable.price);
  else if (q.sortBy === "weight_asc") orderByClause = asc(productsTable.weightGrams);
  else if (q.sortBy === "weight_desc") orderByClause = desc(productsTable.weightGrams);
  else if (q.sortBy === "name_asc") orderByClause = asc(productsTable.name);

  const [products, countResult] = await Promise.all([
    db.select().from(productsTable).where(whereClause).orderBy(orderByClause).limit(limit).offset(offset),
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

router.post("/products", requireAdminOrSeller, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const sellerId = authReq.userRole === "seller" ? authReq.userId : (parsed.data as any).sellerId ?? authReq.userId;

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    sellerId: sellerId ?? null,
    images: parsed.data.images ?? [],
    available: parsed.data.available ?? true,
    isFeatured: parsed.data.isFeatured ?? false,
    isNewArrival: parsed.data.isNewArrival ?? false,
    makingCharges: parsed.data.makingCharges ?? 0,
    wastagePercent: parsed.data.wastagePercent ?? 0,
    stockCount: parsed.data.stockCount ?? 10,
  }).returning();

  res.status(201).json(productToResponse(product));
});

router.patch("/products/:id", requireAdminOrSeller, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const params = UpdateProductParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, params.data.id));
  if (!existing) { res.status(404).json({ error: "Product not found" }); return; }

  // Check ownership if seller
  if (authReq.userRole === "seller" && existing.sellerId !== authReq.userId) {
    res.status(403).json({ error: "You are not authorized to edit this product" });
    return;
  }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [product] = await db.update(productsTable).set({
    ...parsed.data,
    updatedAt: new Date(),
  }).where(eq(productsTable.id, params.data.id)).returning();

  res.json(productToResponse(product));
});

router.delete("/products/:id", requireAdminOrSeller, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const params = DeleteProductParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, params.data.id));
  if (!existing) { res.status(404).json({ error: "Product not found" }); return; }

  // Check ownership if seller
  if (authReq.userRole === "seller" && existing.sellerId !== authReq.userId) {
    res.status(403).json({ error: "You are not authorized to delete this product" });
    return;
  }

  await db.delete(productsTable).where(eq(productsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;

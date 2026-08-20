import { Router } from "express";
import { eq, sql, and } from "drizzle-orm";
import { db, productsTable, preOrdersTable, conversationsTable, goldSilverRatesTable, usersTable } from "@workspace/db";
import { requireSeller, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router = Router();

router.get("/seller/dashboard", requireSeller, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const sellerId = authReq.userId as number;
  const isGlobalAdmin = authReq.userRole === "admin";

  const productFilter = isGlobalAdmin ? undefined : eq(productsTable.sellerId, sellerId);
  const preOrderFilter = isGlobalAdmin ? undefined : eq(preOrdersTable.sellerId, sellerId);

  const [productStats] = await db.select({
    total: sql<number>`count(*)`,
    available: sql<number>`sum(case when stock_count > 0 and available = true then 1 else 0 end)`,
    outOfStock: sql<number>`sum(case when stock_count <= 0 or available = false then 1 else 0 end)`,
  }).from(productsTable).where(productFilter);

  const [preOrderStats] = await db.select({
    pending: sql<number>`sum(case when status = 'pending' then 1 else 0 end)`,
    ready: sql<number>`sum(case when status = 'ready_for_collection' then 1 else 0 end)`,
    collected: sql<number>`sum(case when status = 'collected' then 1 else 0 end)`,
  }).from(preOrdersTable).where(preOrderFilter);

  const [unreadStats] = await db.select({
    count: sql<number>`sum(unread_seller_count)`,
  }).from(conversationsTable).where(isGlobalAdmin ? undefined : eq(conversationsTable.sellerId, sellerId));

  const rates = await db.select().from(goldSilverRatesTable).limit(1);
  const currentRate = rates[0] || { goldRate22k: 7250, silverRate1g: 95 };

  res.json({
    myProducts: Number(productStats?.total ?? 0),
    availableProducts: Number(productStats?.available ?? 0),
    outOfStockProducts: Number(productStats?.outOfStock ?? 0),
    pendingPreOrders: Number(preOrderStats?.pending ?? 0),
    readyForCollection: Number(preOrderStats?.ready ?? 0),
    collectedPreOrders: Number(preOrderStats?.collected ?? 0),
    unreadMessages: Number(unreadStats?.count ?? 0),
    goldRate22k: currentRate.goldRate22k,
    silverRate1g: currentRate.silverRate1g,
  });
});

router.get("/seller/inventory", requireSeller, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const sellerId = authReq.userId as number;
  const isGlobalAdmin = authReq.userRole === "admin";

  const products = await db.select().from(productsTable)
    .where(isGlobalAdmin ? undefined : eq(productsTable.sellerId, sellerId))
    .orderBy(productsTable.stockCount);

  const results = await Promise.all(products.map(async (p: any) => {
    let sellerName = null;
    if (p.sellerId) {
      const [s] = await db.select().from(usersTable).where(eq(usersTable.id, p.sellerId));
      sellerName = s?.name ?? null;
    }
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      metal: p.metal,
      purity: p.purity ?? null,
      weightGrams: p.weightGrams,
      price: p.price,
      stockCount: p.stockCount,
      available: p.available,
      sellerId: p.sellerId ?? null,
      sellerName,
    };
  }));

  res.json(results);
});

export default router;

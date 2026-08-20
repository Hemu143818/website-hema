import { Router } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, productsTable, usersTable, preOrdersTable, goldSilverRatesTable } from "@workspace/db";
import { UpdateOrderStatusBody, UpdateOrderStatusParams, UpdateAdminUserBody, CreateAdminSellerBody, UpdateAdminSellerBody, UpdateAdminInventoryStockBody } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAuth";
import { hashPassword } from "../lib/auth";

const router = Router();

router.get("/admin/dashboard", requireAdmin, async (_req, res): Promise<void> => {
  const [productStats] = await db.select({
    total: sql<number>`count(*)`,
    gold: sql<number>`sum(case when metal = 'gold' then 1 else 0 end)`,
    silver: sql<number>`sum(case when metal = 'silver' then 1 else 0 end)`,
  }).from(productsTable);

  const [customerStats] = await db.select({
    count: sql<number>`count(*)`,
  }).from(usersTable).where(eq(usersTable.role, "user"));

  const [sellerStats] = await db.select({
    count: sql<number>`count(*)`,
  }).from(usersTable).where(eq(usersTable.role, "seller"));

  const [preOrderStats] = await db.select({
    total: sql<number>`count(*)`,
    pending: sql<number>`sum(case when status = 'pending' then 1 else 0 end)`,
    active: sql<number>`sum(case when status in ('pending', 'confirmed', 'ready_for_collection') then 1 else 0 end)`,
    collected: sql<number>`sum(case when status = 'collected' then 1 else 0 end)`,
  }).from(preOrdersTable);

  const [orderStats] = await db.select({
    total: sql<number>`count(*)`,
  }).from(ordersTable);

  const rates = await db.select().from(goldSilverRatesTable).limit(1);
  const currentRate = rates[0] || { goldRate22k: 7250, silverRate1g: 95 };

  const recentPreOrders = await db.select().from(preOrdersTable).orderBy(desc(preOrdersTable.createdAt)).limit(6);

  res.json({
    totalProducts: Number(productStats?.total ?? 0),
    goldProducts: Number(productStats?.gold ?? 0),
    silverProducts: Number(productStats?.silver ?? 0),
    totalCustomers: Number(customerStats?.count ?? 0),
    totalSellers: Number(sellerStats?.count ?? 0),
    activePreOrders: Number(preOrderStats?.active ?? 0),
    pendingPreOrders: Number(preOrderStats?.pending ?? 0),
    collectedPreOrders: Number(preOrderStats?.collected ?? 0),
    totalOrders: Number(orderStats?.total ?? 0),
    goldRate22k: currentRate.goldRate22k,
    silverRate1g: currentRate.silverRate1g,
    recentPreOrders: recentPreOrders.map((p: any) => ({
      id: p.id,
      preOrderNumber: p.preOrderNumber,
      userId: p.userId ?? null,
      customerName: p.customerName,
      customerEmail: p.customerEmail,
      customerPhone: p.customerPhone,
      productId: p.productId,
      productName: p.productName,
      productImage: p.productImage ?? null,
      metal: p.metal,
      purity: p.purity ?? null,
      weightGrams: p.weightGrams,
      priceAtBooking: p.priceAtBooking,
      advanceAmount: p.advanceAmount,
      quantity: p.quantity,
      totalAmount: p.totalAmount,
      collectionDate: p.collectionDate,
      sellerId: p.sellerId ?? null,
      status: p.status,
      notes: p.notes ?? null,
      createdAt: p.createdAt.toISOString(),
    })),
  });
});

// Admin: Manage Users
router.get("/admin/users", requireAdmin, async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  res.json(users.map((u: any) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    shopName: u.shopName ?? null,
    phone: u.phone ?? null,
    createdAt: u.createdAt.toISOString(),
  })));
});

router.patch("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const parsed = UpdateAdminUserBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [updated] = await db.update(usersTable).set({
    ...parsed.data,
    updatedAt: new Date(),
  }).where(eq(usersTable.id, id)).returning();

  if (!updated) { res.status(404).json({ error: "User not found" }); return; }

  res.json({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    status: updated.status,
    shopName: updated.shopName ?? null,
    phone: updated.phone ?? null,
    createdAt: updated.createdAt.toISOString(),
  });
});

// Admin: Manage Sellers
router.get("/admin/sellers", requireAdmin, async (_req, res): Promise<void> => {
  const sellers = await db.select().from(usersTable).where(eq(usersTable.role, "seller")).orderBy(desc(usersTable.createdAt));
  res.json(sellers.map((u: any) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    shopName: u.shopName ?? null,
    phone: u.phone ?? null,
    createdAt: u.createdAt.toISOString(),
  })));
});

router.post("/admin/sellers", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateAdminSellerBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { name, email, password, phone, shopName } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase().trim()));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const [seller] = await db.insert(usersTable).values({
    name,
    email: email.toLowerCase().trim(),
    passwordHash: hashPassword(password),
    phone,
    shopName: shopName || `${name}'s Showroom Counter`,
    role: "seller",
    status: "active",
  }).returning();

  res.status(201).json({
    id: seller.id,
    name: seller.name,
    email: seller.email,
    role: seller.role,
    status: seller.status,
    shopName: seller.shopName ?? null,
    phone: seller.phone ?? null,
    createdAt: seller.createdAt.toISOString(),
  });
});

router.patch("/admin/sellers/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const parsed = UpdateAdminSellerBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [updated] = await db.update(usersTable).set({
    ...parsed.data,
    updatedAt: new Date(),
  }).where(eq(usersTable.id, id)).returning();

  if (!updated) { res.status(404).json({ error: "Seller not found" }); return; }

  res.json({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    status: updated.status,
    shopName: updated.shopName ?? null,
    phone: updated.phone ?? null,
    createdAt: updated.createdAt.toISOString(),
  });
});

// Admin: Inventory Control
router.get("/admin/inventory", requireAdmin, async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable).orderBy(productsTable.stockCount);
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

router.patch("/admin/inventory/:productId", requireAdmin, async (req, res): Promise<void> => {
  const productId = Number(req.params.productId);
  const parsed = UpdateAdminInventoryStockBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [updated] = await db.update(productsTable).set({
    stockCount: parsed.data.stockCount,
    available: parsed.data.available ?? (parsed.data.stockCount > 0),
    updatedAt: new Date(),
  }).where(eq(productsTable.id, productId)).returning();

  if (!updated) { res.status(404).json({ error: "Product not found" }); return; }

  res.json({
    id: updated.id,
    name: updated.name,
    description: updated.description ?? null,
    metal: updated.metal,
    category: updated.category,
    price: updated.price,
    weightGrams: updated.weightGrams,
    available: updated.available,
    images: (updated.images as string[]) ?? [],
    isFeatured: updated.isFeatured,
    isNewArrival: updated.isNewArrival,
    purity: updated.purity ?? null,
    makingCharges: updated.makingCharges,
    wastagePercent: updated.wastagePercent,
    stockCount: updated.stockCount,
    sellerId: updated.sellerId ?? null,
    createdAt: updated.createdAt.toISOString(),
  });
});

export default router;

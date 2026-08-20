import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, preOrdersTable, productsTable } from "@workspace/db";
import { CreatePreOrderBody, UpdatePreOrderStatusBody } from "@workspace/api-zod";
import { requireAuth, requireSeller, requireAdmin, optionalAuth, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router = Router();

// Helper to generate showroom pre-order tracking number
function generatePreOrderNumber(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const timestamp = Date.now().toString().slice(-4);
  return `BJ-PRE-${timestamp}${randomSuffix}`;
}

// Book a Pre-Order for Physical Showroom Collection
router.post("/pre-orders", optionalAuth, async (req, res): Promise<void> => {
  const parsed = CreatePreOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productId, customerName, customerEmail, customerPhone, collectionDate, quantity, notes } = parsed.data;

  // Validate collection date is today or in future
  const selectedDate = new Date(collectionDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (isNaN(selectedDate.getTime()) || selectedDate < today) {
    res.status(400).json({ error: "Collection date cannot be in the past. Please select a valid future date." });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (!product.available || product.stockCount < quantity) {
    res.status(400).json({ error: "Selected jewellery item is currently out of stock for pre-orders" });
    return;
  }

  const authReq = req as AuthenticatedRequest;
  const userId = authReq.userId ?? null;
  const preOrderNumber = generatePreOrderNumber();
  const mainImage = (product.images as string[])?.[0] || null;
  const totalAmount = product.price * quantity;

  const [preOrder] = await db.insert(preOrdersTable).values({
    preOrderNumber,
    userId,
    customerName,
    customerEmail,
    customerPhone,
    productId: product.id,
    productName: product.name,
    productImage: mainImage,
    metal: product.metal,
    purity: product.purity,
    weightGrams: product.weightGrams,
    priceAtBooking: product.price,
    advanceAmount: 0,
    quantity,
    totalAmount,
    collectionDate,
    sellerId: product.sellerId ?? null,
    status: "pending",
    notes: notes ?? null,
  }).returning();

  res.status(201).json({
    id: preOrder.id,
    preOrderNumber: preOrder.preOrderNumber,
    userId: preOrder.userId ?? null,
    customerName: preOrder.customerName,
    customerEmail: preOrder.customerEmail,
    customerPhone: preOrder.customerPhone,
    productId: preOrder.productId,
    productName: preOrder.productName,
    productImage: preOrder.productImage ?? null,
    metal: preOrder.metal,
    purity: preOrder.purity ?? null,
    weightGrams: preOrder.weightGrams,
    priceAtBooking: preOrder.priceAtBooking,
    advanceAmount: preOrder.advanceAmount,
    quantity: preOrder.quantity,
    totalAmount: preOrder.totalAmount,
    collectionDate: preOrder.collectionDate,
    sellerId: preOrder.sellerId ?? null,
    status: preOrder.status,
    notes: preOrder.notes ?? null,
    createdAt: preOrder.createdAt.toISOString(),
  });
});

// Get My Pre-Orders (Customer)
router.get("/pre-orders/my", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const userId = authReq.userId as number;
  const userEmail = authReq.userEmail as string;

  // Retrieve by userId or matching customerEmail
  const preOrders = await db.select().from(preOrdersTable)
    .where(eq(preOrdersTable.userId, userId))
    .orderBy(desc(preOrdersTable.createdAt));

  res.json(preOrders.map((p: any) => ({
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
  })));
});

// Get Pre-Order Details by ID
router.get("/pre-orders/:id", optionalAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const [preOrder] = await db.select().from(preOrdersTable).where(eq(preOrdersTable.id, id));
  if (!preOrder) {
    res.status(404).json({ error: "Pre-order not found" });
    return;
  }

  res.json({
    id: preOrder.id,
    preOrderNumber: preOrder.preOrderNumber,
    userId: preOrder.userId ?? null,
    customerName: preOrder.customerName,
    customerEmail: preOrder.customerEmail,
    customerPhone: preOrder.customerPhone,
    productId: preOrder.productId,
    productName: preOrder.productName,
    productImage: preOrder.productImage ?? null,
    metal: preOrder.metal,
    purity: preOrder.purity ?? null,
    weightGrams: preOrder.weightGrams,
    priceAtBooking: preOrder.priceAtBooking,
    advanceAmount: preOrder.advanceAmount,
    quantity: preOrder.quantity,
    totalAmount: preOrder.totalAmount,
    collectionDate: preOrder.collectionDate,
    sellerId: preOrder.sellerId ?? null,
    status: preOrder.status,
    notes: preOrder.notes ?? null,
    createdAt: preOrder.createdAt.toISOString(),
  });
});

// Update Pre-Order Status (Seller or Admin)
router.patch("/pre-orders/:id/status", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const { userRole } = authReq;
  if (userRole !== "admin" && userRole !== "seller") {
    res.status(403).json({ error: "Unauthorized to update pre-order status" });
    return;
  }

  const id = Number(req.params.id);
  const parsed = UpdatePreOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db.update(preOrdersTable).set({
    status: parsed.data.status,
    updatedAt: new Date(),
  }).where(eq(preOrdersTable.id, id)).returning();

  if (!updated) {
    res.status(404).json({ error: "Pre-order not found" });
    return;
  }

  res.json({
    id: updated.id,
    preOrderNumber: updated.preOrderNumber,
    userId: updated.userId ?? null,
    customerName: updated.customerName,
    customerEmail: updated.customerEmail,
    customerPhone: updated.customerPhone,
    productId: updated.productId,
    productName: updated.productName,
    productImage: updated.productImage ?? null,
    metal: updated.metal,
    purity: updated.purity ?? null,
    weightGrams: updated.weightGrams,
    priceAtBooking: updated.priceAtBooking,
    advanceAmount: updated.advanceAmount,
    quantity: updated.quantity,
    totalAmount: updated.totalAmount,
    collectionDate: updated.collectionDate,
    sellerId: updated.sellerId ?? null,
    status: updated.status,
    notes: updated.notes ?? null,
    createdAt: updated.createdAt.toISOString(),
  });
});

// Seller: Get Pre-Orders for Seller's showroom items
router.get("/seller/pre-orders", requireSeller, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const sellerId = authReq.userId as number;
  const isGlobalAdmin = authReq.userRole === "admin";

  let preOrders;
  if (isGlobalAdmin) {
    preOrders = await db.select().from(preOrdersTable).orderBy(desc(preOrdersTable.createdAt));
  } else {
    preOrders = await db.select().from(preOrdersTable)
      .where(eq(preOrdersTable.sellerId, sellerId))
      .orderBy(desc(preOrdersTable.createdAt));
  }

  res.json(preOrders.map((p: any) => ({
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
  })));
});

// Admin: Get all Pre-Orders
router.get("/admin/pre-orders", requireAdmin, async (_req, res): Promise<void> => {
  const preOrders = await db.select().from(preOrdersTable).orderBy(desc(preOrdersTable.createdAt));
  res.json(preOrders.map((p: any) => ({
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
  })));
});

export default router;

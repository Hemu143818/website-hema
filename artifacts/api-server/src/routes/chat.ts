import { Router } from "express";
import { eq, or, and, desc, asc } from "drizzle-orm";
import { db, conversationsTable, messagesTable, productsTable, usersTable } from "@workspace/db";
import { StartConversationBody, SendMessageBody } from "@workspace/api-zod";
import { requireAuth, requireAdmin, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router = Router();

// Start or retrieve conversation with a seller regarding a product
router.post("/chat/conversations", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const buyerId = authReq.userId as number;

  const parsed = StartConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productId, initialMessage } = parsed.data;

  // Find product and seller
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  // If product has no seller, find default seller or admin
  let sellerId = product.sellerId;
  if (!sellerId) {
    const sellers = await db.select().from(usersTable).where(eq(usersTable.role, "seller")).limit(1);
    if (sellers.length > 0) {
      sellerId = sellers[0].id;
    } else {
      const admins = await db.select().from(usersTable).where(eq(usersTable.role, "admin")).limit(1);
      sellerId = admins[0]?.id || buyerId;
    }
  }

  // Check if conversation already exists between buyer, seller, and product
  const existing = await db.select().from(conversationsTable)
    .where(and(
      eq(conversationsTable.buyerId, buyerId),
      eq(conversationsTable.sellerId, sellerId),
      eq(conversationsTable.productId, productId)
    )).limit(1);

  let conversation: any;
  if (existing.length > 0) {
    conversation = existing[0];
  } else {
    const [created] = await db.insert(conversationsTable).values({
      buyerId,
      sellerId,
      productId,
      lastMessage: initialMessage || `Inquiry regarding ${product.name}`,
      unreadSellerCount: 1,
    }).returning();
    conversation = created;

    // Send initial message if provided
    await db.insert(messagesTable).values({
      conversationId: created.id,
      senderId: buyerId,
      senderRole: authReq.userRole === "admin" ? "admin" : "buyer",
      message: initialMessage || `Hello! I am interested in ${product.name} (₹${product.price.toLocaleString("en-IN")}). Could you share more details about showroom collection and availability?`,
    });
  }

  // Fetch names
  const [buyer] = await db.select().from(usersTable).where(eq(usersTable.id, conversation.buyerId));
  const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, conversation.sellerId));

  res.status(201).json({
    id: conversation.id,
    buyerId: conversation.buyerId,
    buyerName: buyer?.name || "Customer",
    sellerId: conversation.sellerId,
    sellerName: seller?.name || "Showroom Representative",
    productId: conversation.productId ?? null,
    productName: product.name,
    productImage: (product.images as string[])?.[0] || null,
    lastMessage: conversation.lastMessage ?? null,
    lastMessageAt: conversation.lastMessageAt.toISOString(),
    unreadCount: authReq.userRole === "seller" ? conversation.unreadSellerCount : conversation.unreadBuyerCount,
    createdAt: conversation.createdAt.toISOString(),
  });
});

// List conversations for current logged-in user
router.get("/chat/conversations", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const userId = authReq.userId as number;
  const role = authReq.userRole;

  let query;
  if (role === "seller") {
    query = db.select().from(conversationsTable).where(eq(conversationsTable.sellerId, userId)).orderBy(desc(conversationsTable.lastMessageAt));
  } else {
    query = db.select().from(conversationsTable).where(eq(conversationsTable.buyerId, userId)).orderBy(desc(conversationsTable.lastMessageAt));
  }

  const conversations = await query;
  const results = await Promise.all(conversations.map(async (c: any) => {
    const [buyer] = await db.select().from(usersTable).where(eq(usersTable.id, c.buyerId));
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, c.sellerId));
    let product = null;
    if (c.productId) {
      const [p] = await db.select().from(productsTable).where(eq(productsTable.id, c.productId));
      product = p;
    }

    return {
      id: c.id,
      buyerId: c.buyerId,
      buyerName: buyer?.name || "Customer",
      sellerId: c.sellerId,
      sellerName: seller?.name || "Showroom Representative",
      productId: c.productId ?? null,
      productName: product?.name ?? null,
      productImage: (product?.images as string[])?.[0] || null,
      lastMessage: c.lastMessage ?? null,
      lastMessageAt: c.lastMessageAt.toISOString(),
      unreadCount: role === "seller" ? c.unreadSellerCount : c.unreadBuyerCount,
      createdAt: c.createdAt.toISOString(),
    };
  }));

  res.json(results);
});

// Get messages in a conversation
router.get("/chat/conversations/:id/messages", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const conversationId = Number(req.params.id);
  const userId = authReq.userId as number;
  const role = authReq.userRole;

  const [conversation] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, conversationId));
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  // Authorization check (must be buyer, seller, or admin)
  if (role !== "admin" && conversation.buyerId !== userId && conversation.sellerId !== userId) {
    res.status(403).json({ error: "Forbidden: Cannot access this conversation" });
    return;
  }

  // Mark unread messages as read
  if (role === "seller" || conversation.sellerId === userId) {
    await db.update(conversationsTable).set({ unreadSellerCount: 0 }).where(eq(conversationsTable.id, conversationId));
  } else {
    await db.update(conversationsTable).set({ unreadBuyerCount: 0 }).where(eq(conversationsTable.id, conversationId));
  }

  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(asc(messagesTable.createdAt));

  const result = await Promise.all(messages.map(async (m: any) => {
    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
    return {
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderId,
      senderRole: m.senderRole,
      senderName: sender?.name || "User",
      message: m.message,
      isRead: m.isRead,
      createdAt: m.createdAt.toISOString(),
    };
  }));

  res.json(result);
});

// Send message in conversation
router.post("/chat/conversations/:id/messages", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const conversationId = Number(req.params.id);
  const userId = authReq.userId as number;
  const role = authReq.userRole as string;

  const [conversation] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, conversationId));
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  if (role !== "admin" && conversation.buyerId !== userId && conversation.sellerId !== userId) {
    res.status(403).json({ error: "Forbidden: Cannot post to this conversation" });
    return;
  }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { message } = parsed.data;
  const senderRole = role === "seller" ? "seller" : role === "admin" ? "admin" : "buyer";

  const [createdMessage] = await db.insert(messagesTable).values({
    conversationId,
    senderId: userId,
    senderRole,
    message,
    isRead: false,
  }).returning();

  // Update conversation's lastMessage and unread count
  const isSellerSender = senderRole === "seller" || senderRole === "admin";
  await db.update(conversationsTable).set({
    lastMessage: message,
    lastMessageAt: new Date(),
    unreadBuyerCount: isSellerSender ? conversation.unreadBuyerCount + 1 : conversation.unreadBuyerCount,
    unreadSellerCount: !isSellerSender ? conversation.unreadSellerCount + 1 : conversation.unreadSellerCount,
    updatedAt: new Date(),
  }).where(eq(conversationsTable.id, conversationId));

  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  res.status(201).json({
    id: createdMessage.id,
    conversationId: createdMessage.conversationId,
    senderId: createdMessage.senderId,
    senderRole: createdMessage.senderRole,
    senderName: sender?.name || "User",
    message: createdMessage.message,
    isRead: createdMessage.isRead,
    createdAt: createdMessage.createdAt.toISOString(),
  });
});

// Admin: Monitor all conversations
router.get("/admin/chat/conversations", requireAdmin, async (_req, res): Promise<void> => {
  const conversations = await db.select().from(conversationsTable).orderBy(desc(conversationsTable.lastMessageAt));
  const results = await Promise.all(conversations.map(async (c: any) => {
    const [buyer] = await db.select().from(usersTable).where(eq(usersTable.id, c.buyerId));
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, c.sellerId));
    let product = null;
    if (c.productId) {
      const [p] = await db.select().from(productsTable).where(eq(productsTable.id, c.productId));
      product = p;
    }

    return {
      id: c.id,
      buyerId: c.buyerId,
      buyerName: buyer?.name || "Customer",
      sellerId: c.sellerId,
      sellerName: seller?.name || "Showroom Representative",
      productId: c.productId ?? null,
      productName: product?.name ?? null,
      productImage: (product?.images as string[])?.[0] || null,
      lastMessage: c.lastMessage ?? null,
      lastMessageAt: c.lastMessageAt.toISOString(),
      unreadCount: c.unreadBuyerCount + c.unreadSellerCount,
      createdAt: c.createdAt.toISOString(),
    };
  }));

  res.json(results);
});

export default router;

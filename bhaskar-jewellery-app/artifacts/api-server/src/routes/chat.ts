import { Router } from "express";
import { like, eq } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import { SendChatMessageBody } from "@workspace/api-zod";

const router = Router();

const JEWELLERY_RESPONSES = [
  "Welcome to Bhaskar Jewellery! I can help you find the perfect piece. Are you looking for gold or silver jewellery?",
  "We have a beautiful collection of bridal sets, necklaces, bangles, and rings. What occasion are you shopping for?",
  "Our gold jewellery comes in 22K and 24K purity. Our silver pieces are 92.5% pure sterling silver. Would you like to know more about any specific piece?",
  "I'd be happy to help you find the perfect piece! We have items starting from just a few grams to elaborate bridal sets. What is your budget range?",
  "All our jewellery comes with a quality certificate and a 1-year warranty. Is there anything specific you'd like to know?",
];

router.post("/chat", async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const message = parsed.data.message.toLowerCase();

  let reply = JEWELLERY_RESPONSES[Math.floor(Math.random() * JEWELLERY_RESPONSES.length)];
  let suggestedProducts: any[] = [];

  // Simple keyword-based response
  if (message.includes("gold")) {
    reply = "We have an exquisite collection of gold jewellery — chains, rings, earrings, bangles, necklaces, and bridal sets. All available in 22K and 24K purity. Would you like to browse our gold collection?";
    suggestedProducts = await db.select().from(productsTable).where(eq(productsTable.metal, "gold")).limit(3);
  } else if (message.includes("silver")) {
    reply = "Our silver collection features elegant designs in 92.5% pure sterling silver — perfect for everyday wear or special occasions. Would you like to explore our silver pieces?";
    suggestedProducts = await db.select().from(productsTable).where(eq(productsTable.metal, "silver")).limit(3);
  } else if (message.includes("bridal") || message.includes("wedding") || message.includes("marriage")) {
    reply = "Congratulations on your upcoming celebration! Our bridal sets are crafted with exceptional detail and are available in gold. Let me show you some of our most popular bridal pieces.";
    suggestedProducts = await db.select().from(productsTable).where(eq(productsTable.category, "Bridal Sets")).limit(3);
  } else if (message.includes("ring")) {
    suggestedProducts = await db.select().from(productsTable).where(eq(productsTable.category, "Rings")).limit(3);
    reply = "Our rings come in elegant designs for every occasion. Here are some of our beautiful ring collections:";
  } else if (message.includes("necklace")) {
    suggestedProducts = await db.select().from(productsTable).where(eq(productsTable.category, "Necklaces")).limit(3);
    reply = "A beautiful necklace is the perfect statement piece. Here are some of our most loved necklace designs:";
  } else if (message.includes("price") || message.includes("cost") || message.includes("budget")) {
    reply = "Our jewellery is priced based on weight and craftsmanship. Gold pieces start from ₹8,000 and silver pieces start from ₹1,200. Would you like to filter by price range?";
  } else if (message.includes("hello") || message.includes("hi") || message.includes("namaste")) {
    reply = "Namaste! Welcome to Bhaskar Jewellery. We are delighted to have you here. How can I assist you today? Are you looking for gold or silver jewellery?";
  } else if (message.includes("delivery") || message.includes("shipping")) {
    reply = "We offer free delivery within the city. For outstation orders, shipping takes 3-5 business days. All orders are insured and packed with care.";
  } else if (message.includes("return") || message.includes("exchange")) {
    reply = "We offer a 7-day return and exchange policy for all our products, provided they are unused and in their original condition. Please bring the original invoice for any exchange.";
  }

  res.json({
    reply,
    suggestedProducts: suggestedProducts.map(p => ({
      ...p,
      images: (p.images as string[]) ?? [],
      createdAt: p.createdAt.toISOString(),
    })),
  });
});

export default router;

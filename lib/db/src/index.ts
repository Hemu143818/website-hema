import { drizzle } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import crypto from "crypto";
import path from "path";
import fs from "fs";
import * as schema from "./schema";
import { eq, sql } from "drizzle-orm";

const { Pool } = pg;

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + (process.env.SESSION_SECRET ?? "secret")).digest("hex");
}

let dbInstance: any;

if (process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  dbInstance = drizzle(pool, { schema });
} else {
  // Use persistent PGlite for self-contained zero-config execution
  const dataDir = path.resolve(process.cwd(), ".data", "pglite_db");
  try {
    fs.mkdirSync(dataDir, { recursive: true });
  } catch {}
  const pglite = new PGlite(dataDir);
  dbInstance = drizzlePglite(pglite, { schema });
}

export const db = dbInstance;

/**
 * Initialize all database tables and seed initial Admin, Seller, Metal Rates, Categories, and Products
 */
export async function initDb() {
  // Create tables individually using raw SQL if they don't exist
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      status TEXT NOT NULL DEFAULT 'active',
      shop_name TEXT,
      phone TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      metal TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      image_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      metal TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      weight_grams REAL NOT NULL,
      available BOOLEAN NOT NULL DEFAULT TRUE,
      images JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
      purity TEXT,
      making_charges REAL NOT NULL DEFAULT 0,
      wastage_percent REAL NOT NULL DEFAULT 0,
      stock_count INTEGER NOT NULL DEFAULT 10,
      seller_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS gold_silver_rates (
      id SERIAL PRIMARY KEY,
      gold_rate_22k REAL NOT NULL DEFAULT 7250,
      gold_rate_24k REAL NOT NULL DEFAULT 7910,
      silver_rate_1g REAL NOT NULL DEFAULT 95,
      silver_rate_10g REAL NOT NULL DEFAULT 950,
      silver_rate_1kg REAL NOT NULL DEFAULT 95000,
      seller_rate_edit_allowed BOOLEAN NOT NULL DEFAULT TRUE,
      updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS pre_orders (
      id SERIAL PRIMARY KEY,
      pre_order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      product_name TEXT NOT NULL,
      product_image TEXT,
      metal TEXT NOT NULL,
      purity TEXT,
      weight_grams REAL NOT NULL,
      price_at_booking REAL NOT NULL,
      advance_amount REAL NOT NULL DEFAULT 0,
      quantity INTEGER NOT NULL DEFAULT 1,
      total_amount REAL NOT NULL,
      collection_date TEXT NOT NULL,
      seller_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS conversations (
      id SERIAL PRIMARY KEY,
      buyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      seller_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      last_message TEXT,
      last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      unread_buyer_count INTEGER NOT NULL DEFAULT 0,
      unread_seller_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sender_role TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS cart_items (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      session_id TEXT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      total_amount REAL NOT NULL,
      shipping_name TEXT,
      shipping_address TEXT,
      shipping_phone TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      product_name TEXT NOT NULL,
      product_image TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS wishlist_items (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      session_id TEXT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      reviewer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  // Seed Admin Account
  const adminEmail = "hemanthy770@gmail.com";
  const existingAdmin = await db.select().from(schema.usersTable).where(eq(schema.usersTable.email, adminEmail));
  let adminId: number;
  if (existingAdmin.length === 0) {
    const [admin] = await db.insert(schema.usersTable).values({
      name: "Hemanth (Admin)",
      email: adminEmail,
      passwordHash: hashPassword("(hemanth)1234"),
      role: "admin",
      status: "active",
      phone: "+91 98765 43210",
      shopName: "Bhaskar Jewellery Showroom",
    }).returning();
    adminId = admin.id;
  } else {
    adminId = existingAdmin[0].id;
  }

  // Seed Seller Account
  const sellerEmail = "hemanthy426@gmail.com";
  const existingSeller = await db.select().from(schema.usersTable).where(eq(schema.usersTable.email, sellerEmail));
  let sellerId: number;
  if (existingSeller.length === 0) {
    const [seller] = await db.insert(schema.usersTable).values({
      name: "Hemanth (Showroom Seller)",
      email: sellerEmail,
      passwordHash: hashPassword("(hemanth)1234"),
      role: "seller",
      status: "active",
      phone: "+91 79936 54636",
      shopName: "Bhaskar Gold & Diamonds",
    }).returning();
    sellerId = seller.id;
  } else {
    sellerId = existingSeller[0].id;
  }

  // Seed Live Metal Rates
  const rates = await db.select().from(schema.goldSilverRatesTable);
  if (rates.length === 0) {
    await db.insert(schema.goldSilverRatesTable).values({
      goldRate22k: 7250,
      goldRate24k: 7910,
      silverRate1g: 95,
      silverRate10g: 950,
      silverRate1kg: 95000,
      sellerRateEditAllowed: true,
      updatedBy: adminId,
    });
  }

  // Seed Categories
  const existingCategories = await db.select().from(schema.categoriesTable);
  if (existingCategories.length === 0) {
    await db.insert(schema.categoriesTable).values([
      { name: "Gold Jewellery", metal: "gold", slug: "gold-jewellery", description: "Exquisite 22K & 24K hallmarked gold jewellery", imageUrl: "/images/gold-necklace.png" },
      { name: "Silver Jewellery", metal: "silver", slug: "silver-jewellery", description: "92.5 Sterling silver jewellery & ornaments", imageUrl: "/images/silver-necklace.png" },
      { name: "Necklaces", metal: "gold", slug: "necklaces", description: "Handcrafted traditional & modern bridal necklaces", imageUrl: "/images/gold-necklace.png" },
      { name: "Chains", metal: "gold", slug: "chains", description: "Solid daily-wear & celebration gold chains", imageUrl: "/images/gold-necklace.png" },
      { name: "Rings", metal: "all", slug: "rings", description: "Diamond, solitaire & studded gold/silver rings", imageUrl: "/images/gold-ring.png" },
      { name: "Bangles", metal: "gold", slug: "bangles", description: "Heritage kadas, daily bangles & sets", imageUrl: "/images/gold-bangles.png" },
      { name: "Earrings", metal: "gold", slug: "earrings", description: "Jhumkas, drops, chandbalis & studs", imageUrl: "/images/gold-earrings.png" },
      { name: "Bracelets", metal: "silver", slug: "bracelets", description: "Pure silver & gold designer bracelets", imageUrl: "/images/silver-bracelet.png" },
      { name: "Bridal Sets", metal: "gold", slug: "bridal-sets", description: "Grand South Indian & Royal wedding collections", imageUrl: "/images/gold-necklace.png" },
      { name: "Men's Jewellery", metal: "all", slug: "mens-jewellery", description: "Kadas, heavy chains & royal rings for men", imageUrl: "/images/gold-ring.png" },
    ]);
  }

  // Seed Realistic Showroom Products
  const existingProducts = await db.select().from(schema.productsTable);
  if (existingProducts.length === 0) {
    await db.insert(schema.productsTable).values([
      {
        name: "Royal Peacock Bridal Gold Necklace Set",
        description: "Intricately hand-carved 22K gold bridal necklace set featuring traditional peacock motifs, embellished with ruby and emerald accents. BIS Hallmarked with matching jhumkas.",
        metal: "gold",
        category: "Bridal Sets",
        purity: "22K (916 Hallmarked)",
        weightGrams: 64.5,
        makingCharges: 4500,
        wastagePercent: 10,
        price: 495000,
        stockCount: 4,
        available: true,
        isFeatured: true,
        isNewArrival: true,
        images: ["/images/gold-necklace.png"],
        sellerId: sellerId,
      },
      {
        name: "Heritage Lakshmi Kasu Gold Chain",
        description: "Classic South Indian Kasu Mala with embossed Goddess Lakshmi coins in 22K yellow gold. An auspicious heirloom piece for weddings and festive occasions.",
        metal: "gold",
        category: "Chains",
        purity: "22K (916 Hallmarked)",
        weightGrams: 32.0,
        makingCharges: 2500,
        wastagePercent: 8,
        price: 248000,
        stockCount: 6,
        available: true,
        isFeatured: true,
        isNewArrival: false,
        images: ["/images/gold-necklace.png"],
        sellerId: sellerId,
      },
      {
        name: "Solitaire Diamond Cut Gold Ring",
        description: "Elegant 22K yellow gold ring with brilliant round-cut zircon and fine micro-pave detailing. Perfectly contoured for daily luxury wear.",
        metal: "gold",
        category: "Rings",
        purity: "22K (916 Hallmarked)",
        weightGrams: 5.8,
        makingCharges: 950,
        wastagePercent: 6,
        price: 44500,
        stockCount: 15,
        available: true,
        isFeatured: true,
        isNewArrival: true,
        images: ["/images/gold-ring.png"],
        sellerId: sellerId,
      },
      {
        name: "Temple Antique Gold Jhumka Earrings",
        description: "Traditional antique-finish 22K gold jhumkas with hanging pearl drops and delicate floral filigree. Handcrafted by master showroom artisans.",
        metal: "gold",
        category: "Earrings",
        purity: "22K (916 Hallmarked)",
        weightGrams: 18.2,
        makingCharges: 1600,
        wastagePercent: 9,
        price: 139500,
        stockCount: 8,
        available: true,
        isFeatured: true,
        isNewArrival: false,
        images: ["/images/gold-earrings.png"],
        sellerId: sellerId,
      },
      {
        name: "Classic Filigree Gold Bangles (Set of 2)",
        description: "A pair of 22K gold bangles with refined lattice filigree work and screw-lock mechanism. Comfortable fit and timeless showroom appeal.",
        metal: "gold",
        category: "Bangles",
        purity: "22K (916 Hallmarked)",
        weightGrams: 28.5,
        makingCharges: 2200,
        wastagePercent: 8,
        price: 219000,
        stockCount: 5,
        available: true,
        isFeatured: false,
        isNewArrival: true,
        images: ["/images/gold-bangles.png"],
        sellerId: sellerId,
      },
      {
        name: "Royal Sterling Silver Choker Necklace",
        description: "Stunning 92.5% pure sterling silver choker necklace with oxidised antique detailing and floral cluster motifs. Perfect for ethnic and modern styling.",
        metal: "silver",
        category: "Silver Jewellery",
        purity: "92.5 Sterling Silver",
        weightGrams: 45.0,
        makingCharges: 850,
        wastagePercent: 5,
        price: 6800,
        stockCount: 12,
        available: true,
        isFeatured: true,
        isNewArrival: true,
        images: ["/images/silver-necklace.png"],
        sellerId: sellerId,
      },
      {
        name: "Oxidised Silver Floral Kada Bangles",
        description: "Solid 92.5 sterling silver handcrafted openable kada with textured tribal carvings. Hallmarked 925 with premium tarnish-resistant finish.",
        metal: "silver",
        category: "Silver Jewellery",
        purity: "92.5 Sterling Silver",
        weightGrams: 36.0,
        makingCharges: 600,
        wastagePercent: 5,
        price: 4950,
        stockCount: 10,
        available: true,
        isFeatured: false,
        isNewArrival: false,
        images: ["/images/silver-bangles.png"],
        sellerId: sellerId,
      },
      {
        name: "Silver Link Chain & Charm Bracelet",
        description: "Contemporary 92.5 sterling silver link bracelet with polished safety clasp. Light, stylish and durable for everyday showroom elegance.",
        metal: "silver",
        category: "Bracelets",
        purity: "92.5 Sterling Silver",
        weightGrams: 15.5,
        makingCharges: 400,
        wastagePercent: 4,
        price: 2450,
        stockCount: 20,
        available: true,
        isFeatured: true,
        isNewArrival: true,
        images: ["/images/silver-bracelet.png"],
        sellerId: sellerId,
      },
      {
        name: "Emerald Cut Solitaire Silver Ring",
        description: "925 hallmarked sterling silver ring mounted with an emerald-cut simulated gemstone surrounded by micro pavé accents.",
        metal: "silver",
        category: "Rings",
        purity: "92.5 Sterling Silver",
        weightGrams: 6.2,
        makingCharges: 350,
        wastagePercent: 4,
        price: 1850,
        stockCount: 25,
        available: true,
        isFeatured: false,
        isNewArrival: true,
        images: ["/images/silver-ring.png"],
        sellerId: sellerId,
      }
    ]);
  }

  // Seed Test Customer Reviews
  const existingReviews = await db.select().from(schema.reviewsTable);
  if (existingReviews.length === 0) {
    await db.insert(schema.reviewsTable).values([
      {
        reviewerName: "Rajeswari Sundaram",
        rating: 5,
        comment: "The showroom collection is majestic. We pre-ordered our daughter's bridal jewellery and collected it at the showroom right on time. Outstanding purity and finish!",
        isFeatured: true,
      },
      {
        reviewerName: "Karthik Venkat",
        rating: 5,
        comment: "Very transparent pricing based on today's gold rate and grams. Excellent customer service and smooth pre-order collection process.",
        isFeatured: true,
      },
      {
        reviewerName: "Ananya Sharma",
        rating: 5,
        comment: "I love the 92.5 sterling silver collection. The designs are genuine and classic. Chatting with the seller cleared all my doubts before visiting.",
        isFeatured: true,
      }
    ]);
  }
}

export * from "./schema";

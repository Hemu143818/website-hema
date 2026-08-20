import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, goldSilverRatesTable } from "@workspace/db";
import { UpdateRatesBody, UpdateRatePermissionsBody } from "@workspace/api-zod";
import { requireAuth, requireAdmin, type AuthenticatedRequest } from "../middlewares/requireAuth";

const router = Router();

// Public: Get today's gold and silver rates
router.get("/rates", async (_req, res): Promise<void> => {
  const rates = await db.select().from(goldSilverRatesTable).limit(1);
  if (rates.length === 0) {
    // Return default showroom rates if table empty
    res.json({
      id: 1,
      goldRate22k: 7250,
      goldRate24k: 7910,
      silverRate1g: 95,
      silverRate10g: 950,
      silverRate1kg: 95000,
      sellerRateEditAllowed: true,
      updatedBy: null,
      updatedAt: new Date().toISOString(),
    });
    return;
  }
  const rate = rates[0];
  res.json({
    id: rate.id,
    goldRate22k: rate.goldRate22k,
    goldRate24k: rate.goldRate24k,
    silverRate1g: rate.silverRate1g,
    silverRate10g: rate.silverRate10g,
    silverRate1kg: rate.silverRate1kg,
    sellerRateEditAllowed: rate.sellerRateEditAllowed,
    updatedBy: rate.updatedBy ?? null,
    updatedAt: rate.updatedAt.toISOString(),
  });
});

// Update rates: Admin has full access. Seller has access only if sellerRateEditAllowed is true.
router.put("/rates", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const { userRole, userId } = authReq;

  const currentRates = await db.select().from(goldSilverRatesTable).limit(1);
  const currentRate = currentRates[0];

  if (userRole !== "admin") {
    if (userRole !== "seller") {
      res.status(403).json({ error: "Only sellers and administrators can update rates" });
      return;
    }
    if (currentRate && !currentRate.sellerRateEditAllowed) {
      res.status(403).json({ error: "Rate updating for sellers is currently disabled by administrator" });
      return;
    }
  }

  const parsed = UpdateRatesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { goldRate22k, goldRate24k, silverRate1g, silverRate10g, silverRate1kg } = parsed.data;

  let updatedRate: any;
  if (!currentRate) {
    const [created] = await db.insert(goldSilverRatesTable).values({
      goldRate22k,
      goldRate24k,
      silverRate1g,
      silverRate10g,
      silverRate1kg,
      updatedBy: userId,
    }).returning();
    updatedRate = created;
  } else {
    const [updated] = await db.update(goldSilverRatesTable).set({
      goldRate22k,
      goldRate24k,
      silverRate1g,
      silverRate10g,
      silverRate1kg,
      updatedBy: userId,
      updatedAt: new Date(),
    }).where(eq(goldSilverRatesTable.id, currentRate.id)).returning();
    updatedRate = updated || currentRate;
  }

  res.json({
    id: updatedRate.id,
    goldRate22k: updatedRate.goldRate22k,
    goldRate24k: updatedRate.goldRate24k,
    silverRate1g: updatedRate.silverRate1g,
    silverRate10g: updatedRate.silverRate10g,
    silverRate1kg: updatedRate.silverRate1kg,
    sellerRateEditAllowed: updatedRate.sellerRateEditAllowed,
    updatedBy: updatedRate.updatedBy ?? null,
    updatedAt: updatedRate.updatedAt.toISOString(),
  });
});

// Admin: Toggle seller edit permissions
router.patch("/rates/permissions", requireAdmin, async (req, res): Promise<void> => {
  const parsed = UpdateRatePermissionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const rates = await db.select().from(goldSilverRatesTable).limit(1);
  if (rates.length === 0) {
    const [created] = await db.insert(goldSilverRatesTable).values({
      sellerRateEditAllowed: parsed.data.sellerRateEditAllowed,
    }).returning();
    res.json({
      id: created.id,
      goldRate22k: created.goldRate22k,
      goldRate24k: created.goldRate24k,
      silverRate1g: created.silverRate1g,
      silverRate10g: created.silverRate10g,
      silverRate1kg: created.silverRate1kg,
      sellerRateEditAllowed: created.sellerRateEditAllowed,
      updatedBy: created.updatedBy ?? null,
      updatedAt: created.updatedAt.toISOString(),
    });
    return;
  }

  const [updated] = await db.update(goldSilverRatesTable).set({
    sellerRateEditAllowed: parsed.data.sellerRateEditAllowed,
    updatedAt: new Date(),
  }).returning();

  res.json({
    id: updated.id,
    goldRate22k: updated.goldRate22k,
    goldRate24k: updated.goldRate24k,
    silverRate1g: updated.silverRate1g,
    silverRate10g: updated.silverRate10g,
    silverRate1kg: updated.silverRate1kg,
    sellerRateEditAllowed: updated.sellerRateEditAllowed,
    updatedBy: updated.updatedBy ?? null,
    updatedAt: updated.updatedAt.toISOString(),
  });
});

export default router;

import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, reviewsTable } from "@workspace/db";
import { CreateReviewBody, ListReviewsQueryParams } from "@workspace/api-zod";
import { optionalAuth } from "../middlewares/requireAuth";

const router = Router();

function reviewToResponse(r: typeof reviewsTable.$inferSelect) {
  return {
    id: r.id,
    userId: r.userId ?? null,
    productId: r.productId ?? null,
    reviewerName: r.reviewerName,
    rating: r.rating,
    comment: r.comment,
    isFeatured: r.isFeatured,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/reviews", async (req, res): Promise<void> => {
  const parsed = ListReviewsQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  const conditions = [];
  if (q.productId != null) conditions.push(eq(reviewsTable.productId, q.productId));
  if (q.featured === true) conditions.push(eq(reviewsTable.isFeatured, true));

  const reviews = conditions.length > 0
    ? await db.select().from(reviewsTable).where(and(...conditions))
    : await db.select().from(reviewsTable);

  res.json(reviews.map(reviewToResponse));
});

router.post("/reviews", optionalAuth, async (req, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const userId = (req as any).userId as number | undefined;
  const [review] = await db.insert(reviewsTable).values({
    ...parsed.data,
    userId: userId ?? null,
    isFeatured: false,
  }).returning();
  res.status(201).json(reviewToResponse(review));
});

export default router;

import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, categoriesTable } from "@workspace/db";
import { ListCategoriesQueryParams } from "@workspace/api-zod";

const router = Router();

function catToResponse(c: typeof categoriesTable.$inferSelect) {
  return { ...c, description: c.description ?? null, imageUrl: c.imageUrl ?? null };
}

router.get("/categories", async (req, res): Promise<void> => {
  const parsed = ListCategoriesQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  let query = db.select().from(categoriesTable);
  if (q.metal && q.metal !== "all") {
    const categories = await db.select().from(categoriesTable).where(eq(categoriesTable.metal, q.metal));
    res.json(categories.map(catToResponse));
    return;
  }

  const categories = await query;
  res.json(categories.map(catToResponse));
});

export default router;

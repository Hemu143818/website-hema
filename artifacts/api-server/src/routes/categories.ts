import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, categoriesTable } from "@workspace/db";
import { ListCategoriesQueryParams, CreateCategoryBody } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

function catToResponse(c: typeof categoriesTable.$inferSelect) {
  return { ...c, description: c.description ?? null, imageUrl: c.imageUrl ?? null };
}

router.get("/categories", async (req, res): Promise<void> => {
  const parsed = ListCategoriesQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  if (q.metal && q.metal !== "all") {
    const categories = await db.select().from(categoriesTable).where(eq(categoriesTable.metal, q.metal));
    res.json(categories.map(catToResponse));
    return;
  }

  const categories = await db.select().from(categoriesTable);
  res.json(categories.map(catToResponse));
});

router.post("/categories", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [category] = await db.insert(categoriesTable).values(parsed.data).returning();
  res.status(201).json(catToResponse(category));
});

router.delete("/categories/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.sendStatus(204);
});

export default router;

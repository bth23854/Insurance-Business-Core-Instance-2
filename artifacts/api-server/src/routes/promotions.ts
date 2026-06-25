import { Router } from "express";
import { db, promotions } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const promotionsRouter = Router();

promotionsRouter.get("/", async (_req, res) => {
  const all = await db.query.promotions.findMany({ where: eq(promotions.active, true), orderBy: [desc(promotions.createdAt)] });
  res.json(all);
});

promotionsRouter.post("/", requireAuth, requireRole("compagnie","admin"), async (req, res) => {
  const { title, description, discountPercent, validFrom, validUntil, imageUrl } = req.body;
  if (!title) { res.status(400).json({ error: "Titre requis" }); return; }
  const [p] = await db.insert(promotions).values({ title, description, discountPercent, validFrom: validFrom ? new Date(validFrom) : undefined, validUntil: validUntil ? new Date(validUntil) : undefined, imageUrl }).returning();
  res.status(201).json(p);
});

promotionsRouter.patch("/:id", requireAuth, requireRole("compagnie","admin"), async (req, res) => {
  const [updated] = await db.update(promotions).set(req.body).where(eq(promotions.id, parseInt(req.params.id))).returning();
  res.json(updated);
});

promotionsRouter.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  await db.delete(promotions).where(eq(promotions.id, parseInt(req.params.id)));
  res.status(204).end();
});

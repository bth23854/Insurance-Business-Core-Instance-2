import { Router } from "express";
import { db, formations } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const formationsRouter = Router();

formationsRouter.get("/", async (_req, res) => {
  const all = await db.query.formations.findMany({ orderBy: [desc(formations.createdAt)] });
  res.json(all);
});

formationsRouter.get("/:id", async (req, res) => {
  const f = await db.query.formations.findFirst({ where: eq(formations.id, parseInt(req.params.id)) });
  if (!f) { res.status(404).json({ error: "Formation introuvable" }); return; }
  res.json(f);
});

formationsRouter.post("/", requireAuth, async (req, res) => {
  const { title, description, category, price, duration, level, imageUrl } = req.body;
  if (!title) { res.status(400).json({ error: "Titre requis" }); return; }
  const [f] = await db.insert(formations).values({ title, description, category, price, duration, level, imageUrl, instructorId: req.user!.userId }).returning();
  res.status(201).json(f);
});

formationsRouter.patch("/:id", requireAuth, async (req, res) => {
  const [updated] = await db.update(formations).set(req.body).where(eq(formations.id, parseInt(req.params.id))).returning();
  res.json(updated);
});

formationsRouter.delete("/:id", requireAuth, async (req, res) => {
  await db.delete(formations).where(eq(formations.id, parseInt(req.params.id)));
  res.status(204).end();
});

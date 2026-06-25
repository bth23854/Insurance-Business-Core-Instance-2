import { Router } from "express";
import { db, podcasts } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const podcastsRouter = Router();

podcastsRouter.get("/", async (_req, res) => {
  const all = await db.query.podcasts.findMany({ where: eq(podcasts.published, true), orderBy: [desc(podcasts.publishedAt)] });
  res.json(all);
});

podcastsRouter.get("/:id", async (req, res) => {
  const p = await db.query.podcasts.findFirst({ where: eq(podcasts.id, parseInt(req.params.id)) });
  if (!p) { res.status(404).json({ error: "Podcast introuvable" }); return; }
  res.json(p);
});

podcastsRouter.post("/", requireAuth, async (req, res) => {
  const { title, description, audioUrl, coverUrl, durationSec, category } = req.body;
  if (!title) { res.status(400).json({ error: "Titre requis" }); return; }
  const [p] = await db.insert(podcasts).values({ title, description, audioUrl, coverUrl, durationSec, category, authorId: req.user!.userId }).returning();
  res.status(201).json(p);
});

podcastsRouter.patch("/:id", requireAuth, async (req, res) => {
  const p = await db.query.podcasts.findFirst({ where: eq(podcasts.id, parseInt(req.params.id)) });
  if (!p) { res.status(404).json({ error: "Introuvable" }); return; }
  if (p.authorId !== req.user!.userId && req.user!.role !== "admin") { res.status(403).json({ error: "Interdit" }); return; }
  const [updated] = await db.update(podcasts).set(req.body).where(eq(podcasts.id, p.id)).returning();
  res.json(updated);
});

podcastsRouter.delete("/:id", requireAuth, async (req, res) => {
  await db.delete(podcasts).where(eq(podcasts.id, parseInt(req.params.id)));
  res.status(204).end();
});

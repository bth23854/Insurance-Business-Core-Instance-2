import { Router } from "express";
import { db, newsletters, newsletterSubscriptions } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const newslettersRouter = Router();

newslettersRouter.get("/", async (_req, res) => {
  const all = await db.query.newsletters.findMany({ where: eq(newsletters.published, true), orderBy: [desc(newsletters.publishedAt)] });
  res.json(all);
});

newslettersRouter.post("/", requireAuth, async (req, res) => {
  const { title, content } = req.body;
  if (!title) { res.status(400).json({ error: "Titre requis" }); return; }
  const [n] = await db.insert(newsletters).values({ title, content, authorId: req.user!.userId }).returning();
  res.status(201).json(n);
});

newslettersRouter.post("/subscribe", async (req, res) => {
  const { email } = req.body;
  if (!email) { res.status(400).json({ error: "Email requis" }); return; }
  try {
    const [sub] = await db.insert(newsletterSubscriptions).values({ email }).returning();
    res.status(201).json(sub);
  } catch {
    res.status(409).json({ error: "Déjà inscrit" });
  }
});

newslettersRouter.patch("/:id/publish", requireAuth, async (req, res) => {
  const [updated] = await db.update(newsletters).set({ published: true, publishedAt: new Date() }).where(eq(newsletters.id, parseInt(req.params.id))).returning();
  res.json(updated);
});

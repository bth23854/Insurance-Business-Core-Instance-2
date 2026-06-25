import { Router } from "express";
import { db, forums, forumPosts } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const forumsRouter = Router();

forumsRouter.get("/", async (_req, res) => {
  const all = await db.query.forums.findMany({ orderBy: [desc(forums.pinned), desc(forums.createdAt)] });
  res.json(all);
});

forumsRouter.get("/:id", async (req, res) => {
  const forum = await db.query.forums.findFirst({ where: eq(forums.id, parseInt(req.params.id)) });
  if (!forum) { res.status(404).json({ error: "Forum introuvable" }); return; }
  const posts = await db.query.forumPosts.findMany({ where: eq(forumPosts.forumId, forum.id), orderBy: [desc(forumPosts.createdAt)] });
  res.json({ ...forum, posts });
});

forumsRouter.post("/", requireAuth, async (req, res) => {
  const { title, description, category } = req.body;
  if (!title) { res.status(400).json({ error: "Titre requis" }); return; }
  const [forum] = await db.insert(forums).values({ title, description, category, creatorId: req.user!.userId }).returning();
  res.status(201).json(forum);
});

forumsRouter.post("/:id/posts", requireAuth, async (req, res) => {
  const { content, parentId } = req.body;
  if (!content) { res.status(400).json({ error: "Contenu requis" }); return; }
  const [post] = await db.insert(forumPosts).values({ forumId: parseInt(req.params.id), content, parentId, authorId: req.user!.userId }).returning();
  await db.update(forums).set({ postsCount: sql`${forums.postsCount} + 1` }).where(eq(forums.id, parseInt(req.params.id)));
  res.status(201).json(post);
});

forumsRouter.delete("/:id", requireAuth, async (req, res) => {
  const forum = await db.query.forums.findFirst({ where: eq(forums.id, parseInt(req.params.id)) });
  if (!forum) { res.status(404).json({ error: "Introuvable" }); return; }
  if (forum.creatorId !== req.user!.userId && req.user!.role !== "admin") { res.status(403).json({ error: "Interdit" }); return; }
  await db.delete(forums).where(eq(forums.id, forum.id));
  res.status(204).end();
});

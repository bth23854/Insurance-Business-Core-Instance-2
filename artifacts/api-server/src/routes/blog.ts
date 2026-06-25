import { Router } from "express";
import { db, blogPosts } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const blogRouter = Router();

blogRouter.get("/", async (_req, res) => {
  const posts = await db.query.blogPosts.findMany({ where: eq(blogPosts.published, true), orderBy: [desc(blogPosts.createdAt)] });
  res.json(posts);
});

blogRouter.get("/all", requireAuth, async (_req, res) => {
  const posts = await db.query.blogPosts.findMany({ orderBy: [desc(blogPosts.createdAt)] });
  res.json(posts);
});

blogRouter.get("/:id", async (req, res) => {
  const post = await db.query.blogPosts.findFirst({ where: eq(blogPosts.id, parseInt(req.params.id)) });
  if (!post) { res.status(404).json({ error: "Article introuvable" }); return; }
  await db.update(blogPosts).set({ views: (post.views ?? 0) + 1 }).where(eq(blogPosts.id, post.id));
  res.json(post);
});

blogRouter.post("/", requireAuth, async (req, res) => {
  const { title, content, excerpt, category, tags, imageUrl } = req.body;
  if (!title) { res.status(400).json({ error: "Titre requis" }); return; }
  const [post] = await db.insert(blogPosts).values({ title, content, excerpt, category, tags, imageUrl, authorId: req.user!.userId }).returning();
  res.status(201).json(post);
});

blogRouter.patch("/:id", requireAuth, async (req, res) => {
  const post = await db.query.blogPosts.findFirst({ where: eq(blogPosts.id, parseInt(req.params.id)) });
  if (!post) { res.status(404).json({ error: "Introuvable" }); return; }
  if (post.authorId !== req.user!.userId && req.user!.role !== "admin") { res.status(403).json({ error: "Interdit" }); return; }
  const [updated] = await db.update(blogPosts).set({ ...req.body, updatedAt: new Date() }).where(eq(blogPosts.id, post.id)).returning();
  res.json(updated);
});

blogRouter.delete("/:id", requireAuth, async (req, res) => {
  const post = await db.query.blogPosts.findFirst({ where: eq(blogPosts.id, parseInt(req.params.id)) });
  if (!post) { res.status(404).json({ error: "Introuvable" }); return; }
  if (post.authorId !== req.user!.userId && req.user!.role !== "admin") { res.status(403).json({ error: "Interdit" }); return; }
  await db.delete(blogPosts).where(eq(blogPosts.id, post.id));
  res.status(204).end();
});

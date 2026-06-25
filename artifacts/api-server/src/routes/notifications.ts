import { Router } from "express";
import { db, notifications } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get("/", async (req, res) => {
  const all = await db.query.notifications.findMany({ where: eq(notifications.userId, req.user!.userId), orderBy: [desc(notifications.createdAt)] });
  res.json(all);
});

notificationsRouter.get("/unread-count", async (req, res) => {
  const unread = await db.query.notifications.findMany({ where: and(eq(notifications.userId, req.user!.userId), eq(notifications.read, false)) });
  res.json({ count: unread.length });
});

notificationsRouter.patch("/:id/read", async (req, res) => {
  await db.update(notifications).set({ read: true }).where(and(eq(notifications.id, parseInt(req.params.id)), eq(notifications.userId, req.user!.userId)));
  res.json({ ok: true });
});

notificationsRouter.patch("/read-all", async (req, res) => {
  await db.update(notifications).set({ read: true }).where(eq(notifications.userId, req.user!.userId));
  res.json({ ok: true });
});

notificationsRouter.post("/", requireAuth, async (req, res) => {
  const { userId, title, message, type } = req.body;
  if (!userId || !title) { res.status(400).json({ error: "userId et titre requis" }); return; }
  const [n] = await db.insert(notifications).values({ userId, title, message, type }).returning();
  res.status(201).json(n);
});

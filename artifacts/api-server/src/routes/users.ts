import { Router } from "express";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const usersRouter = Router();
usersRouter.use(requireAuth);

usersRouter.get("/", requireRole("admin"), async (_req, res) => {
  const all = await db.query.users.findMany({ columns: { passwordHash: false } });
  res.json(all);
});

usersRouter.get("/:id", async (req, res) => {
  const user = await db.query.users.findFirst({ where: eq(users.id, parseInt(req.params.id)) });
  if (!user) { res.status(404).json({ error: "Introuvable" }); return; }
  const { passwordHash: _, ...safe } = user;
  res.json(safe);
});

usersRouter.patch("/:id", async (req, res) => {
  if (req.user!.userId !== parseInt(req.params.id) && req.user!.role !== "admin") {
    res.status(403).json({ error: "Interdit" }); return;
  }
  const { firstName, lastName, phone, avatar } = req.body;
  const [updated] = await db.update(users).set({ firstName, lastName, phone, avatar, updatedAt: new Date() }).where(eq(users.id, parseInt(req.params.id))).returning();
  res.json(updated);
});

usersRouter.delete("/:id", requireRole("admin"), async (req, res) => {
  await db.delete(users).where(eq(users.id, parseInt(req.params.id)));
  res.status(204).end();
});

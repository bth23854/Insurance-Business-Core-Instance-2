import { Router } from "express";
import { db, brokers } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const brokersRouter = Router();

brokersRouter.get("/", async (_req, res) => {
  const all = await db.query.brokers.findMany({ orderBy: [desc(brokers.createdAt)] });
  res.json(all);
});

brokersRouter.post("/", requireAuth, async (req, res) => {
  const { licenseNumber, companyName, address, city } = req.body;
  const [b] = await db.insert(brokers).values({ licenseNumber, companyName, address, city, userId: req.user!.userId }).returning();
  res.status(201).json(b);
});

brokersRouter.patch("/:id/verify", requireAuth, requireRole("admin"), async (req, res) => {
  const [updated] = await db.update(brokers).set({ verified: true }).where(eq(brokers.id, parseInt(req.params.id))).returning();
  res.json(updated);
});

brokersRouter.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  await db.delete(brokers).where(eq(brokers.id, parseInt(req.params.id)));
  res.status(204).end();
});

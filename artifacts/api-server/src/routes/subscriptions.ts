import { Router } from "express";
import { db, subscriptions, insuranceProducts } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const subscriptionsRouter = Router();
subscriptionsRouter.use(requireAuth);

// Client: list own subscriptions
subscriptionsRouter.get("/", async (req, res) => {
  const mine = await db.query.subscriptions.findMany({
    where: eq(subscriptions.userId, req.user!.userId),
    orderBy: [desc(subscriptions.createdAt)],
  });
  res.json(mine);
});

// Admin: list all subscriptions
subscriptionsRouter.get("/all", requireRole("admin", "compagnie"), async (_req, res) => {
  const all = await db.query.subscriptions.findMany({ orderBy: [desc(subscriptions.createdAt)] });
  res.json(all);
});

// Submit a new subscription
subscriptionsRouter.post("/", async (req, res) => {
  const { productId, firstName, lastName, phone, address, city, idNumber, notes } = req.body;
  if (!productId) { res.status(400).json({ error: "Produit requis" }); return; }
  const product = await db.query.insuranceProducts.findFirst({ where: eq(insuranceProducts.id, parseInt(productId)) });
  if (!product) { res.status(404).json({ error: "Produit introuvable" }); return; }
  const [sub] = await db.insert(subscriptions).values({
    userId: req.user!.userId,
    productId: parseInt(productId),
    firstName, lastName, phone, address, city, idNumber, notes,
    monthlyPremium: product.priceMonthly,
    status: "pending",
  }).returning();
  res.status(201).json(sub);
});

// Admin: update status
subscriptionsRouter.patch("/:id/status", requireRole("admin", "compagnie"), async (req, res) => {
  const { status } = req.body;
  if (!["pending","active","cancelled","rejected"].includes(status)) {
    res.status(400).json({ error: "Statut invalide" }); return;
  }
  const [updated] = await db.update(subscriptions)
    .set({ status, updatedAt: new Date(), ...(status === "active" ? { startDate: new Date() } : {}) })
    .where(eq(subscriptions.id, parseInt(req.params.id)))
    .returning();
  res.json(updated);
});

// Cancel own subscription
subscriptionsRouter.patch("/:id/cancel", async (req, res) => {
  const sub = await db.query.subscriptions.findFirst({ where: eq(subscriptions.id, parseInt(req.params.id)) });
  if (!sub || sub.userId !== req.user!.userId) { res.status(403).json({ error: "Interdit" }); return; }
  const [updated] = await db.update(subscriptions).set({ status: "cancelled", updatedAt: new Date() }).where(eq(subscriptions.id, sub.id)).returning();
  res.json(updated);
});

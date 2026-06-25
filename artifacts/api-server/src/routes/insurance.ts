import { Router } from "express";
import { db, insuranceProducts } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const insuranceRouter = Router();

insuranceRouter.get("/", async (_req, res) => {
  const all = await db.query.insuranceProducts.findMany({ where: eq(insuranceProducts.active, true), orderBy: [desc(insuranceProducts.createdAt)] });
  res.json(all);
});

insuranceRouter.get("/:id", async (req, res) => {
  const p = await db.query.insuranceProducts.findFirst({ where: eq(insuranceProducts.id, parseInt(req.params.id)) });
  if (!p) { res.status(404).json({ error: "Produit introuvable" }); return; }
  res.json(p);
});

insuranceRouter.post("/", requireAuth, requireRole("compagnie","admin"), async (req, res) => {
  const { name, type, description, coverage, priceMonthly } = req.body;
  if (!name) { res.status(400).json({ error: "Nom requis" }); return; }
  const [p] = await db.insert(insuranceProducts).values({ name, type, description, coverage, priceMonthly }).returning();
  res.status(201).json(p);
});

insuranceRouter.patch("/:id", requireAuth, requireRole("compagnie","admin"), async (req, res) => {
  const [updated] = await db.update(insuranceProducts).set(req.body).where(eq(insuranceProducts.id, parseInt(req.params.id))).returning();
  res.json(updated);
});

insuranceRouter.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  await db.delete(insuranceProducts).where(eq(insuranceProducts.id, parseInt(req.params.id)));
  res.status(204).end();
});

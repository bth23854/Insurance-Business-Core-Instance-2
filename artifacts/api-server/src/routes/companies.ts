import { Router } from "express";
import { db, companies } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const companiesRouter = Router();

companiesRouter.get("/", async (_req, res) => {
  const all = await db.query.companies.findMany({ orderBy: [desc(companies.createdAt)] });
  res.json(all);
});

companiesRouter.get("/:id", async (req, res) => {
  const c = await db.query.companies.findFirst({ where: eq(companies.id, parseInt(req.params.id)) });
  if (!c) { res.status(404).json({ error: "Entreprise introuvable" }); return; }
  res.json(c);
});

companiesRouter.post("/", requireAuth, requireRole("compagnie","admin"), async (req, res) => {
  const { name, registrationNumber, address, city, logo } = req.body;
  if (!name) { res.status(400).json({ error: "Nom requis" }); return; }
  const [c] = await db.insert(companies).values({ name, registrationNumber, address, city, logo, userId: req.user!.userId }).returning();
  res.status(201).json(c);
});

companiesRouter.patch("/:id", requireAuth, async (req, res) => {
  const [updated] = await db.update(companies).set(req.body).where(eq(companies.id, parseInt(req.params.id))).returning();
  res.json(updated);
});

companiesRouter.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  await db.delete(companies).where(eq(companies.id, parseInt(req.params.id)));
  res.status(204).end();
});

import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod/v4";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["client","bloggueur","journaliste","ecole","compagnie","professionnel"]).default("client"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
});

authRouter.post("/register", async (req, res) => {
  const body = registerSchema.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: z.prettifyError(body.error) }); return; }
  const { email, password, role, firstName, lastName, phone } = body.data;
  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing) { res.status(409).json({ error: "Email déjà utilisé" }); return; }
  const passwordHash = bcrypt.hashSync(password, 10);
  const [user] = await db.insert(users).values({ email, passwordHash, role, firstName, lastName, phone }).returning();
  const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, process.env.SESSION_SECRET!, { expiresIn: "7d" });
  res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName } });
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) { res.status(400).json({ error: "Email et mot de passe requis" }); return; }
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    res.status(401).json({ error: "Identifiants incorrects" }); return;
  }
  const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, process.env.SESSION_SECRET!, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName } });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await db.query.users.findFirst({ where: eq(users.id, req.user!.userId) });
  if (!user) { res.status(404).json({ error: "Utilisateur introuvable" }); return; }
  res.json({ id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName, phone: user.phone, avatar: user.avatar, verified: user.verified });
});

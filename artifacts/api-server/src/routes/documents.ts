import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, userDocuments } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s/g, "_")}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

export const documentsRouter = Router();
documentsRouter.use(requireAuth);

documentsRouter.get("/", async (req, res) => {
  const docs = await db.query.userDocuments.findMany({ where: eq(userDocuments.userId, req.user!.userId) });
  res.json(docs);
});

documentsRouter.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: "Fichier requis" }); return; }
  const { docType } = req.body;
  if (!docType) { res.status(400).json({ error: "Type de document requis" }); return; }
  const fileUrl = `/api/uploads/${req.file.filename}`;
  const [doc] = await db.insert(userDocuments).values({ userId: req.user!.userId, docType, fileUrl }).returning();
  res.status(201).json(doc);
});

documentsRouter.delete("/:id", async (req, res) => {
  await db.delete(userDocuments).where(eq(userDocuments.id, parseInt(req.params.id)));
  res.status(204).end();
});

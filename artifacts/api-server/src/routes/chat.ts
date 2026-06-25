import { Router } from "express";
import { db, chatRooms, chatMessages } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

export const chatRouter = Router();
chatRouter.use(requireAuth);

chatRouter.get("/rooms", async (_req, res) => {
  const rooms = await db.query.chatRooms.findMany({ where: eq(chatRooms.type, "public") });
  res.json(rooms);
});

chatRouter.get("/rooms/:id/messages", async (req, res) => {
  const limit = parseInt(req.query.limit as string ?? "50");
  const messages = await db.query.chatMessages.findMany({
    where: eq(chatMessages.roomId, parseInt(req.params.id)),
    orderBy: [desc(chatMessages.createdAt)],
    limit,
  });
  res.json(messages.reverse());
});

chatRouter.post("/rooms/:id/messages", async (req, res) => {
  const { content } = req.body;
  if (!content?.trim()) { res.status(400).json({ error: "Message vide" }); return; }
  const [msg] = await db.insert(chatMessages).values({ roomId: parseInt(req.params.id), content, senderId: req.user!.userId }).returning();
  res.status(201).json(msg);
});

chatRouter.post("/rooms", requireAuth, async (req, res) => {
  const { name, description } = req.body;
  if (!name) { res.status(400).json({ error: "Nom requis" }); return; }
  const [room] = await db.insert(chatRooms).values({ name, description }).returning();
  res.status(201).json(room);
});

import type { Request, Response } from "express";
import { Log } from "../../../logging_middleware/logger";

// Simple in-memory store
const notifications: Record<string, any> = {};
let idCounter = 1;

export async function getNotifications(_req: Request, res: Response): Promise<void> {
  await Log("backend", "info", "routes", "Fetching notifications");
  res.json({ notifications: Object.values(notifications).slice(0, 10) });
}

export async function readNotification(req: Request, res: Response): Promise<void> {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!id || !notifications[id]) {
    res.status(404).json({ error: "Notification not found" });
    return;
  }
  
  notifications[id].read = true;
  await Log("backend", "info", "routes", `Marked ${id} as read`);
  res.json({ notification: notifications[id] });
}

export async function broadcastNotification(req: Request, res: Response): Promise<void> {
  const { type, message } = req.body;
  if (!type || !message) {
    res.status(400).json({ error: "type and message required" });
    return;
  }
  
  const id = String(idCounter++);
  const notification = {
    id,
    type,
    message,
    timestamp: new Date().toISOString(),
    read: false,
  };
  
  notifications[id] = notification;
  await Log("backend", "warn", "routes", "Broadcast created");
  res.status(201).json({ notification });
}

export async function deleteNotification(req: Request, res: Response): Promise<void> {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!id || !notifications[id]) {
    res.status(404).json({ error: "Notification not found" });
    return;
  }
  
  delete notifications[id];
  await Log("backend", "warn", "routes", `Deleted ${id}`);
  res.status(204).send();
}

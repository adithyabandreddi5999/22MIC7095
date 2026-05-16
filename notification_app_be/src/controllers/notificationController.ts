import type { Request, Response } from "express";
import { Log } from "../../../logging_middleware/logger";
import { broadcastNotification, listNotifications, markNotificationAsRead, removeNotification } from "../services/notificationService";
import type { BroadcastNotificationRequest } from "../types/notification";
import { AppError } from "../utils/appError";

export async function getNotificationsController(_req: Request, res: Response): Promise<void> {
  const notifications = await listNotifications();
  await Log("backend", "info", "controller", "Fetched priority notifications");
  res.json({ notifications });
}

function resolveParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

export async function readNotificationController(req: Request, res: Response): Promise<void> {
  const id = resolveParam(req.params.id);
  if (!id) {
    throw new AppError("Notification id is required", 400);
  }

  const notification = await markNotificationAsRead(id);
  await Log("backend", "info", "controller", `Notification ${id} marked as read`);
  res.json({ notification });
}

export async function broadcastNotificationController(req: Request, res: Response): Promise<void> {
  const body = req.body as Partial<BroadcastNotificationRequest>;
  if (!body?.type || !body?.message) {
    throw new AppError("type and message are required", 400);
  }

  const notification = await broadcastNotification({ type: body.type, message: body.message });
  await Log("backend", "warn", "controller", "Broadcast notification requested");
  res.status(201).json({ notification });
}

export async function deleteNotificationController(req: Request, res: Response): Promise<void> {
  const id = resolveParam(req.params.id);
  if (!id) {
    throw new AppError("Notification id is required", 400);
  }

  await removeNotification(id);
  await Log("backend", "warn", "controller", `Notification ${id} deleted`);
  res.status(204).send();
}

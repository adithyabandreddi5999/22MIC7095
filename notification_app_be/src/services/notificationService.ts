import { Log } from "../../../logging_middleware/logger";
import { getProtected } from "../utils/apiClient";
import { AppError } from "../utils/appError";
import { MinHeap } from "../utils/priorityQueue";
import { getNotificationScore } from "../utils/scoring";
import type { BroadcastNotificationRequest, NotificationRecord, NotificationType } from "../types/notification";

interface EvaluationNotificationResponse {
  data?: unknown[];
  notifications?: unknown[];
  items?: unknown[];
  result?: unknown[];
}

const remoteSeedUrl = "/notifications";
const priorityLimit = 10;

let store: NotificationRecord[] = [];
let loaded = false;

function isNotificationType(value: unknown): value is NotificationType {
  return value === "Placement" || value === "Result" || value === "Event";
}

function normalizeBoolean(value: unknown): boolean {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return ["true", "yes", "read"].includes(value.toLowerCase());
  }

  if (typeof value === "number") {
    return value !== 0;
  }

  return false;
}

function normalizeRecord(item: Record<string, unknown>, index: number): NotificationRecord {
  const timestamp = String(item.timestamp ?? item.time ?? item.createdAt ?? new Date().toISOString());
  const id = String(item.id ?? item.ID ?? item.notificationId ?? index + 1);
  const type = isNotificationType(item.type) ? item.type : "Event";
  const message = String(item.message ?? item.body ?? item.text ?? "");
  const read = normalizeBoolean(item.read ?? item.isRead ?? item.seen ?? item.readStatus);

  return {
    id,
    type,
    message,
    timestamp,
    read,
  };
}

function asArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const record = payload as EvaluationNotificationResponse;
    for (const candidate of [record.data, record.notifications, record.items, record.result]) {
      if (Array.isArray(candidate)) {
        return candidate;
      }
    }
  }

  return [];
}

async function loadStore(): Promise<void> {
  if (loaded) {
    return;
  }

  await Log("backend", "info", "service", "Loading notifications from evaluation service");
  const response = await getProtected<unknown>(remoteSeedUrl);
  const notifications = asArray(response);
  store = notifications
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item, index) => normalizeRecord(item, index));
  loaded = true;
}

function clone(notification: NotificationRecord): NotificationRecord {
  return { ...notification };
}

function getTopUnreadNotifications(notifications: NotificationRecord[], limit: number): NotificationRecord[] {
  const heap = new MinHeap<{ score: number; notification: NotificationRecord }>((left, right) => left.score - right.score);

  for (const notification of notifications) {
    if (notification.read) {
      continue;
    }

    const scored = {
      score: getNotificationScore(notification),
      notification,
    };

    if (heap.size() < limit) {
      heap.push(scored);
      continue;
    }

    const smallest = heap.peek();
    if (smallest && scored.score > smallest.score) {
      heap.pop();
      heap.push(scored);
    }
  }

  return heap
    .toArray()
    .sort((left, right) => right.score - left.score)
    .map((entry) => clone(entry.notification));
}

export async function listNotifications(): Promise<NotificationRecord[]> {
  await loadStore();
  await Log("backend", "info", "service", "Selecting priority inbox notifications");
  return getTopUnreadNotifications(store, priorityLimit);
}

export async function markNotificationAsRead(id: string): Promise<NotificationRecord> {
  await loadStore();
  const notification = store.find((item) => item.id === id);
  if (!notification) {
    throw new AppError(`Notification ${id} not found`, 404);
  }

  notification.read = true;
  await Log("backend", "info", "service", `Marked notification ${id} as read`);
  return clone(notification);
}

export async function broadcastNotification(payload: BroadcastNotificationRequest): Promise<NotificationRecord> {
  await loadStore();
  const notification: NotificationRecord = {
    id: String(Date.now()),
    type: payload.type,
    message: payload.message,
    timestamp: new Date().toISOString(),
    read: false,
  };

  store.unshift(notification);
  await Log("backend", "warn", "service", `Broadcast notification created: ${notification.id}`);
  return clone(notification);
}

export async function removeNotification(id: string): Promise<void> {
  await loadStore();
  const existingLength = store.length;
  store = store.filter((item) => item.id !== id);
  if (store.length === existingLength) {
    throw new AppError(`Notification ${id} not found`, 404);
  }

  await Log("backend", "warn", "service", `Deleted notification ${id}`);
}

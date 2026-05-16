import type { NotificationRecord } from "../types/notification";

const TYPE_WEIGHT: Record<NotificationRecord["type"], number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

export function parseTimestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getNotificationScore(notification: NotificationRecord): number {
  const base = TYPE_WEIGHT[notification.type] ?? 0;
  const timestampScore = parseTimestamp(notification.timestamp);
  return base * 1_000_000_000_000 + timestampScore;
}

export type NotificationType = "Placement" | "Result" | "Event";

export interface NotificationRecord {
  id: string;
  type: NotificationType;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface BroadcastNotificationRequest {
  type: NotificationType;
  message: string;
}

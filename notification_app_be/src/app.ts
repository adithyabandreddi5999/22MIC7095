import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import "dotenv/config";
import { Log } from "../../logging_middleware/logger";
import * as notificationHandlers from "./routes/notifications";

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

// Simple request logger
app.use(async (req: Request, _res: Response, next: NextFunction) => {
  await Log("backend", "info", "middleware", `${req.method} ${req.path}`).catch(() => {});
  next();
});

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Notification routes
app.get("/notifications", notificationHandlers.getNotifications);
app.patch("/notifications/:id/read", notificationHandlers.readNotification);
app.post("/notifications/broadcast", notificationHandlers.broadcastNotification);
app.delete("/notifications/:id", notificationHandlers.deleteNotification);

// Error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const message = err.message || "Server error";
  void Log("backend", "error", "middleware", message);
  res.status(500).json({ error: message });
});

export default app;

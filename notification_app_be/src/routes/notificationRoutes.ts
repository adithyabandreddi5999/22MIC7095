import { Router } from "express";
import {
  broadcastNotificationController,
  deleteNotificationController,
  getNotificationsController,
  readNotificationController,
} from "../controllers/notificationController";

const router = Router();

router.get("/", getNotificationsController);
router.patch("/:id/read", readNotificationController);
router.post("/broadcast", broadcastNotificationController);
router.delete("/:id", deleteNotificationController);

export default router;

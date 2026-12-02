import express from "express";
import { query } from "express-validator";
import {
  listNotifications,
  unreadCount,
  markRead,
  markAllRead,
} from "../controllers/notificationController.js";
import { protect } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.get(
  "/",
  protect,
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  listNotifications
);
router.get("/unread-count", protect, unreadCount);
router.put("/read-all", protect, markAllRead);
router.put("/:id/read", protect, idParams("id"), validate, markRead);

export default router;
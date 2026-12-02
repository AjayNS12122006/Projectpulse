import express from "express";
import rateLimit from "express-rate-limit";
import { body, query } from "express-validator";
import { protect } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";
import {
  createDirectConversation,
  deleteMessage,
  getProjectConversation,
  listConversations,
  listMessages,
  markRead,
  reactToMessage,
  sendMessage,
  unreadCount,
} from "../controllers/chatController.js";

const router = express.Router();
const sendLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  keyGenerator: (req) => String(req.user._id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many messages, please try again later" },
});

router.use(protect);
router.get(
  "/conversations",
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  listConversations
);
router.post(
  "/conversations/direct",
  body("userId").isMongoId().withMessage("Invalid user"),
  validate,
  createDirectConversation
);
router.get("/conversations/project/:projectId", idParams("projectId"), validate, getProjectConversation);
router.get(
  "/conversations/:id/messages",
  idParams("id"),
  query("before").optional().isISO8601(),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  listMessages
);
router.post(
  "/conversations/:id/messages",
  sendLimiter,
  idParams("id"),
  body("text").optional().isString().trim().isLength({ max: 2000 }),
  body("attachment").optional().isMongoId(),
  validate,
  sendMessage
);
router.put("/conversations/:id/read", idParams("id"), validate, markRead);
router.post(
  "/messages/:id/react",
  idParams("id"),
  body("emoji").isString().isLength({ min: 1, max: 16 }),
  validate,
  reactToMessage
);
router.delete("/messages/:id", idParams("id"), validate, deleteMessage);
router.get("/unread-count", unreadCount);

export default router;

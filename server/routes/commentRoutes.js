import express from "express";
import { body } from "express-validator";
import {
  getComments,
  addComment,
  deleteComment,
  toggleCommentLike,
} from "../controllers/commentController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.get("/projects/:id/comments", optionalAuth, getComments);
router.post(
  "/projects/:id/comments",
  protect,
  [
    body("content").trim().notEmpty().withMessage("Comment cannot be empty")
      .isLength({ max: 1000 }).withMessage("Comment is too long (max 1000)"),
  ],
  validate,
  addComment
);
router.delete("/comments/:id", protect, deleteComment);
router.post("/comments/:id/like", protect, toggleCommentLike);

export default router;
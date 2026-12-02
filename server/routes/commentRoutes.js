import express from "express";
import { body, param, query } from "express-validator";
import {
  getComments,
  addComment,
  deleteComment,
  toggleCommentLike,
} from "../controllers/commentController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.get(
  "/projects/:id/comments",
  idParams("id"),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  validate,
  optionalAuth,
  getComments
);
router.post(
  "/projects/:id/comments",
  protect,
  [
    param("id").isMongoId().withMessage("Invalid project"),
    body("content").trim().notEmpty().withMessage("Comment cannot be empty")
      .isLength({ max: 1000 }).withMessage("Comment is too long (max 1000)"),
    body("parentComment").optional({ values: "falsy" }).isMongoId().withMessage("Invalid parent comment"),
  ],
  validate,
  addComment
);
router.delete("/comments/:id", protect, idParams("id"), validate, deleteComment);
router.post("/comments/:id/like", protect, idParams("id"), validate, toggleCommentLike);

export default router;
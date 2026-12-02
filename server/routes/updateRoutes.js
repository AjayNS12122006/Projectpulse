import express from "express";
import { body, query } from "express-validator";
import {
  createUpdate,
  listUpdates,
  deleteUpdate,
  toggleUpdateLike,
} from "../controllers/updateController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.get(
  "/projects/:id/updates",
  idParams("id"),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  optionalAuth,
  listUpdates
);
router.post(
  "/projects/:id/updates",
  protect,
  idParams("id"),
  [
    body("title").trim().notEmpty().withMessage("Update title is required")
      .isLength({ max: 100 }).withMessage("Title is too long (max 100)"),
    body("description").trim().notEmpty().withMessage("Description is required")
      .isLength({ max: 2000 }).withMessage("Description is too long (max 2000)"),
    body("progress").optional().isInt({ min: 0, max: 100 }).withMessage("Progress must be 0-100"),
    body("images").optional().custom((value) =>
      (typeof value === "string" && value.length <= 6000) ||
      (Array.isArray(value) && value.length <= 10 && value.every((item) => typeof item === "string" && item.length <= 500 && (!item || /^(https?:\/\/)/i.test(item))))
    ).withMessage("Images must contain at most 10 URLs"),
    body("technologies").optional().custom((value) =>
      (typeof value === "string" && value.length <= 2000) ||
      (Array.isArray(value) && value.length <= 30 && value.every((item) => typeof item === "string" && item.length <= 50))
    ).withMessage("Technologies must contain at most 30 items of 50 characters"),
  ],
  validate,
  createUpdate
);
router.delete("/updates/:id", protect, idParams("id"), validate, deleteUpdate);
router.post("/updates/:id/like", protect, idParams("id"), validate, toggleUpdateLike);

export default router;
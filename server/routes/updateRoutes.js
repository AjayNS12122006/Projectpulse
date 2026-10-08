import express from "express";
import { body } from "express-validator";
import {
  createUpdate,
  listUpdates,
  deleteUpdate,
  toggleUpdateLike,
} from "../controllers/updateController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.get("/projects/:id/updates", optionalAuth, listUpdates);
router.post(
  "/projects/:id/updates",
  protect,
  [
    body("title").trim().notEmpty().withMessage("Update title is required")
      .isLength({ max: 100 }).withMessage("Title is too long (max 100)"),
    body("description").trim().notEmpty().withMessage("Description is required")
      .isLength({ max: 2000 }).withMessage("Description is too long (max 2000)"),
    body("progress").optional().isInt({ min: 0, max: 100 }).withMessage("Progress must be 0-100"),
  ],
  validate,
  createUpdate
);
router.delete("/updates/:id", protect, deleteUpdate);
router.post("/updates/:id/like", protect, toggleUpdateLike);

export default router;
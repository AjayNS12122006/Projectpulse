import express from "express";
import { body } from "express-validator";
import {
  listSuggestions,
  createSuggestion,
  toggleVote,
  updateSuggestion,
  deleteSuggestion,
} from "../controllers/suggestionController.js";
import { SUGGESTION_STATUSES } from "../models/Suggestion.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.get("/projects/:id/suggestions", optionalAuth, listSuggestions);
router.post(
  "/projects/:id/suggestions",
  protect,
  [
    body("title").trim().notEmpty().withMessage("Suggestion title is required")
      .isLength({ max: 120 }).withMessage("Title is too long (max 120)"),
    body("description").optional().isLength({ max: 1000 }).withMessage("Description is too long (max 1000)"),
  ],
  validate,
  createSuggestion
);
router.post("/suggestions/:id/vote", protect, toggleVote);
router.put(
  "/suggestions/:id",
  protect,
  [body("status").isIn(SUGGESTION_STATUSES).withMessage("Invalid status")],
  validate,
  updateSuggestion
);
router.delete("/suggestions/:id", protect, deleteSuggestion);

export default router;
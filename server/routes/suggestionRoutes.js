import express from "express";
import { body, query } from "express-validator";
import {
  listSuggestions,
  createSuggestion,
  toggleVote,
  updateSuggestion,
  deleteSuggestion,
} from "../controllers/suggestionController.js";
import { SUGGESTION_STATUSES } from "../models/Suggestion.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.get(
  "/projects/:id/suggestions",
  idParams("id"),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  optionalAuth,
  listSuggestions
);
router.post(
  "/projects/:id/suggestions",
  protect,
  idParams("id"),
  [
    body("title").trim().notEmpty().withMessage("Suggestion title is required")
      .isLength({ max: 120 }).withMessage("Title is too long (max 120)"),
    body("description").optional().isLength({ max: 1000 }).withMessage("Description is too long (max 1000)"),
  ],
  validate,
  createSuggestion
);
router.post("/suggestions/:id/vote", protect, idParams("id"), validate, toggleVote);
router.put(
  "/suggestions/:id",
  protect,
  idParams("id"),
  [body("status").isIn(SUGGESTION_STATUSES).withMessage("Invalid status")],
  validate,
  updateSuggestion
);
router.delete("/suggestions/:id", protect, idParams("id"), validate, deleteSuggestion);

export default router;
import express from "express";
import { body } from "express-validator";
import {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
  toggleLike,
  toggleFollowProject,
} from "../controllers/projectController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { CATEGORIES, STATUSES } from "../utils/constants.js";

const router = express.Router();

const createRules = [
  body("name").trim().notEmpty().withMessage("Project name is required")
    .isLength({ max: 100 }).withMessage("Project name is too long (max 100)"),
  body("description").trim().notEmpty().withMessage("Short description is required")
    .isLength({ max: 300 }).withMessage("Short description is too long (max 300)"),
  body("category").optional().isIn(CATEGORIES).withMessage("Invalid category"),
  body("status").optional().isIn(STATUSES).withMessage("Invalid status"),
  body("githubUrl").optional({ values: "falsy" }).isURL().withMessage("GitHub URL is not valid"),
  body("demoUrl").optional({ values: "falsy" }).isURL().withMessage("Demo URL is not valid"),
  body("teamSize").optional().isInt({ min: 1, max: 50 }).withMessage("Team size must be 1-50"),
];

// Same rules for update, but name and description are optional
const updateRules = [
  body("name").optional().trim().notEmpty().withMessage("Project name cannot be empty")
    .isLength({ max: 100 }).withMessage("Project name is too long (max 100)"),
  body("description").optional().trim().notEmpty().withMessage("Short description cannot be empty")
    .isLength({ max: 300 }).withMessage("Short description is too long (max 300)"),
  ...createRules.slice(2),
];

router.get("/", optionalAuth, listProjects);
router.get("/:id", optionalAuth, getProject);
router.post("/", protect, createRules, validate, createProject);
router.put("/:id", protect, updateRules, validate, updateProject);
router.delete("/:id", protect, deleteProject);
router.post("/:id/like", protect, toggleLike);
router.post("/:id/follow", protect, toggleFollowProject);
export default router;
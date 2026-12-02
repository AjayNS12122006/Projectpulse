import express from "express";
import rateLimit from "express-rate-limit";
import { body, query } from "express-validator";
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
import validate, { idParams } from "../middleware/validate.js";
import { CATEGORIES, STATUSES } from "../utils/constants.js";

const router = express.Router();
const projectCreateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => String(req.user._id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many projects created. Please try again later." },
});

const createRules = [
  body("name").trim().notEmpty().withMessage("Project name is required")
    .isLength({ max: 100 }).withMessage("Project name is too long (max 100)"),
  body("description").trim().notEmpty().withMessage("Short description is required")
    .isLength({ max: 300 }).withMessage("Short description is too long (max 300)"),
  body("details").optional().isString().isLength({ max: 5000 }).withMessage("Details are too long (max 5000)"),
  body("image").optional({ values: "falsy" }).isURL().withMessage("Image URL is not valid"),
  body("category").optional().isIn(CATEGORIES).withMessage("Invalid category"),
  body("status").optional().isIn(STATUSES).withMessage("Invalid status"),
  body("githubUrl").optional({ values: "falsy" }).isURL().withMessage("GitHub URL is not valid"),
  body("demoUrl").optional({ values: "falsy" }).isURL().withMessage("Demo URL is not valid"),
  body("teamSize").optional().isInt({ min: 1, max: 50 }).withMessage("Team size must be 1-50"),
  body("technologies").optional().custom((value) =>
    (typeof value === "string" && value.length <= 2000) ||
    (Array.isArray(value) && value.length <= 30 && value.every((item) => typeof item === "string" && item.length <= 50))
  ).withMessage("Technologies must contain at most 30 items of 50 characters"),
  body("requiredSkills").optional().custom((value) =>
    (typeof value === "string" && value.length <= 2000) ||
    (Array.isArray(value) && value.length <= 30 && value.every((item) => typeof item === "string" && item.length <= 50))
  ).withMessage("Required skills must contain at most 30 items of 50 characters"),
  body("runGuide").optional().isObject().withMessage("Run guide must be an object"),
  body("runGuide.prerequisites").optional().custom((value) =>
    (typeof value === "string" && value.length <= 1000) ||
    (Array.isArray(value) && value.length <= 10 && value.every((item) => typeof item === "string" && item.length <= 100))
  ).withMessage("Run guide prerequisites must have at most 10 items"),
  body("runGuide.cloneCommand").optional({ values: "falsy" }).isLength({ max: 300 }).withMessage("Clone command is too long"),
  body("runGuide.installCommand").optional({ values: "falsy" }).isLength({ max: 300 }).withMessage("Install command is too long"),
  body("runGuide.envExample").optional({ values: "falsy" }).isLength({ max: 2000 }).withMessage("Environment example is too long"),
  body("runGuide.runCommand").optional({ values: "falsy" }).isLength({ max: 300 }).withMessage("Run command is too long"),
  body("runGuide.openUrl").optional({ values: "falsy" }).isLength({ max: 300 }).withMessage("Open URL is too long"),
  body("runGuide.notes").optional({ values: "falsy" }).isLength({ max: 1000 }).withMessage("Run guide notes are too long"),
  body("runGuide.dockerCommand").optional({ values: "falsy" }).isLength({ max: 300 }).withMessage("Docker command is too long"),
];

// Same rules for update, but name and description are optional
const updateRules = [
  body("name").optional().trim().notEmpty().withMessage("Project name cannot be empty")
    .isLength({ max: 100 }).withMessage("Project name is too long (max 100)"),
  body("description").optional().trim().notEmpty().withMessage("Short description cannot be empty")
    .isLength({ max: 300 }).withMessage("Short description is too long (max 300)"),
  ...createRules.slice(2),
];

router.get(
  "/",
  [
    query("sort").optional().isIn(["latest", "trending"]),
    query("category").optional().isIn(CATEGORIES),
    query("status").optional().isIn(STATUSES),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 30 }),
    query("q").optional().isString().isLength({ max: 100 }),
    query("owner").optional().isMongoId(),
    query("member").optional().isMongoId(),
    query("lookingForMembers").optional().isBoolean(),
  ],
  validate,
  optionalAuth,
  listProjects
);
router.get("/:id", idParams("id"), validate, optionalAuth, getProject);
router.post("/", protect, projectCreateLimiter, createRules, validate, createProject);
router.put("/:id", protect, idParams("id"), updateRules, validate, updateProject);
router.delete("/:id", protect, idParams("id"), validate, deleteProject);
router.post("/:id/like", protect, idParams("id"), validate, toggleLike);
router.post("/:id/follow", protect, idParams("id"), validate, toggleFollowProject);
export default router;
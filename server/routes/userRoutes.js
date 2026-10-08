import express from "express";
import { body } from "express-validator";
import {
  listUsers,
  getUser,
  updateUser,
  followUser,
  unfollowUser,
} from "../controllers/userController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

const updateRules = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("bio").optional().isLength({ max: 300 }).withMessage("Bio is too long (max 300)"),
  body("github").optional({ values: "falsy" }).isURL().withMessage("GitHub URL is not valid"),
  body("linkedin").optional({ values: "falsy" }).isURL().withMessage("LinkedIn URL is not valid"),
  body("portfolio").optional({ values: "falsy" }).isURL().withMessage("Portfolio URL is not valid"),
  body("profileImage").optional({ values: "falsy" }).isURL().withMessage("Image URL is not valid"),
  body("experience").optional({ values: "falsy" }).isIn(["Beginner", "Intermediate", "Advanced"]).withMessage("Invalid experience level"),
];

router.get("/", optionalAuth, listUsers);
router.get("/:identifier", optionalAuth, getUser);
router.put("/:id", protect, updateRules, validate, updateUser);
router.post("/:id/follow", protect, followUser);
router.delete("/:id/follow", protect, unfollowUser);

export default router;
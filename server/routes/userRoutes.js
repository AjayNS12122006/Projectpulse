import express from "express";
import { body, query, param } from "express-validator";
import {
  listUsers,
  getUser,
  updateUser,
  followUser,
  unfollowUser,
} from "../controllers/userController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

const updateRules = [
  body("name").optional().trim().notEmpty().isLength({ max: 100 }).withMessage("Name must be 1-100 characters"),
  body("bio").optional().isLength({ max: 300 }).withMessage("Bio is too long (max 300)"),
  body("college").optional().isString().isLength({ max: 120 }).withMessage("College is too long"),
  body("location").optional().isString().isLength({ max: 120 }).withMessage("Location is too long"),
  body("skills").optional().custom((value) =>
    (typeof value === "string" && value.length <= 2000) ||
    (Array.isArray(value) && value.length <= 30 && value.every((item) => typeof item === "string" && item.length <= 50))
  ).withMessage("Skills must contain at most 30 items of 50 characters"),
  body("github").optional({ values: "falsy" }).isURL().withMessage("GitHub URL is not valid"),
  body("linkedin").optional({ values: "falsy" }).isURL().withMessage("LinkedIn URL is not valid"),
  body("portfolio").optional({ values: "falsy" }).isURL().withMessage("Portfolio URL is not valid"),
  body("profileImage").optional({ values: "falsy" }).isURL().withMessage("Image URL is not valid"),
  body("experience").optional({ values: "falsy" }).isIn(["Beginner", "Intermediate", "Advanced"]).withMessage("Invalid experience level"),
];

router.get(
  "/",
  [
    query("q").optional().isString().isLength({ max: 100 }),
    query("skill").optional().isString().isLength({ max: 50 }),
    query("college").optional().isString().isLength({ max: 120 }),
    query("experience").optional().isIn(["Beginner", "Intermediate", "Advanced"]),
    query("excludeMe").optional().isBoolean(),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 30 }),
  ],
  validate,
  optionalAuth,
  listUsers
);
router.get(
  "/:identifier",
  param("identifier").isString().isLength({ min: 1, max: 50 }),
  validate,
  optionalAuth,
  getUser
);
router.put("/:id", protect, idParams("id"), updateRules, validate, updateUser);
router.post("/:id/follow", protect, idParams("id"), validate, followUser);
router.delete("/:id/follow", protect, idParams("id"), validate, unfollowUser);

export default router;
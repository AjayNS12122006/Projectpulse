import express from "express";
import { body } from "express-validator";
import { register, login, getMe, changePassword, forgotPassword, resetPassword } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("username")
      .trim()
      .matches(/^[a-zA-Z0-9_]{3,20}$/)
      .withMessage("Username must be 3-20 characters: letters, numbers, underscore"),
    body("email").isEmail().withMessage("Enter a valid email"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  validate,
  register
);

router.post(
  "/login",
  [
    body("identifier").trim().notEmpty().withMessage("Email or username is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

router.get("/me", protect, getMe);
router.post(
  "/forgot-password",
  [
    body("email").isEmail().withMessage("Enter a valid email"),
  ],
  validate,
  forgotPassword
);
router.post(
  "/reset-password/:token",
  [
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  validate,
  resetPassword
);
router.put(
  "/password",
  protect,
  [
    body("currentPassword").notEmpty().withMessage("Enter your current password"),
    body("newPassword")
      .isLength({ min: 6 })
      .withMessage("New password must be at least 6 characters"),
  ],
  validate,
  changePassword
);

export default router;
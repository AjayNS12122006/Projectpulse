import express from "express";
import { body, param } from "express-validator";
import { register, login, getMe, changePassword, forgotPassword, resetPassword } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().isLength({ max: 100 }).withMessage("Name must be 1-100 characters"),
    body("username")
      .trim()
      .matches(/^[a-zA-Z0-9_]{3,20}$/)
      .withMessage("Username must be 3-20 characters: letters, numbers, underscore"),
    body("email").isEmail().isLength({ max: 254 }).withMessage("Enter a valid email"),
    body("password")
      .isLength({ min: 6 })
      .isLength({ max: 128 })
      .withMessage("Password must be 6-128 characters"),
  ],
  validate,
  register
);

router.post(
  "/login",
  [
    body("identifier").trim().notEmpty().withMessage("Email or username is required"),
    body("password").isString().isLength({ min: 1, max: 128 }).withMessage("Password is required and must be at most 128 characters"),
  ],
  validate,
  login
);

router.get("/me", protect, getMe);
router.post(
  "/forgot-password",
  [
    body("email").isEmail().isLength({ max: 254 }).withMessage("Enter a valid email"),
  ],
  validate,
  forgotPassword
);
router.post(
  "/reset-password/:token",
  [
    param("token").isHexadecimal().isLength({ min: 64, max: 64 }).withMessage("Invalid reset link"),
    body("password")
      .isLength({ min: 6 })
      .isLength({ max: 128 })
      .withMessage("Password must be 6-128 characters"),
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
      .isLength({ max: 128 })
      .withMessage("New password must be 6-128 characters"),
  ],
  validate,
  changePassword
);

export default router;
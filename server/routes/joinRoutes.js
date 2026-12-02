import express from "express";
import { body, query } from "express-validator";
import {
  createJoinRequest,
  getRequests,
  myRequest,
  updateRequest,
} from "../controllers/joinController.js";
import { AVAILABILITY } from "../models/JoinRequest.js";
import { protect } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.post(
  "/projects/:id/join",
  protect,
  idParams("id"),
  [
    body("message").trim().notEmpty().withMessage("Tell the owner why you want to join")
      .isLength({ max: 500 }).withMessage("Message is too long (max 500)"),
    body("availability").optional().isIn(AVAILABILITY).withMessage("Invalid availability"),
    body("skills").optional().custom((value) =>
      (typeof value === "string" && value.length <= 2000) ||
      (Array.isArray(value) && value.length <= 30 && value.every((item) => typeof item === "string" && item.length <= 50))
    ).withMessage("Skills must contain at most 30 items of 50 characters"),
  ],
  validate,
  createJoinRequest
);
router.get(
  "/projects/:id/requests",
  protect,
  idParams("id"),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  getRequests
);
router.get("/projects/:id/my-request", protect, idParams("id"), validate, myRequest);
router.put(
  "/requests/:id",
  protect,
  idParams("id"),
  [body("status").isIn(["accepted", "rejected"]).withMessage("Status must be accepted or rejected")],
  validate,
  updateRequest
);

export default router;
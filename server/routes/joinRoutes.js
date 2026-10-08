import express from "express";
import { body } from "express-validator";
import {
  createJoinRequest,
  getRequests,
  myRequest,
  updateRequest,
} from "../controllers/joinController.js";
import { AVAILABILITY } from "../models/JoinRequest.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.post(
  "/projects/:id/join",
  protect,
  [
    body("message").trim().notEmpty().withMessage("Tell the owner why you want to join")
      .isLength({ max: 500 }).withMessage("Message is too long (max 500)"),
    body("availability").optional().isIn(AVAILABILITY).withMessage("Invalid availability"),
  ],
  validate,
  createJoinRequest
);
router.get("/projects/:id/requests", protect, getRequests);
router.get("/projects/:id/my-request", protect, myRequest);
router.put(
  "/requests/:id",
  protect,
  [body("status").isIn(["accepted", "rejected"]).withMessage("Status must be accepted or rejected")],
  validate,
  updateRequest
);

export default router;
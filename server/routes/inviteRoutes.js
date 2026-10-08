import express from "express";
import { body } from "express-validator";
import { sendInvite, listInvites, respondInvite } from "../controllers/inviteController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.post("/projects/:id/invite", protect, sendInvite);
router.get("/invites", protect, listInvites);
router.put(
  "/invites/:id",
  protect,
  [body("status").isIn(["accepted", "declined"]).withMessage("Status must be accepted or declined")],
  validate,
  respondInvite
);

export default router;
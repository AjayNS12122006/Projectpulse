import express from "express";
import { body, query } from "express-validator";
import { sendInvite, listInvites, respondInvite } from "../controllers/inviteController.js";
import { protect } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.post(
  "/projects/:id/invite",
  protect,
  idParams("id"),
  body("userId").isMongoId().withMessage("Invalid user"),
  validate,
  sendInvite
);
router.get(
  "/invites",
  protect,
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  listInvites
);
router.put(
  "/invites/:id",
  protect,
  idParams("id"),
  [body("status").isIn(["accepted", "declined"]).withMessage("Status must be accepted or declined")],
  validate,
  respondInvite
);

export default router;
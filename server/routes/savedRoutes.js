import express from "express";
import { query } from "express-validator";
import { toggleSave, listSaved } from "../controllers/savedController.js";
import { protect } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.post("/projects/:id/save", protect, idParams("id"), validate, toggleSave);
router.get(
  "/saved",
  protect,
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  validate,
  listSaved
);

export default router;
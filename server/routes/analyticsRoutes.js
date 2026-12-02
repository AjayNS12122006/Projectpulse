import express from "express";
import { getAnalytics } from "../controllers/analyticsController.js";
import { protect } from "../middleware/auth.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.get("/projects/:id/analytics", protect, idParams("id"), validate, getAnalytics);

export default router;
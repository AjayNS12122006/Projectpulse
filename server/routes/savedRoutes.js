import express from "express";
import { toggleSave, listSaved } from "../controllers/savedController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/projects/:id/save", protect, toggleSave);
router.get("/saved", protect, listSaved);

export default router;
import express from "express";
import { getGithubInfo } from "../controllers/githubController.js";
import validate, { idParams } from "../middleware/validate.js";

const router = express.Router();

router.get("/projects/:id/github", idParams("id"), validate, getGithubInfo);

export default router;
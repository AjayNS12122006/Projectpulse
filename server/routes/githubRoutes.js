import express from "express";
import { getGithubInfo } from "../controllers/githubController.js";

const router = express.Router();

router.get("/projects/:id/github", getGithubInfo);

export default router;
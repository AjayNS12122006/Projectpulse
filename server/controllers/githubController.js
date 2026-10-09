import mongoose from "mongoose";
import Project from "../models/Project.js";
import { parseRepo, fetchRepo } from "../services/githubService.js";

export const getGithubInfo = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id).select("githubUrl");
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.githubUrl) {
      return res.status(404).json({ message: "No GitHub repository linked" });
    }
    const parsed = parseRepo(project.githubUrl);
    if (!parsed) {
      return res.status(400).json({ message: "The linked URL is not a GitHub repository" });
    }

    const repo = await fetchRepo(parsed.owner, parsed.repo);
    res.json({ repo });
  } catch (error) {
    next(error);
  }
};
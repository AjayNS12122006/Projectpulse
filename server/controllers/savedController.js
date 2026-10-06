import mongoose from "mongoose";
import SavedProject from "../models/SavedProject.js";
import Project from "../models/Project.js";
import { format } from "./projectController.js";

const OWNER_FIELDS = "name username profileImage college";

export const toggleSave = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const existing = await SavedProject.findOne({ user: req.user._id, project: id });
    if (existing) {
      await existing.deleteOne();
      return res.json({ isSaved: false });
    }

    await SavedProject.create({ user: req.user._id, project: id });
    res.json({ isSaved: true });
  } catch (error) {
    next(error);
  }
};

export const listSaved = async (req, res, next) => {
  try {
    const saved = await SavedProject.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate({ path: "project", populate: { path: "owner", select: OWNER_FIELDS } });

    // Skip projects that were deleted after being saved
    const projects = saved
      .filter((s) => s.project)
      .map((s) => ({ ...format(s.project, req.user._id), isSaved: true }));

    res.json({ projects });
  } catch (error) {
    next(error);
  }
};
import mongoose from "mongoose";
import ProjectUpdate from "../models/ProjectUpdate.js";
import Project from "../models/Project.js";
import { notify } from "../utils/notify.js";

const toArray = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean);
  return [];
};

const format = (update, userId) => {
  const obj = update.toObject();
  obj.isLiked = userId ? update.likes.some((id) => id.equals(userId)) : false;
  obj.likesCount = update.likes.length;
  delete obj.likes;
  return obj;
};

export const createUpdate = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can post updates" });
    }

    const update = await ProjectUpdate.create({
      project: id,
      title: req.body.title,
      description: req.body.description,
      images: toArray(req.body.images).slice(0, 10),
      technologies: toArray(req.body.technologies).slice(0, 30),
      progress: Number(req.body.progress) || 0,
    });

    // Tell everyone following the project
    await Promise.all(
      project.followers.map((follower) =>
        notify({
          recipient: follower,
          sender: req.user._id,
          type: "project_update",
          project: project._id,
          message: `posted an update on "${project.name}": ${update.title}`,
        })
      )
    );

    res.status(201).json({ update: format(update, req.user._id) });
  } catch (error) {
    next(error);
  }
};

export const listUpdates = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 30, 50);
    const filter = { project: id };
    const [updates, total] = await Promise.all([
      ProjectUpdate.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      ProjectUpdate.countDocuments(filter),
    ]);
    res.json({
      updates: updates.map((u) => format(u, req.user?._id)),
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUpdate = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Update not found" });
    }
    const update = await ProjectUpdate.findById(id);
    if (!update) return res.status(404).json({ message: "Update not found" });

    const project = await Project.findById(update.project);
    if (!project || !project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can delete updates" });
    }

    await update.deleteOne();
    res.json({ message: "Update deleted" });
  } catch (error) {
    next(error);
  }
};

export const toggleUpdateLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Update not found" });
    }
    const update = await ProjectUpdate.findById(id);
    if (!update) return res.status(404).json({ message: "Update not found" });

    const liked = update.likes.some((u) => u.equals(req.user._id));
    const updated = await ProjectUpdate.findByIdAndUpdate(
      id,
      liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
      { new: true }
    );

    res.json({ isLiked: !liked, likesCount: updated.likes.length });
  } catch (error) {
    next(error);
  }
};
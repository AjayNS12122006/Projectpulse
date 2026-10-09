import mongoose from "mongoose";
import Suggestion, { SUGGESTION_STATUSES } from "../models/Suggestion.js";
import Project from "../models/Project.js";
import { notify } from "../utils/notify.js";

const USER_FIELDS = "name username profileImage";

const format = (s, userId) => {
  const obj = s.toObject();
  obj.isVoted = userId ? s.votes.some((id) => id.equals(userId)) : false;
  obj.votesCount = s.votes.length;
  delete obj.votes;
  return obj;
};

export const listSuggestions = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const suggestions = await Suggestion.find({ project: id }).populate("user", USER_FIELDS);

    const list = suggestions
      .map((s) => format(s, req.user?._id))
      .sort((a, b) => b.votesCount - a.votesCount || new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ suggestions: list });
  } catch (error) {
    next(error);
  }
};

export const createSuggestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const suggestion = await Suggestion.create({
      project: id,
      user: req.user._id,
      title: req.body.title,
      description: req.body.description || "",
    });
    await suggestion.populate("user", USER_FIELDS);

    await notify({
      recipient: project.owner,
      sender: req.user._id,
      type: "suggestion",
      project: project._id,
      message: `suggested a feature on "${project.name}": ${suggestion.title}`,
    });

    res.status(201).json({ suggestion: format(suggestion, req.user._id) });
  } catch (error) {
    next(error);
  }
};

export const toggleVote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Suggestion not found" });
    }
    const suggestion = await Suggestion.findById(id);
    if (!suggestion) return res.status(404).json({ message: "Suggestion not found" });

    const voted = suggestion.votes.some((u) => u.equals(req.user._id));
    const updated = await Suggestion.findByIdAndUpdate(
      id,
      voted ? { $pull: { votes: req.user._id } } : { $addToSet: { votes: req.user._id } },
      { new: true }
    );

    if (!voted) {
      const project = await Project.findById(suggestion.project);
      if (project) {
        // Skip if this person already voted on this suggestion before
        const { default: Notification } = await import("../models/Notification.js");
        const already = await Notification.exists({
          recipient: project.owner,
          sender: req.user._id,
          type: "suggestion_vote",
          project: project._id,
          message: `voted for "${suggestion.title}" on "${project.name}"`,
        });
        if (!already) {
          await notify({
            recipient: project.owner,
            sender: req.user._id,
            type: "suggestion_vote",
            project: project._id,
            message: `voted for "${suggestion.title}" on "${project.name}"`,
          });
        }
      }
    }

    res.json({ isVoted: !voted, votesCount: updated.votes.length });
  } catch (error) {
    next(error);
  }
};

// Owner only: change status
export const updateSuggestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Suggestion not found" });
    }
    const suggestion = await Suggestion.findById(id);
    if (!suggestion) return res.status(404).json({ message: "Suggestion not found" });

    const project = await Project.findById(suggestion.project);
    if (!project || !project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can change the status" });
    }

    const changed = suggestion.status !== req.body.status;
    suggestion.status = req.body.status;
    await suggestion.save();

    if (changed) {
      await notify({
        recipient: suggestion.user,
        sender: req.user._id,
        type: "suggestion_status",
        project: project._id,
        message: `marked your suggestion "${suggestion.title}" as ${suggestion.status}`,
      });
    }

    res.json({ status: suggestion.status });
  } catch (error) {
    next(error);
  }
};

export const deleteSuggestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Suggestion not found" });
    }
    const suggestion = await Suggestion.findById(id);
    if (!suggestion) return res.status(404).json({ message: "Suggestion not found" });

    const project = await Project.findById(suggestion.project);
    const isAuthor = suggestion.user.equals(req.user._id);
    const isOwner = project && project.owner.equals(req.user._id);
    if (!isAuthor && !isOwner) {
      return res.status(403).json({ message: "You cannot delete this suggestion" });
    }

    await suggestion.deleteOne();
    res.json({ message: "Suggestion deleted" });
  } catch (error) {
    next(error);
  }
};
import mongoose from "mongoose";
import Project from "../models/Project.js";
import ProjectView from "../models/ProjectView.js";
import JoinRequest from "../models/JoinRequest.js";

const DAYS = 14;

export const getAnalytics = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can view analytics" });
    }

    // Last 14 days, oldest first, with zeros for days without views
    const dates = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }
    const rows = await ProjectView.find({ project: id, date: { $in: dates } });
    const byDate = Object.fromEntries(rows.map((r) => [r.date, r.count]));
    const viewsByDay = dates.map((date) => ({ date, count: byDate[date] || 0 }));

    const [joinRequests, pendingRequests] = await Promise.all([
      JoinRequest.countDocuments({ project: id }),
      JoinRequest.countDocuments({ project: id, status: "pending" }),
    ]);

    res.json({
      project: { _id: project._id, name: project.name },
      totals: {
        views: project.views,
        likes: project.likes.length,
        comments: project.commentsCount,
        followers: project.followers.length,
        joinRequests,
        pendingRequests,
        contributors: project.teamMembers.filter((m) => !m.equals(project.owner)).length,
      },
      viewsByDay,
    });
  } catch (error) {
    next(error);
  }
};
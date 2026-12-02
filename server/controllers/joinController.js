import mongoose from "mongoose";
import JoinRequest from "../models/JoinRequest.js";
import Project from "../models/Project.js";
import { notify } from "../utils/notify.js";

const USER_FIELDS = "name username profileImage college skills";

const toArray = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean).slice(0, 30);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean).slice(0, 30);
  return [];
};

export const createJoinRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.owner.equals(req.user._id)) {
      return res.status(400).json({ message: "You own this project" });
    }
    if (project.teamMembers.some((u) => u.equals(req.user._id))) {
      return res.status(400).json({ message: "You are already a member" });
    }
    if (!project.lookingForMembers) {
      return res.status(400).json({ message: "This project is not looking for members" });
    }

    const data = {
      message: req.body.message,
      skills: toArray(req.body.skills),
      availability: req.body.availability || "Part-time",
    };

    let request = await JoinRequest.findOne({ project: id, user: req.user._id });
    if (request) {
      if (request.status === "pending") {
        return res.status(400).json({ message: "You already sent a request" });
      }
      if (request.status === "accepted") {
        return res.status(400).json({ message: "You are already a member" });
      }
      // Rejected earlier: allow sending a new request
      request.set({ ...data, status: "pending" });
      await request.save();
    } else {
      request = await JoinRequest.create({ ...data, project: id, user: req.user._id });
    }
        await notify({
      recipient: project.owner,
      sender: req.user._id,
      type: "join_request",
      project: project._id,
      message: `requested to join your project "${project.name}"`,
    });

    res.status(201).json({ request: { _id: request._id, status: request.status } });
  } catch (error) {
    next(error);
  }
};

// Owner only: pending requests for a project
export const getRequests = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can view requests" });
    }

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 30, 50);
    const filter = { project: id, status: "pending" };
    const [requests, total] = await Promise.all([
      JoinRequest.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("user", USER_FIELDS),
      JoinRequest.countDocuments(filter),
    ]);

    res.json({ requests, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

// The logged-in user's own request status for a project
export const myRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const request = await JoinRequest.findOne({ project: id, user: req.user._id });
    res.json({ status: request ? request.status : null });
  } catch (error) {
    next(error);
  }
};

// Owner only: accept or reject
export const updateRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Request not found" });
    }
    const request = await JoinRequest.findById(id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    const project = await Project.findById(request.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can respond to requests" });
    }
    if (request.status !== "pending") {
      return res.status(400).json({ message: "This request was already handled" });
    }

    request.status = req.body.status;
    await request.save();

    if (request.status === "accepted") {
      // $addToSet prevents duplicate members
      await Project.findByIdAndUpdate(project._id, { $addToSet: { teamMembers: request.user } });
    }
        await notify({
      recipient: request.user,
      sender: req.user._id,
      type: request.status === "accepted" ? "join_accepted" : "join_rejected",
      project: project._id,
      message:
        request.status === "accepted"
          ? `accepted your request to join "${project.name}"`
          : `declined your request to join "${project.name}"`,
    });

    await request.populate("user", USER_FIELDS);
    res.json({
      request,
      member: request.status === "accepted" ? request.user : null,
    });
  } catch (error) {
    next(error);
  }
};
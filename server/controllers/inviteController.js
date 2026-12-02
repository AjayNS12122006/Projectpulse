import mongoose from "mongoose";
import Invite from "../models/Invite.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { notify } from "../utils/notify.js";

export const sendInvite = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: "Invalid user" });
    }

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can invite people" });
    }
    if (String(userId) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot invite yourself" });
    }

    const invitee = await User.findById(userId);
    if (!invitee) return res.status(404).json({ message: "User not found" });

    if (project.teamMembers.some((u) => u.equals(userId))) {
      return res.status(400).json({ message: "This person is already on the team" });
    }

    let invite = await Invite.findOne({ project: id, invitee: userId });
    if (invite) {
      if (invite.status === "pending") {
        return res.status(400).json({ message: "Invite already sent" });
      }
      invite.status = "pending";
      invite.inviter = req.user._id;
      await invite.save();
    } else {
      invite = await Invite.create({ project: id, inviter: req.user._id, invitee: userId });
    }

    await notify({
      recipient: userId,
      sender: req.user._id,
      type: "invite",
      project: project._id,
      message: `invited you to join "${project.name}"`,
    });

    res.status(201).json({ message: "Invite sent" });
  } catch (error) {
    next(error);
  }
};

export const listInvites = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 30, 50);
    const filter = { invitee: req.user._id, status: "pending" };
    const [invites, total] = await Promise.all([
      Invite.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("project", "name description")
        .populate("inviter", "name username profileImage"),
      Invite.countDocuments(filter),
    ]);

    res.json({
      invites: invites.filter((i) => i.project),
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

export const respondInvite = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Invite not found" });
    }

    const invite = await Invite.findById(id);
    if (!invite) return res.status(404).json({ message: "Invite not found" });
    if (!invite.invitee.equals(req.user._id)) {
      return res.status(403).json({ message: "This invite is not for you" });
    }
    if (invite.status !== "pending") {
      return res.status(400).json({ message: "This invite was already answered" });
    }

    const project = await Project.findById(invite.project);
    if (!project) return res.status(404).json({ message: "Project no longer exists" });

    invite.status = req.body.status;
    await invite.save();

    if (invite.status === "accepted") {
      await Project.findByIdAndUpdate(project._id, { $addToSet: { teamMembers: req.user._id } });
    }

    await notify({
      recipient: invite.inviter,
      sender: req.user._id,
      type: invite.status === "accepted" ? "invite_accepted" : "invite_declined",
      project: project._id,
      message:
        invite.status === "accepted"
          ? `accepted your invite to "${project.name}"`
          : `declined your invite to "${project.name}"`,
    });

    res.json({ status: invite.status, projectId: project._id });
  } catch (error) {
    next(error);
  }
};
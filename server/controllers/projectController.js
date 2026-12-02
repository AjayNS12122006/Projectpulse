import SavedProject from "../models/SavedProject.js";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import { notify } from "../utils/notify.js";
import ProjectView from "../models/ProjectView.js";
import Comment from "../models/Comment.js";
import ProjectUpdate from "../models/ProjectUpdate.js";
import Suggestion from "../models/Suggestion.js";
import JoinRequest from "../models/JoinRequest.js";
import Invite from "../models/Invite.js";
import Notification from "../models/Notification.js";

const OWNER_FIELDS = "name username profileImage college";

// Accepts an array or a comma-separated string, returns a clean array
const toArray = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean).slice(0, 30);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean).slice(0, 30);
  return [];
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Shapes a project for the client and adds per-user flags
export const format = (project, userId) => {
  const obj = project.toObject();
  obj.isLiked = userId ? project.likes.some((id) => id.equals(userId)) : false;
  obj.isFollowing = userId ? project.followers.some((id) => id.equals(userId)) : false;
  obj.followersCount = project.followers.length;
  delete obj.likes;
  delete obj.followers;
  return obj;
};

const pickFields = (body) => {
  const fields = {};
  const plain = [
    "name", "description", "details", "image", "category",
    "githubUrl", "demoUrl", "status", "lookingForMembers", "teamSize",
  ];
  plain.forEach((key) => {
    if (body[key] !== undefined) fields[key] = body[key];
  });
  if (body.technologies !== undefined) fields.technologies = toArray(body.technologies);
  if (body.requiredSkills !== undefined) fields.requiredSkills = toArray(body.requiredSkills);
  if (body.runGuide !== undefined) {
    const guide = body.runGuide || {};
    fields.runGuide = {
      prerequisites: Array.isArray(guide.prerequisites)
        ? guide.prerequisites.map((item) => String(item).trim()).filter(Boolean).slice(0, 10)
        : toArray(guide.prerequisites).slice(0, 10),
      cloneCommand: String(guide.cloneCommand || "").trim().slice(0, 300),
      installCommand: String(guide.installCommand || "").trim().slice(0, 300),
      envExample: String(guide.envExample || "").trim().slice(0, 2000),
      runCommand: String(guide.runCommand || "").trim().slice(0, 300),
      openUrl: String(guide.openUrl || "").trim().slice(0, 300),
      notes: String(guide.notes || "").trim().slice(0, 1000),
      dockerCommand: String(guide.dockerCommand || "").trim().slice(0, 300),
    };
  }
  return fields;
};

export const createProject = async (req, res, next) => {
  try {
    const project = await Project.create({
      ...pickFields(req.body),
      owner: req.user._id,
      teamMembers: [req.user._id],
    });
    await project.populate("owner", OWNER_FIELDS);
    res.status(201).json({ project: format(project, req.user._id) });
  } catch (error) {
    next(error);
  }
};

export const listProjects = async (req, res, next) => {
  try {
       const { sort = "latest", category, status, q, owner, member, lookingForMembers } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 30);

    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (owner && mongoose.isValidObjectId(owner)) filter.owner = owner;
    if (member && mongoose.isValidObjectId(member)) filter.teamMembers = member;
    if (lookingForMembers === "true") filter.lookingForMembers = true;
    if (q) {
      const regex = new RegExp(escapeRegex(q.trim()), "i");
      filter.$or = [
        { name: regex },
        { description: regex },
        { technologies: regex },
        { requiredSkills: regex },
      ];
    }

    const sortBy =
      sort === "trending"
        ? { likesCount: -1, views: -1, createdAt: -1 }
        : { createdAt: -1 };

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .sort(sortBy)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("owner", OWNER_FIELDS),
      Project.countDocuments(filter),
    ]);

    let savedSet = new Set();
    if (req.user) {
      const saved = await SavedProject.find({
        user: req.user._id,
        project: { $in: projects.map((p) => p._id) },
      }).select("project");
      savedSet = new Set(saved.map((s) => String(s.project)));
    }

    res.json({
      projects: projects.map((p) => ({
        ...format(p, req.user?._id),
        isSaved: savedSet.has(String(p._id)),
      })),
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = await Project.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true })
      .populate("owner", OWNER_FIELDS)
      .populate("teamMembers", OWNER_FIELDS);
    if (!project) return res.status(404).json({ message: "Project not found" });

    await ProjectView.updateOne(
      { project: project._id, date: new Date().toISOString().slice(0, 10) },
      { $inc: { count: 1 } },
      { upsert: true }
    );

    const isSaved = req.user
      ? !!(await SavedProject.exists({ user: req.user._id, project: project._id }))
      : false;

    res.json({ project: { ...format(project, req.user?._id), isSaved } });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "You can only edit your own projects" });
    }

    project.set(pickFields(req.body));
    await project.save();
    await project.populate("owner", OWNER_FIELDS);
    await project.populate("teamMembers", OWNER_FIELDS);

    res.json({ project: format(project, req.user._id) });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "You can only delete your own projects" });
    }

        await Promise.all([
      Comment.deleteMany({ project: id }),
      ProjectUpdate.deleteMany({ project: id }),
      Suggestion.deleteMany({ project: id }),
      JoinRequest.deleteMany({ project: id }),
      Invite.deleteMany({ project: id }),
      SavedProject.deleteMany({ project: id }),
      ProjectView.deleteMany({ project: id }),
      Notification.deleteMany({ project: id }),
    ]);
    await project.deleteOne();
    res.json({ message: "Project deleted" });
  } catch (error) {
    next(error);
  }
};
export const toggleLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const liked = project.likes.some((u) => u.equals(req.user._id));

    // $addToSet / $pull make duplicate likes impossible
    const updated = await Project.findByIdAndUpdate(
      id,
      liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
      { new: true }
    );
    updated.likesCount = updated.likes.length;
    await updated.save();
        if (!liked) {
      await notify({
        recipient: project.owner,
        sender: req.user._id,
        type: "like",
        project: project._id,
        message: `liked your project "${project.name}"`,
      });
    }

    res.json({ isLiked: !liked, likesCount: updated.likesCount });
  } catch (error) {
    next(error);
  }
};
export const toggleFollowProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const following = project.followers.some((u) => u.equals(req.user._id));
    const updated = await Project.findByIdAndUpdate(
      id,
      following
        ? { $pull: { followers: req.user._id } }
        : { $addToSet: { followers: req.user._id } },
      { new: true }
    );
        if (!following) {
      await notify({
        recipient: project.owner,
        sender: req.user._id,
        type: "follow_project",
        project: project._id,
        message: `started following your project "${project.name}"`,
      });
    }

    res.json({ isFollowing: !following, followersCount: updated.followers.length });
  } catch (error) {
    next(error);
  }
};
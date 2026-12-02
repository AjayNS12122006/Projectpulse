import mongoose from "mongoose";
import User from "../models/User.js";
import Project from "../models/Project.js";
import { userResponse } from "./authController.js";
import { notify } from "../utils/notify.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toArray = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean).slice(0, 30);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean).slice(0, 30);
  return [];
};

// Public shape: never includes email or password
const publicProfile = (user, viewerId) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  profileImage: user.profileImage,
  bio: user.bio,
  college: user.college,
  location: user.location,
  skills: user.skills,
  github: user.github,
  linkedin: user.linkedin,
  portfolio: user.portfolio,
  experience: user.experience,
  createdAt: user.createdAt,
  followersCount: user.followers.length,
  followingCount: user.following.length,
  isFollowing: viewerId ? user.followers.some((id) => id.equals(viewerId)) : false,
  isMe: viewerId ? user._id.equals(viewerId) : false,
});

export const listUsers = async (req, res, next) => {
  try {
        const { q, skill, college, experience, excludeMe } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 30);

    const filter = {};
    if (q) {
      const regex = new RegExp(escapeRegex(q.trim()), "i");
      filter.$or = [{ name: regex }, { username: regex }, { skills: regex }];
    }
    if (skill) filter.skills = new RegExp(escapeRegex(skill.trim()), "i");
    if (college) filter.college = new RegExp(escapeRegex(college.trim()), "i");
    if (experience) filter.experience = experience;
    if (excludeMe === "true" && req.user) filter._id = { $ne: req.user._id };

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({
      users: users.map((u) => publicProfile(u, req.user?._id)),
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// :identifier can be a user id or a username
export const getUser = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    const user = mongoose.isValidObjectId(identifier)
      ? await User.findById(identifier)
      : await User.findOne({ username: identifier.toLowerCase() });

    if (!user) return res.status(404).json({ message: "User not found" });

    const projectsCount = await Project.countDocuments({ owner: user._id });
    res.json({ user: { ...publicProfile(user, req.user?._id), projectsCount } });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!req.user._id.equals(id)) {
      return res.status(403).json({ message: "You can only edit your own profile" });
    }

    const fields = {};
    ["name", "bio", "college", "location", "github", "linkedin", "portfolio", "profileImage","experience"].forEach(
      (key) => {
        if (req.body[key] !== undefined) fields[key] = req.body[key];
      }
    );
    if (req.body.skills !== undefined) fields.skills = toArray(req.body.skills);

    const user = await User.findByIdAndUpdate(id, fields, { new: true, runValidators: true });
    res.json({ user: userResponse(user) });
  } catch (error) {
    next(error);
  }
};

export const followUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "User not found" });
    }
    if (req.user._id.equals(id)) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    // $addToSet prevents duplicate follows
    const target = await User.findByIdAndUpdate(
      id,
      { $addToSet: { followers: req.user._id } },
      { new: true }
    );
    if (!target) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: id } });
        await notify({
      recipient: id,
      sender: req.user._id,
      type: "follow_user",
      message: "started following you",
    });
    res.json({ isFollowing: true, followersCount: target.followers.length });
  } catch (error) {
    next(error);
  }
};

export const unfollowUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "User not found" });
    }

    const target = await User.findByIdAndUpdate(
      id,
      { $pull: { followers: req.user._id } },
      { new: true }
    );
    if (!target) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndUpdate(req.user._id, { $pull: { following: id } });
    res.json({ isFollowing: false, followersCount: target.followers.length });
  } catch (error) {
    next(error);
  }
};
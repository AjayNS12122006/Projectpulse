import mongoose from "mongoose";
import { CATEGORIES, STATUSES } from "../utils/constants.js";

const projectSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    details: { type: String, default: "", trim: true, maxlength: 5000 },
    image: { type: String, default: "" },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    technologies: [{ type: String, trim: true }],
    githubUrl: { type: String, default: "", trim: true },
    demoUrl: { type: String, default: "", trim: true },
    runGuide: {
      prerequisites: [{ type: String, trim: true }],
      cloneCommand: { type: String, default: "", trim: true, maxlength: 300 },
      installCommand: { type: String, default: "", trim: true, maxlength: 300 },
      envExample: { type: String, default: "", trim: true, maxlength: 2000 },
      runCommand: { type: String, default: "", trim: true, maxlength: 300 },
      openUrl: { type: String, default: "", trim: true, maxlength: 300 },
      notes: { type: String, default: "", trim: true, maxlength: 1000 },
      dockerCommand: { type: String, default: "", trim: true, maxlength: 300 },
    },
    status: { type: String, enum: STATUSES, default: "Idea" },
    requiredSkills: [{ type: String, trim: true }],
    lookingForMembers: { type: Boolean, default: false },
    teamSize: { type: Number, default: 1, min: 1, max: 50 },
    teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ name: "text", description: "text", technologies: "text" });
projectSchema.index({ owner: 1, createdAt: -1 });
projectSchema.index({ teamMembers: 1, createdAt: -1 });
projectSchema.index({ createdAt: -1 });
projectSchema.index({ category: 1, createdAt: -1 });
projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ category: 1, status: 1, createdAt: -1 });
projectSchema.index({ likesCount: -1, views: -1, createdAt: -1 });

export default mongoose.model("Project", projectSchema);
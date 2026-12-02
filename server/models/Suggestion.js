import mongoose from "mongoose";

export const SUGGESTION_STATUSES = ["Suggested", "Planned", "In Development", "Completed", "Rejected"];

const suggestionSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", trim: true, maxlength: 1000 },
    votes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    status: { type: String, enum: SUGGESTION_STATUSES, default: "Suggested" },
  },
  { timestamps: true }
);

suggestionSchema.index({ project: 1, createdAt: -1 });

export default mongoose.model("Suggestion", suggestionSchema);
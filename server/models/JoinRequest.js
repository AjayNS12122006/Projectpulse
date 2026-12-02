import mongoose from "mongoose";

export const AVAILABILITY = ["Part-time", "Full-time", "Weekends"];

const joinRequestSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    skills: [{ type: String, trim: true }],
    availability: { type: String, enum: AVAILABILITY, default: "Part-time" },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
  },
  { timestamps: true }
);

// One request per user per project
joinRequestSchema.index({ project: 1, user: 1 }, { unique: true });
joinRequestSchema.index({ project: 1, status: 1, createdAt: -1 });

export default mongoose.model("JoinRequest", joinRequestSchema);
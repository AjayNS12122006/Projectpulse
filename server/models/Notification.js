import mongoose from "mongoose";

export const NOTIFICATION_TYPES = [
  "follow_user",
  "follow_project",
  "like",
  "comment",
  "reply",
  "join_request",
  "join_accepted",
  "join_rejected",
  "invite",
  "invite_accepted",
  "invite_declined",
  "project_update",
  "suggestion",
   "suggestion_vote",
  "suggestion_status",
  "message",

];

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
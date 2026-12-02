import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["direct", "project"], required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
    directKey: { type: String, default: null },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date, default: null },
    unreadCounts: { type: Map, of: Number, default: () => new Map() },
  },
  { timestamps: true }
);

conversationSchema.index(
  { directKey: 1 },
  { unique: true, partialFilterExpression: { type: "direct" } }
);
conversationSchema.index(
  { project: 1 },
  { unique: true, partialFilterExpression: { type: "project" } }
);
conversationSchema.index({ participants: 1, lastMessageAt: -1, updatedAt: -1 });

export default mongoose.model("Conversation", conversationSchema);

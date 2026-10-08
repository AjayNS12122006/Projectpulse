import mongoose from "mongoose";

const inviteSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    inviter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    invitee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
  },
  { timestamps: true }
);

// One invite per person per project
inviteSchema.index({ project: 1, invitee: 1 }, { unique: true });

export default mongoose.model("Invite", inviteSchema);
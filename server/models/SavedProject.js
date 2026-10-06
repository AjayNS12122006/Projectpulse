import mongoose from "mongoose";

const savedSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  },
  { timestamps: true }
);

// One user can save a project only once
savedSchema.index({ user: 1, project: 1 }, { unique: true });

export default mongoose.model("SavedProject", savedSchema);
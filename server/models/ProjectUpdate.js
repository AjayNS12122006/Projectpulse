import mongoose from "mongoose";

const updateSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    images: [{ type: String, trim: true }],
    technologies: [{ type: String, trim: true }],
    progress: { type: Number, default: 0, min: 0, max: 100 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

updateSchema.index({ project: 1, createdAt: -1 });

export default mongoose.model("ProjectUpdate", updateSchema);
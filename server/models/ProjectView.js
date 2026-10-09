import mongoose from "mongoose";

const viewSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  date: { type: String, required: true }, // YYYY-MM-DD (UTC)
  count: { type: Number, default: 0 },
});

// One row per project per day
viewSchema.index({ project: 1, date: 1 }, { unique: true });

export default mongoose.model("ProjectView", viewSchema);
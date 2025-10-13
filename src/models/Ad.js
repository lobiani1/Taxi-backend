import mongoose from "mongoose";

const adSchema = new mongoose.Schema(
  {
    title: String,
    filename: String,
    size: Number,
    sha256: String,
    valid_from: Date,
    valid_to: Date,
    campaignId: String,
    version: { type: Number, default: 1 },
  },
  { timestamps: true },
);

export default mongoose.model("Ad", adSchema);

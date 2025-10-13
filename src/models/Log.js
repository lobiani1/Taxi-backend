import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    deviceId: String,
    adId: String,
    playedAt: Date,
    duration: Number,
    result: String,
  },
  { timestamps: true },
);

export default mongoose.model("Log", logSchema);

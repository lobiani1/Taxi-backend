// src/models/log.js - NEW MODEL
import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    deviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true,
    },
    type: {
      type: String,
      enum: ["PLAYBACK", "SYNC", "ERROR", "STATUS"],
      required: true,
    },

    // --- DATA FIELDS ---
    timestamp: { type: Date, default: Date.now },
    adId: { type: mongoose.Schema.Types.ObjectId, ref: "Ad" }, // Relevant for PLAYBACK logs
    details: { type: String }, // General message/error details
    // -------------------
  },
  { timestamps: true },
);

export default mongoose.model("Log", logSchema);

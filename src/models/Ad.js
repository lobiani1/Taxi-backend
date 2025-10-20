// src/models/Ad.js
import mongoose from "mongoose";

const adSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    filename: { type: String, required: true, unique: true },
    url: { type: String, required: true },
    type: { type: String, enum: ["video", "image"], required: true },
    size: Number,
    sha256: { type: String, required: true }, // Added: integrity hash
    duration: { type: Number, required: true },
    version: { type: Number, default: 1 },

    // Status for ad delivery
    status: {
      type: String,
      enum: ["active", "paused", "archived"],
      default: "active",
    },

    // Scheduling
    valid_from: { type: Date, default: Date.now },
    valid_to: { type: Date },

    // Assignments
    assignedDevices: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Device",
      },
    ],
    assignedTaxis: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Taxi",
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.model("Ad", adSchema);

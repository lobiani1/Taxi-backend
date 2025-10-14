// src/models/device.js
import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
  {
    // Identification & Authentication
    deviceId: { type: String, required: true, unique: true, index: true }, // Unique ID from RPi
    name: { type: String, required: true }, // Human-readable taxi name/number
    apiKey: { type: String, required: true, unique: true }, // Secret key for RPi initial auth

    // Status & Monitoring
    status: {
      type: String,
      enum: ["online", "offline", "syncing"],
      default: "offline",
    },
    lastSync: { type: Date },
    ipAddress: String,

    // Content Assignment
    assignedCampaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      default: null,
    },

    // Last reported software version on the RPi
    clientVersion: { type: String, default: "1.0.0" },
  },
  { timestamps: true },
);

export default mongoose.model("Device", deviceSchema);

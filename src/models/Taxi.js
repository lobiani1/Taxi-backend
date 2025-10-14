// models/taxi.js

import mongoose from "mongoose";

const taxiSchema = new mongoose.Schema(
  {
    taxiId: { type: String, required: true, unique: true }, // The unique ID for the Pi
    name: String,
    // --- Sync/Assignment fields ---
    assignedCampaigns: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Campaign" },
    ],
    lastSyncAt: { type: Date, default: null }, // Critical for monitoring
    lastSyncStatus: String,
    version: { type: Number, default: 1 },
  },
  { timestamps: true },
);

export default mongoose.model("Taxi", taxiSchema);

// NOTE: You'll also need to create a 'Campaign' model.

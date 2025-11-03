// src/models/Device.js
import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
  {
    deviceSerial: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    taxi: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Taxi",
      required: true,
    },
    authToken: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["online", "offline", "syncing"],
      default: "offline",
    },
    lastSeen: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model("Device", deviceSchema);

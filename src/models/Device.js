import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, unique: true },
    secret: { type: String },
    lastSeen: { type: Date },
    currentManifestVersion: { type: Number, default: 0 },
    status: { type: String, enum: ["online", "offline"], default: "offline" },
  },
  { timestamps: true },
);

export default mongoose.model("Device", deviceSchema);

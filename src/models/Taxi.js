// src/models/Taxi.js
import mongoose from "mongoose";

const taxiSchema = new mongoose.Schema(
  {
    plateNumber: { type: String, required: true, unique: true },
    model: { type: String, required: true },
    driverName: { type: String, required: true },
    devices: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Device",
      },
    ],
    status: {
      type: String,
      enum: ["active", "inactive", "maintenance"],
      default: "active",
    },
    city: { type: String },
  },
  { timestamps: true }, // adds createdAt & updatedAt automatically
);

export default mongoose.model("Taxi", taxiSchema);

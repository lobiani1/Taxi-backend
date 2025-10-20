// src/models/Playlist.js
import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    ads: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Ad",
      },
    ],
    // Optional: schedule or status fields for future expansion
    status: { type: String, enum: ["active", "paused"], default: "active" },
  },
  { timestamps: true },
);

export default mongoose.model("Playlist", playlistSchema);

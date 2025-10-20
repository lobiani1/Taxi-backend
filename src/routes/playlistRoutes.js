// src/routes/playlistRoutes.js
import express from "express";
import Playlist from "../models/Playlist.js";
import Ad from "../models/Ad.js";

const router = express.Router();

// CREATE playlist
router.post("/", async (req, res) => {
  try {
    const { name, ads } = req.body; // ads = array of Ad IDs
    const playlist = await Playlist.create({ name, ads });
    res.status(201).json(playlist);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to create playlist", error: err.message });
  }
});

// GET all playlists
router.get("/", async (req, res) => {
  try {
    const playlists = await Playlist.find().populate("ads");
    res.json(playlists);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch playlists", error: err.message });
  }
});

// ADD ad to playlist
router.post("/:id/add-ad", async (req, res) => {
  try {
    const { adId } = req.body;
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist)
      return res.status(404).json({ message: "Playlist not found" });

    if (!playlist.ads.includes(adId)) playlist.ads.push(adId);
    await playlist.save();

    res.json(playlist);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add ad", error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Playlist.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res.status(404).json({ message: "Playlist not found" });
    res.json({ message: "Playlist deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/:id/remove-ad", async (req, res) => {
  try {
    const { adId } = req.body;
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist)
      return res.status(404).json({ message: "Playlist not found" });

    playlist.ads = playlist.ads.filter((id) => id.toString() !== adId);
    await playlist.save();

    res.json(playlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET playlist JSON for Pi (similar to manifest)
router.get("/:id/json", async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).populate("ads");
    if (!playlist)
      return res.status(404).json({ message: "Playlist not found" });

    // Convert to Pi-ready JSON
    const piPlaylist = playlist.ads
      .filter((ad) => ad.status === "active") // only active ads
      .map((ad) => ({
        file: ad.filename,
        url: `/uploads/${ad.filename}`,
        duration: ad.duration,
        sha256: ad.sha256,
      }));

    res.json(piPlaylist);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch playlist JSON", error: err.message });
  }
});

// UPDATE playlist ads (replace entire ads array)
router.put("/:id/ads", async (req, res) => {
  try {
    const { ads } = req.body; // array of ad IDs
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist)
      return res.status(404).json({ message: "Playlist not found" });

    playlist.ads = ads;
    await playlist.save();
    res.json(playlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

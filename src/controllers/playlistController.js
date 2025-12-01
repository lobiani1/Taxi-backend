// src/controllers/playlistController.js
import Playlist from "../models/Playlist.js";
import Ad from "../models/Ad.js";
import mongoose from "mongoose"; // Needed for final update fix

// GET all playlists
export const getAllPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find().populate("ads");
    res.json(playlists);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch playlists", error: err.message });
  }
};

// GET single playlist
export const getPlaylist = async (req, res) => {
  try {
    // 🔥 FIX: Prevent caching the playlist data on the client/proxy
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    const playlist = await Playlist.findById(req.params.id).populate("ads");
    if (!playlist)
      return res.status(404).json({ message: "Playlist not found" });
    res.json(playlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CREATE playlist
export const createPlaylist = async (req, res) => {
  try {
    const { name, ads } = req.body;
    const playlist = await Playlist.create({ name, ads });
    res.status(201).json(playlist);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to create playlist", error: err.message });
  }
};

// DELETE playlist
export const deletePlaylist = async (req, res) => {
  try {
    const deleted = await Playlist.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res.status(404).json({ message: "Playlist not found" });
    res.json({ message: "Playlist deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADD ad to playlist
export const addAdToPlaylist = async (req, res) => {
  try {
    const { adId } = req.body;
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist)
      return res.status(404).json({ message: "Playlist not found" });

    if (!playlist.ads.includes(adId)) playlist.ads.push(adId);
    await playlist.save();

    res.json(playlist);
  } catch (err) {
    res.status(500).json({ message: "Failed to add ad", error: err.message });
  }
};

// REMOVE ad from playlist
export const removeAdFromPlaylist = async (req, res) => {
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
};

// UPDATE playlist ads (replace entire ads array)
export const updatePlaylistAds = async (req, res) => {
  try {
    const { ads } = req.body;
    // Explicitly convert incoming strings to Mongoose ObjectIds for reliability
    const objectIdAds = ads.map((id) => new mongoose.Types.ObjectId(id));

    // Use findByIdAndUpdate with $set for atomic array replacement
    const updatedPlaylist = await Playlist.findByIdAndUpdate(
      req.params.id,
      { $set: { ads: objectIdAds } },
      { new: true }, // Return the updated document
    ).populate("ads");

    if (!updatedPlaylist)
      return res.status(404).json({ message: "Playlist not found" });

    res.json(updatedPlaylist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET playlist JSON for Pi (manifest)
export const getPlaylistJSON = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).populate("ads");
    if (!playlist)
      return res.status(404).json({ message: "Playlist not found" });

    // Get server IP & port dynamically or configure manually
    const serverIP = "192.168.1.119"; // laptop IP
    const serverPort = 5000;

    const piPlaylist = playlist.ads
      .filter((ad) => ad.status === "active")
      .map((ad) => ({
        file: ad.filename,
        url: `http://${serverIP}:${serverPort}/uploads/${ad.filename}`,
        duration: ad.duration,
        sha256: ad.sha256,
      }));

    res.json(piPlaylist);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch playlist JSON", error: err.message });
  }
};

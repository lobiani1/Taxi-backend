// src/controllers/adController.js
import Ad from "../models/Ad.js";
import fs from "fs";
import path from "path";

// Get all ads
export const getAllAds = async (req, res) => {
  try {
    const ads = await Ad.find().sort({ createdAt: -1 });
    res.json(ads);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch ads", error: err.message });
  }
};

// Get single ad
export const getAdById = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) return res.status(404).json({ message: "Ad not found" });
    res.json(ad);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch ad", error: err.message });
  }
};

// Update ad (title, duration, active period)
export const updateAd = async (req, res) => {
  try {
    // >> FIX: Included 'duration' in destructuring
    const { title, duration, activeFrom, activeTo } = req.body;

    // NOTE: Assuming activeFrom/activeTo map to valid_from/valid_to
    const ad = await Ad.findByIdAndUpdate(
      req.params.id,
      // >> FIX: Included 'duration' in the update object
      { title, duration, valid_from: activeFrom, valid_to: activeTo },
      { new: true },
    );
    if (!ad) return res.status(404).json({ message: "Ad not found" });
    res.json(ad);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to update ad", error: err.message });
  }
};

// Delete ad
export const deleteAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) return res.status(404).json({ message: "Ad not found" });

    // Delete local file if it exists
    if (ad.url) {
      // Corrected path to use ad.url which should be '/uploads/filename.ext'
      const filePath = path.join(process.cwd(), ad.url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await ad.deleteOne();
    res.json({ message: "Ad deleted successfully" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to delete ad", error: err.message });
  }
};

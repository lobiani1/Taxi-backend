// src/controllers/adController.js
import Ad from "../models/Ad.js";
import Taxi from "../models/Taxi.js";
import Device from "../models/Device.js";
import fs from "fs";
import path from "path";

// GET all ads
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

// GET single ad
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

// UPDATE ad
export const updateAd = async (req, res) => {
  try {
    const { title, duration, valid_from, valid_to, status } = req.body;
    const ad = await Ad.findByIdAndUpdate(
      req.params.id,
      { title, duration, valid_from, valid_to, status },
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

// DELETE ad
export const deleteAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) return res.status(404).json({ message: "Ad not found" });

    // Delete file from local storage
    if (ad.url) {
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

// ASSIGN ad to taxi (applies to all taxi devices)
export const assignAdToTaxi = async (req, res) => {
  try {
    const { adId, taxiId } = req.body;

    const taxi = await Taxi.findById(taxiId).populate("devices");
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });

    // Assign taxi & its devices to ad
    const ad = await Ad.findByIdAndUpdate(
      adId,
      {
        $addToSet: {
          assignedTaxis: taxi._id,
          assignedDevices: { $each: taxi.devices.map((d) => d._id) },
        },
      },
      { new: true },
    );

    res.json({ message: "Ad assigned to taxi successfully", ad });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to assign ad", error: err.message });
  }
};

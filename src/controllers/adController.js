// src/controllers/adController.js
import Ad from "../models/Ad.js";
import Taxi from "../models/Taxi.js";
import Device from "../models/Device.js";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// Helper to compute SHA-256 hash of file
const computeFileHash = (filePath) =>
  new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("data", (data) => hash.update(data));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", (err) => reject(err));
  });

// GET all ads (with optional integrity check)
export const getAllAds = async (req, res) => {
  try {
    const ads = await Ad.find().sort({ createdAt: -1 });
    const verifiedAds = [];

    for (const ad of ads) {
      const filePath = path.join(process.cwd(), ad.url);
      if (fs.existsSync(filePath)) {
        const currentHash = await computeFileHash(filePath);
        if (currentHash === ad.sha256) {
          verifiedAds.push(ad);
        } else {
          console.warn(`⚠️ Integrity mismatch for file: ${ad.filename}`);
        }
      } else {
        console.warn(`⚠️ Missing file: ${ad.filename}`);
      }
    }

    res.json(verifiedAds);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch ads", error: err.message });
  }
};

// GET single ad with hash verification
export const getAdById = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) return res.status(404).json({ message: "Ad not found" });

    const filePath = path.join(process.cwd(), ad.url);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File missing on server" });
    }

    const currentHash = await computeFileHash(filePath);
    if (currentHash !== ad.sha256) {
      return res.status(409).json({
        message: "File integrity check failed",
        expected: ad.sha256,
        actual: currentHash,
      });
    }

    res.json(ad);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch ad", error: err.message });
  }
};

// UPDATE ad metadata only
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

// DELETE ad + file
export const deleteAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) return res.status(404).json({ message: "Ad not found" });

    const filePath = path.join(process.cwd(), ad.url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await ad.deleteOne();
    res.json({ message: "Ad deleted successfully" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to delete ad", error: err.message });
  }
};

// ASSIGN ad to taxi
export const assignAdToTaxi = async (req, res) => {
  try {
    const { adId, taxiId } = req.body;

    const taxi = await Taxi.findById(taxiId).populate("devices");
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });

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

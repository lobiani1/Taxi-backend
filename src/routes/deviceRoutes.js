import express from "express";
import path from "path";
import fs from "fs";
import Ad from "../models/Ad.js";
import Device from "../models/Device.js";
import {
  getDevices,
  createDevice,
  updateDevice,
  deleteDevice,
} from "../controllers/deviceController.js";

const router = express.Router();

// GET manifest for all ads
router.get("/manifest", async (req, res) => {
  try {
    const ads = await Ad.find({ status: "active" }).sort({ createdAt: -1 });

    const manifest = ads.map((ad) => {
      const filePath = path.join(process.cwd(), "uploads", ad.filename);
      let size = ad.size;
      if (fs.existsSync(filePath)) {
        size = fs.statSync(filePath).size;
      }
      return {
        name: ad.filename,
        url: `http://${req.hostname}:5000/uploads/${ad.filename}`, // adjust port/domain if needed
        size,
        sha256: ad.sha256,
        duration: ad.duration,
      };
    });

    res.json(manifest);
  } catch (err) {
    console.error("Failed to get manifest:", err);
    res
      .status(500)
      .json({ message: "Failed to get manifest", error: err.message });
  }
});

// Simple playlist: all active ads, order by createdAt
router.get("/playlist", async (req, res) => {
  try {
    const ads = await Ad.find({ status: "active" }).sort({ createdAt: 1 });

    const playlist = ads.map((ad) => ({
      file: ad.filename,
      duration: ad.duration,
    }));

    res.json(playlist);
  } catch (err) {
    console.error("Failed to get playlist:", err);
    res
      .status(500)
      .json({ message: "Failed to get playlist", error: err.message });
  }
});

// POST /api/devices/checkin
router.post("/checkin", async (req, res) => {
  try {
    const { deviceId } = req.body; // deviceId should match client config.json

    if (!deviceId) return res.status(400).json({ message: "Missing deviceId" });

    // Try to find the device by serial (your Device model uses deviceSerial)
    const device = await Device.findOne({ deviceSerial: deviceId });

    if (!device)
      return res.status(404).json({ message: "Device not registered" });

    // Update last seen and status
    device.lastSeen = new Date();
    device.status = "online";
    await device.save();

    console.log(`📡 Device check-in: ${device.deviceSerial}`);

    // Respond with API base info so the Pi knows where to call next
    res.json({
      deviceId: device.deviceSerial,
      apiBase: `http://${req.hostname}:5000/api/devices`,
      message: "Check-in successful",
    });
  } catch (err) {
    console.error("Check-in failed:", err);
    res.status(500).json({ message: "Check-in failed", error: err.message });
  }
});

// CRUD
router.get("/", getDevices);
router.post("/", createDevice);
router.patch("/:id", updateDevice);
router.delete("/:id", deleteDevice);

export default router;

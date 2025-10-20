// src/routes/adRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import {
  getAllAds,
  getAdById,
  updateAd,
  deleteAd,
  assignAdToTaxi,
} from "../controllers/adController.js";
import Ad from "../models/Ad.js";

const router = express.Router();

// Multer local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

// Optional: limit file size to 50 MB
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

// Helper to compute SHA-256 hash
const computeFileHash = (filePath) =>
  new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("data", (data) => hash.update(data));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", (err) => reject(err));
  });

// Validation middleware
const validateAdFields = (req, res, next) => {
  const { title, duration, valid_from, valid_to } = req.body;

  // Title
  if (!title || title.trim() === "" || title.length > 100)
    return res.status(400).json({ message: "Invalid title" });

  // Duration
  const dur = Number(duration);
  if (!duration || isNaN(dur) || dur <= 0 || dur > 3600)
    return res.status(400).json({ message: "Invalid duration (1-3600s)" });

  // Dates
  const from = valid_from ? new Date(valid_from) : new Date();
  const to = valid_to ? new Date(valid_to) : null;

  if (isNaN(from.getTime()) || (to && isNaN(to.getTime())))
    return res.status(400).json({ message: "Invalid date format" });

  if (to && to < from)
    return res
      .status(400)
      .json({ message: "valid_to cannot be before valid_from" });

  // Attach parsed dates & duration to req for use in controller
  req.validatedAd = {
    title: title.trim(),
    duration: dur,
    valid_from: from,
    valid_to: to,
  };
  next();
};

// CREATE / UPLOAD new ad (with SHA-256 integrity)
router.post(
  "/upload",
  upload.single("file"),
  validateAdFields,
  async (req, res) => {
    try {
      const file = req.file;
      if (!file) return res.status(400).json({ message: "No file uploaded" });

      // Validate file type
      const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/gif",
        "video/mp4",
      ];
      if (!allowedTypes.includes(file.mimetype)) {
        fs.unlinkSync(file.path); // remove invalid file
        return res.status(400).json({ message: "Invalid file type" });
      }

      const filePath = path.join("uploads", file.filename);
      const hash = await computeFileHash(filePath);

      const { title, duration, valid_from, valid_to } = req.validatedAd;

      const ad = await Ad.create({
        title,
        filename: file.filename,
        url: `/uploads/${file.filename}`,
        type: file.mimetype.startsWith("video/") ? "video" : "image",
        size: file.size,
        sha256: hash,
        duration,
        valid_from,
        valid_to,
      });

      res.status(201).json({ message: "Ad uploaded successfully", ad });
    } catch (err) {
      console.error("Upload failed:", err);
      res.status(500).json({ message: "Upload failed", error: err.message });
    }
  },
);

// READ all ads
router.get("/", getAllAds);

// READ single ad
router.get("/:id", getAdById);

// UPDATE ad
router.patch("/:id", updateAd);

// DELETE ad
router.delete("/:id", deleteAd);

// ASSIGN ad to taxi
router.post("/assign-taxi", assignAdToTaxi);

export default router;

import express from "express";
import multer from "multer";
import path from "path";
import {
  getAllAds,
  getAdById,
  updateAd,
  deleteAd,
  assignAdToTaxi, // NEW
} from "../controllers/adController.js";
import Ad from "../models/Ad.js";

const router = express.Router();

// Multer local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// CREATE / UPLOAD new ad
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    const { title, duration, valid_from, valid_to } = req.body;
    if (!file) return res.status(400).json({ message: "No file uploaded" });

    const ad = await Ad.create({
      title,
      filename: file.filename,
      url: `/uploads/${file.filename}`,
      type: file.mimetype.startsWith("video/") ? "video" : "image",
      size: file.size,
      duration: Number(duration),
      valid_from: valid_from || new Date(),
      valid_to: valid_to || null,
    });

    res.status(201).json({ message: "Ad uploaded successfully", ad });
  } catch (err) {
    console.error("Upload failed:", err);
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

// READ all ads
router.get("/", getAllAds);

// READ single ad
router.get("/:id", getAdById);

// UPDATE ad
router.patch("/:id", updateAd);

// DELETE ad
router.delete("/:id", deleteAd);

// NEW: Assign ad to taxi
router.post("/assign-taxi", assignAdToTaxi);

export default router;

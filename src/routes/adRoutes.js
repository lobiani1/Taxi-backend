// src/routes/adRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import {
  getAllAds,
  getAdById,
  updateAd,
  deleteAd,
} from "../controllers/adController.js";
import Ad from "../models/Ad.js";

const router = express.Router();

// Configure Multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// CREATE / UPLOAD new ad
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    console.log("File received:", req.file);
    console.log("Body received:", req.body);
    const file = req.file;
    const { title, duration, activeFrom, activeTo } = req.body;

    if (!file) return res.status(400).json({ message: "No file uploaded" });

    const ad = await Ad.create({
      title,
      duration,
      // >> FIX: Changed to use backticks (`) for template literal.
      // This allows the browser to correctly request the file from the /uploads static route.
      url: `/uploads/${file.filename}`,
      type: file.mimetype.startsWith("video/") ? "video" : "image",
      activeFrom,
      activeTo,
    });

    res.status(201).json(ad);
  } catch (err) {
    console.error(err);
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

export default router;

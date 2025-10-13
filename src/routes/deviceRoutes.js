import express from "express";
import {
  registerDevice,
  getManifest,
} from "../controllers/deviceController.js";
const router = express.Router();

router.post("/register", registerDevice);
router.get("/:deviceId/manifest", getManifest);

export default router;

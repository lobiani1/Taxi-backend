import express from "express";
import {
  getDevices,
  createDevice,
  updateDevice,
  deleteDevice,
} from "../controllers/deviceController.js";

const router = express.Router();

// CRUD
router.get("/", getDevices);
router.post("/", createDevice);
router.patch("/:id", updateDevice);
router.delete("/:id", deleteDevice);

export default router;

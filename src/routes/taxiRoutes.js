import express from "express";
import {
  getTaxis,
  addTaxi,
  deleteTaxi,
  updateTaxi,
  assignDeviceToTaxi, // NEW
  assignAdToTaxi, // NEW
} from "../controllers/taxiController.js";

const router = express.Router();

// CRUD
router.get("/", getTaxis);
router.post("/", addTaxi);
router.delete("/:id", deleteTaxi);
router.patch("/:id", updateTaxi);

// NEW: Assign a device to a taxi
router.post("/:taxiId/assign-device", assignDeviceToTaxi);

// NEW: Assign an ad to a taxi (applies to all devices of that taxi)
router.post("/:taxiId/assign-ad", assignAdToTaxi);

export default router;

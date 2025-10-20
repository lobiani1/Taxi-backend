import express from "express";
import {
  getTaxis,
  addTaxi,
  deleteTaxi,
  updateTaxi,
  assignDeviceToTaxi,
  assignAdToTaxi,
} from "../controllers/taxiController.js";

const router = express.Router();

// Validation middleware for registering a taxi
const validateTaxiFields = (req, res, next) => {
  const { plateNumber, model, driverName, city } = req.body;

  // Plate number: non-empty, max 10 characters
  if (!plateNumber || plateNumber.trim() === "" || plateNumber.length > 10)
    return res.status(400).json({ message: "Invalid plate number" });

  // Model: non-empty, max 50 characters
  if (!model || model.trim() === "" || model.length > 50)
    return res.status(400).json({ message: "Invalid model" });

  // Driver name: non-empty, max 50 characters
  if (!driverName || driverName.trim() === "" || driverName.length > 50)
    return res.status(400).json({ message: "Invalid driver name" });

  // City: optional, max 50 characters
  if (city && city.length > 50)
    return res.status(400).json({ message: "City name too long" });

  // Trim whitespace and attach to req
  req.validatedTaxi = {
    plateNumber: plateNumber.trim(),
    model: model.trim(),
    driverName: driverName.trim(),
    city: city ? city.trim() : undefined,
  };

  next();
};

// CRUD
router.get("/", getTaxis);
router.post("/", validateTaxiFields, addTaxi); // <- validation added
router.delete("/:id", deleteTaxi);
router.patch("/:id", updateTaxi);

// Assign a device to a taxi
router.post("/:taxiId/assign-device", assignDeviceToTaxi);

// Assign an ad to a taxi
router.post("/:taxiId/assign-ad", assignAdToTaxi);

export default router;

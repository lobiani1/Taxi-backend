import Device from "../models/Device.js";
import Taxi from "../models/Taxi.js";
import crypto from "crypto";

// GET all devices
export const getDevices = async (req, res) => {
  try {
    const devices = await Device.find()
      .sort({ createdAt: -1 })
      .populate("taxi");
    res.json(devices);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch devices", error: err.message });
  }
};

// POST / create new device
export const createDevice = async (req, res) => {
  try {
    const { deviceSerial, taxiId } = req.body;

    // --- DEBUG 1: Log incoming data ---
    console.log(
      `[DEBUG] Attempting to create device with serial: '${deviceSerial}' and taxiId: '${taxiId}'`,
    );
    // --- END DEBUG 1 ---

    if (!deviceSerial || !taxiId)
      return res
        .status(400)
        .json({ message: "deviceSerial and taxiId are required" });

    // 1. Check if the taxi exists (Crucial validation)
    const taxi = await Taxi.findById(taxiId);
    if (!taxi) {
      return res.status(404).json({ message: "Assigned Taxi not found" });
    }

    // 2. Generate auth token
    const authToken = crypto.randomBytes(16).toString("hex");

    const newDevice = await Device.create({
      deviceSerial,
      taxi: taxiId,
      authToken,
      status: "offline",
    });

    // 3. Add device to Taxi.devices (and save the updated taxi document for later use)
    taxi.devices.addToSet(newDevice._id);
    await taxi.save();

    // 4. Populate the taxi field on the newly created device before sending the response
    const deviceWithTaxi = await newDevice.populate("taxi");

    res.status(201).json(deviceWithTaxi);
  } catch (err) {
    // --- DEBUG 2 & FIX: Check for duplicate key error (11000) for ALL unique fields ---
    if (err.code === 11000) {
      // Extract the key that caused the collision (e.g., 'deviceSerial' or 'authToken')
      const field = Object.keys(err.keyValue)[0];
      const value = err.keyValue[field];

      console.error(
        `[CRITICAL DEBUG] Duplicate Key Collision Detected on: ${field} with value: ${value}`,
      );

      let message = "A device with this serial number already exists.";

      // If the collision is on authToken, it's not the user's fault (rare server issue)
      if (field === "authToken") {
        message =
          "Internal error: Failed to generate unique authentication token. Please try again.";
      }

      // Return a 409 Conflict status with the correct message
      return res.status(409).json({ message });
    }
    // --- END DEBUG 2 & FIX ---

    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to create device", error: err.message });
  }
};

// PATCH / update device
export const updateDevice = async (req, res) => {
  try {
    const updates = req.body;

    // If taxi changes, update both old and new taxi
    if (updates.taxi) {
      const device = await Device.findById(req.params.id);
      if (!device) return res.status(404).json({ message: "Device not found" });

      if (device.taxi && device.taxi.toString() !== updates.taxi) {
        await Taxi.findByIdAndUpdate(device.taxi, {
          $pull: { devices: device._id },
        });
      }

      await Taxi.findByIdAndUpdate(updates.taxi, {
        $addToSet: { devices: device._id },
      });
    }

    const updatedDevice = await Device.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true },
    );
    if (!updatedDevice)
      return res.status(404).json({ message: "Device not found" });

    res.json(updatedDevice);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to update device", error: err.message });
  }
};

// DELETE / remove device
export const deleteDevice = async (req, res) => {
  try {
    const device = await Device.findByIdAndDelete(req.params.id);
    if (!device) return res.status(404).json({ message: "Device not found" });

    if (device.taxi) {
      await Taxi.findByIdAndUpdate(device.taxi, {
        $pull: { devices: device._id },
      });
    }

    res.json({ message: "Device deleted successfully" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to delete device", error: err.message });
  }
};

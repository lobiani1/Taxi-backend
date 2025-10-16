// src/controllers/taxiController.js
import Taxi from "../models/Taxi.js";
import Device from "../models/Device.js";
import Ad from "../models/Ad.js";

// GET all taxis
export const getTaxis = async (req, res) => {
  try {
    const taxis = await Taxi.find().populate("devices").sort({ createdAt: -1 });
    res.json(taxis);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch taxis", error: err.message });
  }
};

// ADD / REGISTER new taxi
export const addTaxi = async (req, res) => {
  try {
    const { plateNumber, model, driverName, city } = req.body;
    const taxi = await Taxi.create({ plateNumber, model, driverName, city });
    res.status(201).json(taxi);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to register taxi", error: err.message });
  }
};

// DELETE taxi
export const deleteTaxi = async (req, res) => {
  try {
    const taxi = await Taxi.findByIdAndDelete(req.params.id);
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });

    // Optional: remove taxi reference from devices
    await Device.updateMany({ taxi: taxi._id }, { $unset: { taxi: "" } });

    res.json({ message: "Taxi deleted successfully" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to delete taxi", error: err.message });
  }
};

// UPDATE taxi
export const updateTaxi = async (req, res) => {
  try {
    const updates = req.body;
    const taxi = await Taxi.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });
    res.json(taxi);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to update taxi", error: err.message });
  }
};

// ASSIGN device to taxi
export const assignDeviceToTaxi = async (req, res) => {
  try {
    const { taxiId } = req.params;
    const { deviceId } = req.body;

    const taxi = await Taxi.findById(taxiId);
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });

    const device = await Device.findById(deviceId);
    if (!device) return res.status(404).json({ message: "Device not found" });

    device.taxi = taxi._id;
    await device.save();

    taxi.devices.push(device._id);
    await taxi.save();

    res.json({ taxi, device });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to assign device", error: err.message });
  }
};

// ASSIGN ad to taxi (applies to all devices of that taxi)
export const assignAdToTaxi = async (req, res) => {
  try {
    const { taxiId } = req.params;
    const { adId } = req.body;

    const taxi = await Taxi.findById(taxiId).populate("devices");
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });

    const ad = await Ad.findById(adId);
    if (!ad) return res.status(404).json({ message: "Ad not found" });

    // Assign taxi and all its devices to the ad
    ad.assignedTaxis = ad.assignedTaxis || [];
    ad.assignedDevices = ad.assignedDevices || [];

    ad.assignedTaxis.push(taxi._id);
    ad.assignedDevices.push(...taxi.devices.map((d) => d._id));

    // Remove duplicates
    ad.assignedTaxis = [...new Set(ad.assignedTaxis.map(String))];
    ad.assignedDevices = [...new Set(ad.assignedDevices.map(String))];

    await ad.save();

    res.json(ad);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to assign ad", error: err.message });
  }
};

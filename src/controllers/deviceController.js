// src/routes/deviceRoutes.js (MOCK)
import express from "express";
// Note: In a real app, replace mockData with database operations.

const router = express.Router();

// Mock in-memory data for demonstration (Replace with MongoDB in production)
let devices = [
  {
    _id: "dev123",
    deviceId: "RPi-A001",
    name: "Taxi 001",
    apiKey: "SEC-A001",
    status: "online",
    lastSync: new Date(Date.now() - 60000 * 5),
    assignedCampaign: "Summer Promo",
  },
  {
    _id: "dev456",
    deviceId: "RPi-B002",
    name: "Taxi 002",
    apiKey: "SEC-B002",
    status: "offline",
    lastSync: new Date(Date.now() - 60000 * 60 * 10),
    assignedCampaign: "Global Feed",
  },
  {
    _id: "dev789",
    deviceId: "RPi-C003",
    name: "Taxi 003",
    apiKey: "SEC-C003",
    status: "syncing",
    lastSync: new Date(Date.now() - 60000 * 1),
    assignedCampaign: "Summer Promo",
  },
];

router.get("/", (req, res) => {
  res.json(devices);
});

router.post("/", (req, res) => {
  const newDevice = {
    _id: `dev${Math.floor(Math.random() * 1000)}`,
    deviceId: req.body.deviceId,
    name: req.body.name,
    apiKey: `SEC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`, // Simulated key generation
    status: "offline",
    lastSync: null,
    assignedCampaign: req.body.assignedCampaign || "None",
  };
  devices.push(newDevice);
  res.status(201).json(newDevice);
});

router.patch("/:id", (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const deviceIndex = devices.findIndex((d) => d._id === id);

  if (deviceIndex !== -1) {
    devices[deviceIndex] = { ...devices[deviceIndex], ...updates };
    res.json(devices[deviceIndex]);
  } else {
    res.status(404).json({ message: "Device not found" });
  }
});

router.delete("/:id", (req, res) => {
  const initialLength = devices.length;
  devices = devices.filter((d) => d._id !== req.params.id);
  if (devices.length < initialLength) {
    res.status(204).send();
  } else {
    res.status(404).json({ message: "Device not found" });
  }
});

// Mock endpoint for RPi trigger (e.g., Force Sync from Dashboard)
router.post("/trigger-sync/:id", (req, res) => {
  // In a real system, this would send an MQTT/Websocket message to the RPi
  const device = devices.find((d) => d._id === req.params.id);
  if (device) {
    console.log(`[SIMULATED] Triggering sync for ${device.name}`);
    device.status = "syncing"; // Simulate status change
    res.json({ message: `Sync triggered for ${device.name}` });
  } else {
    res.status(404).json({ message: "Device not found" });
  }
});

export default router;

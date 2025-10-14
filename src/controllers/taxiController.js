// src/controllers/taxiController.js
import Taxi from "../models/Taxi.js"; // make sure you have a Taxi model

// Get all taxis
export const getTaxis = async (req, res) => {
  try {
    const taxis = await Taxi.find().sort({ createdAt: -1 });
    res.json(taxis);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to fetch taxis", error: err.message });
  }
};

// Add taxi
export const addTaxi = async (req, res) => {
  try {
    const { taxiId, name } = req.body;
    const taxi = await Taxi.create({ taxiId, name });
    res.status(201).json(taxi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add taxi", error: err.message });
  }
};

// Delete taxi
export const deleteTaxi = async (req, res) => {
  try {
    const taxi = await Taxi.findById(req.params.id);
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });
    await taxi.deleteOne();
    res.json({ message: "Taxi deleted successfully" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to delete taxi", error: err.message });
  }
};

// Update taxi
export const updateTaxi = async (req, res) => {
  try {
    const { name, taxiId } = req.body;
    const taxi = await Taxi.findByIdAndUpdate(
      req.params.id,
      { name, taxiId },
      { new: true },
    );
    if (!taxi) return res.status(404).json({ message: "Taxi not found" });
    res.json(taxi);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to update taxi", error: err.message });
  }
};

import Taxi from "../models/Taxi.js";

// GET all taxis
export const getTaxis = async (req, res) => {
  const taxis = await Taxi.find();
  res.json(taxis);
};

// POST new taxi
export const addTaxi = async (req, res) => {
  try {
    const { taxiId, name } = req.body;
    if (!taxiId) return res.status(400).json({ message: "Taxi ID required" });

    const existing = await Taxi.findOne({ taxiId });
    if (existing)
      return res.status(400).json({ message: "Taxi already exists" });

    const newTaxi = new Taxi({ taxiId, name });
    await newTaxi.save();
    res.status(201).json(newTaxi);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE taxi
export const deleteTaxi = async (req, res) => {
  try {
    await Taxi.findByIdAndDelete(req.params.id);
    res.json({ message: "Taxi deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

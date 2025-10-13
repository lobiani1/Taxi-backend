import mongoose from "mongoose";

const taxiSchema = new mongoose.Schema({
  taxiId: { type: String, required: true, unique: true },
  name: { type: String }, // optional label, like "Taxi #12"
  lastSync: { type: Date, default: null },
  campaigns: [{ type: String }], // can store campaign IDs later
});

export default mongoose.model("Taxi", taxiSchema);

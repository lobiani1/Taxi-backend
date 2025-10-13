import Device from "../models/Device.js";
import Ad from "../models/Ad.js";

export const registerDevice = async (req, res) => {
  const { deviceId } = req.body;
  if (!deviceId) return res.status(400).json({ message: "deviceId required" });

  let device = await Device.findOne({ deviceId });
  if (!device) device = await Device.create({ deviceId });
  res.json({ message: "Device registered", device });
};

export const getManifest = async (req, res) => {
  const { deviceId } = req.params;
  const ads = await Ad.find({
    valid_from: { $lte: new Date() },
    valid_to: { $gte: new Date() },
  });
  res.json({
    deviceId,
    serverTime: new Date(),
    ads: ads.map((a) => ({
      id: a._id,
      filename: a.filename,
      sha256: a.sha256,
      version: a.version,
      valid_from: a.valid_from,
      valid_to: a.valid_to,
    })),
  });
};

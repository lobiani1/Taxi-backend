import Log from "../models/Log.js";

export const uploadLogs = async (req, res) => {
  const logs = req.body.logs;
  if (!Array.isArray(logs))
    return res.status(400).json({ message: "logs must be array" });

  await Log.insertMany(logs);
  res.json({ message: "Logs received", count: logs.length });
};

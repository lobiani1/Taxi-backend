import express from "express";
import { uploadLogs } from "../controllers/logController.js";
const router = express.Router();

router.post("/", uploadLogs);

export default router;

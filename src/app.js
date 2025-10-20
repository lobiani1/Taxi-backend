// src/app.js
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path";

import deviceRoutes from "./routes/deviceRoutes.js";
import adRoutes from "./routes/adRoutes.js";
import logRoutes from "./routes/logRoutes.js";
import taxiRoutes from "./routes/taxiRoutes.js";
import playlistRoutes from "./routes/playlistRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (GUI)
app.use(express.static("public"));

// Serve uploaded files (local storage)
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Routes
app.use("/api/devices", deviceRoutes);
app.use("/api/ads", adRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/taxis", taxiRoutes);
app.use("/api/playlists", playlistRoutes);

app.get("/taxis", (req, res) => {
  res.sendFile("taxis.html", { root: "public" });
});

// Root route
app.get("/", (req, res) => res.send("Taxi Ads API Running"));

export default app;

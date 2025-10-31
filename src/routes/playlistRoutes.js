import express from "express";
import {
  getAllPlaylists,
  getPlaylist,
  createPlaylist,
  deletePlaylist,
  addAdToPlaylist,
  removeAdFromPlaylist,
  updatePlaylistAds,
  getPlaylistJSON,
} from "../controllers/playlistController.js";

const router = express.Router();

router.get("/", getAllPlaylists);
router.get("/:id", getPlaylist);
router.get("/:id/json", getPlaylistJSON);
router.post("/", createPlaylist);
router.delete("/:id", deletePlaylist);
router.post("/:id/add-ad", addAdToPlaylist);
router.post("/:id/remove-ad", removeAdFromPlaylist);
router.put("/:id/ads", updatePlaylistAds);

export default router;

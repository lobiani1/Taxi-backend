import express from "express";
import {
  getTaxis,
  addTaxi,
  deleteTaxi,
  updateTaxi, // import the new function
} from "../controllers/taxiController.js";

const router = express.Router();

router.get("/", getTaxis);
router.post("/", addTaxi);
router.delete("/:id", deleteTaxi);
router.patch("/:id", updateTaxi);

export default router;

import express from "express";
import {
  getTaxis,
  addTaxi,
  deleteTaxi,
} from "../controllers/taxiController.js";

const router = express.Router();

router.get("/", getTaxis);
router.post("/", addTaxi);
router.delete("/:id", deleteTaxi);

export default router;

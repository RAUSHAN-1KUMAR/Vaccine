import express from "express";
import Vaccine from "../models/Vaccine.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const vaccines = await Vaccine.find().sort({ name: 1 });
    res.json(vaccines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const vaccine = await Vaccine.create(req.body);
    res.status(201).json(vaccine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const vaccine = await Vaccine.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!vaccine) {
      return res.status(404).json({ message: "Vaccine not found" });
    }
    res.json(vaccine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const vaccine = await Vaccine.findByIdAndDelete(req.params.id);
    if (!vaccine) {
      return res.status(404).json({ message: "Vaccine not found" });
    }
    res.json({ message: "Vaccine deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

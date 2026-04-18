import express from 'express';
import Hospital from '../models/Hospital.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET all hospitals with search filters
router.get('/', async (req, res) => {
  try {
    const { city, pincode, name } = req.query;
    const filter = {};

    if (city) filter.city = { $regex: city, $options: 'i' };
    if (pincode) filter.pincode = pincode;
    if (name) filter.name = { $regex: name, $options: 'i' };

    const hospitals = await Hospital.find(filter);
    res.json(hospitals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single hospital
router.get('/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });
    res.json(hospital);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE hospital (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const hospital = await Hospital.create(req.body);
    res.status(201).json(hospital);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE hospital (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(hospital);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE hospital (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Hospital.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hospital deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
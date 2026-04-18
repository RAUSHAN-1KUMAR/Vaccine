import express from 'express';
import Slot from '../models/Slot.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET slots by hospital and date
router.get('/', async (req, res) => {
  try {
    const { hospitalId, date } = req.query;
    const filter = {};
    if (hospitalId) filter.hospital = hospitalId;
    if (date) filter.date = date;

    const slots = await Slot.find(filter)
      .populate('vaccine', 'name price')
      .populate('hospital', 'name city');

    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE slot (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const slot = await Slot.create(req.body);
    res.status(201).json(slot);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE slot (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const slot = await Slot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(slot);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE slot (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Slot.findByIdAndDelete(req.params.id);
    res.json({ message: 'Slot deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
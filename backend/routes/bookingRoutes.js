import express from 'express';
import Booking from '../models/Booking.js';
import Slot from '../models/Slot.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// BOOK a slot (user)
router.post('/', protect, async (req, res) => {
  try {
    const { slotId } = req.body;

    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    if (slot.bookedSlots >= slot.totalSlots) {
      return res.status(400).json({ message: 'No slots available for this date' });
    }

    // Check duplicate booking
    const alreadyBooked = await Booking.findOne({
      user: req.user.id,
      slot: slotId,
      status: 'confirmed',
    });
    if (alreadyBooked) {
      return res.status(400).json({ message: 'You already booked this slot' });
    }

    // Increment booked slots
    slot.bookedSlots += 1;
    await slot.save();

    const booking = await Booking.create({
      user: req.user.id,
      slot: slotId,
      hospital: slot.hospital,
      vaccine: slot.vaccine,
      date: slot.date,
      status: 'confirmed',
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET my bookings (user)
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('hospital', 'name city address')
      .populate('vaccine', 'name price')
      .populate('slot', 'date totalSlots bookedSlots');

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CANCEL booking (user)
router.put('/cancel/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Free up the slot
    const slot = await Slot.findById(booking.slot);
    if (slot && slot.bookedSlots > 0) {
      slot.bookedSlots -= 1;
      await slot.save();
    }

    res.json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all bookings for a given day (admin)
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const { date } = req.query;
    const filter = date ? { date } : {};

    const bookings = await Booking.find(filter)
      .populate('user', 'name email')
      .populate('hospital', 'name city')
      .populate('vaccine', 'name price');

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
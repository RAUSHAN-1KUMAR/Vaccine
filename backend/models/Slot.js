import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
    },
    vaccine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vaccine',
      required: true,
    },
    date: { type: String, required: true },
    totalSlots: { type: Number, required: true },
    bookedSlots: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Slot', slotSchema);
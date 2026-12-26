import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  destination: { type: String, required: [true, 'Destination is required'], trim: true, maxlength: 120 },
  description: { type: String, required: [true, 'Description is required'], maxlength: 2000 },
  price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be more than 0'] },
  childPrice: { type: Number, required: [true, 'Child price is required'], min: [0, 'Child price cannot be negative'] },
  cancelled: { type: Boolean, default: false },
  // seats still available; bookings take from it and give back to it
  seats: {
    type: Number, required: [true, 'Seats is required'], min: [0, 'Seats cannot be negative'],
    validate: { validator: Number.isInteger, message: 'Seats must be a whole number' },
  },
  startDate: { type: Date, required: [true, 'Start date is required'] },
  durationDays: { type: Number, required: [true, 'Duration is required'], min: [0.5, 'Duration is too short'] },
  imageUrl: { type: String, trim: true, match: [/^https?:\/\//, 'Image URL must start with http'] },
}, { timestamps: true, toJSON: { virtuals: true } });

// "full" follows from the seat count, so only cancellation is stored
packageSchema.virtual('status').get(function () {
  if (this.cancelled) return 'cancelled';
  return this.seats === 0 ? 'full' : 'available';
});

export default mongoose.model('Package', packageSchema);

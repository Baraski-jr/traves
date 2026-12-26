import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  adults: {
    type: Number, required: [true, 'Number of adults is required'],
    min: [1, 'At least 1 adult'], max: [20, 'At most 20 adults'],
    validate: { validator: Number.isInteger, message: 'Adults must be a whole number' },
  },
  children: {
    type: Number, default: 0, min: [0, 'Children cannot be negative'], max: [19, 'At most 19 children'],
    validate: { validator: Number.isInteger, message: 'Children must be a whole number' },
  },
  phone: {
    type: String, required: [true, 'Phone number is required'], trim: true,
    match: [/^\+?[0-9 ]{7,20}$/, 'Enter a valid phone number'],
  },
  // prices at the time of booking
  adultPrice: { type: Number, required: true },
  childPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' },
}, { timestamps: true, toJSON: { virtuals: true } });

bookingSchema.virtual('travellers').get(function () {
  return this.adults + this.children;
});

bookingSchema.virtual('total').get(function () {
  return this.adults * this.adultPrice + this.children * this.childPrice;
});

bookingSchema.pre('validate', function () {
  if (this.travellers > 20) this.invalidate('adults', 'At most 20 travellers per booking');
});

export default mongoose.model('Booking', bookingSchema);

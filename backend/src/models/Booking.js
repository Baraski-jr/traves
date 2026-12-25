import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  travellers: {
    type: Number, required: [true, 'Number of travellers is required'],
    min: [1, 'At least 1 traveller'], max: [20, 'At most 20 travellers'],
    validate: { validator: Number.isInteger, message: 'Travellers must be a whole number' },
  },
  phone: {
    type: String, required: [true, 'Phone number is required'], trim: true,
    match: [/^\+?[0-9 ]{7,20}$/, 'Enter a valid phone number'],
  },
  pricePerPerson: { type: Number, required: true }, // price at the time of booking
  status: { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' },
}, { timestamps: true, toJSON: { virtuals: true } });

bookingSchema.virtual('total').get(function () {
  return this.travellers * this.pricePerPerson;
});

export default mongoose.model('Booking', bookingSchema);

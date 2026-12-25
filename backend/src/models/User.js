import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
  email: {
    type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
  },
  password: { type: String, required: true, select: false }, // bcrypt hash
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
}, { timestamps: true });

userSchema.set('toJSON', { transform: (doc, ret) => { delete ret.password; return ret; } });

export default mongoose.model('User', userSchema);

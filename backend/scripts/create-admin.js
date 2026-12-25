import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters)');
}
await mongoose.connect(MONGODB_URI);
await User.findOneAndUpdate(
  { email: ADMIN_EMAIL.toLowerCase() },
  { name: 'Admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'admin' },
  { upsert: true },
);
console.log('Admin account ready');
await mongoose.disconnect();

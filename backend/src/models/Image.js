import mongoose from 'mongoose';

// uploaded tour photos; a package points to one through its imageUrl
const imageSchema = new mongoose.Schema({
  data: { type: Buffer, required: true },
  type: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('Image', imageSchema);

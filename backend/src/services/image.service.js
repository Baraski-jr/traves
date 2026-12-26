import Image from '../models/Image.js';
import { HttpError } from '../utils.js';

export const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// ponytail: photos live in MongoDB and replaced ones are never removed; move to file storage if it fills up
export function create(data, type) {
  if (!Buffer.isBuffer(data) || !data.length) throw new HttpError(400, 'Send a JPEG, PNG or WebP image');
  return Image.create({ data, type });
}

export async function get(id) {
  const image = await Image.findById(id);
  if (!image) throw new HttpError(404, 'Image not found');
  return image;
}

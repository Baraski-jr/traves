import { api } from './api.js';

// phone photos are large, so shrink to a small JPEG before sending
export async function uploadImage(file) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('That file could not be read as a picture. Use a JPEG, PNG or WebP.');
  });
  const scale = Math.min(1, 1600 / bitmap.width);
  const canvas = Object.assign(document.createElement('canvas'), {
    width: Math.round(bitmap.width * scale),
    height: Math.round(bitmap.height * scale),
  });
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  const { url } = await api('/api/images', { method: 'POST', body: blob });
  return url;
}

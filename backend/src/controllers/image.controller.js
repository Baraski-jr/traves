import * as images from '../services/image.service.js';

export const create = async (req, res) => {
  const image = await images.create(req.body, req.get('content-type'));
  res.status(201).json({ url: `${req.protocol}://${req.get('host')}/api/images/${image._id}` });
};

export const get = async (req, res) => {
  const image = await images.get(req.params.id);
  res.set({ 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
  res.type(image.type).send(image.data);
};

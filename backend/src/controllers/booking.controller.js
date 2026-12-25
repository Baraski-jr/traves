import * as bookings from '../services/booking.service.js';

export const list = async (req, res) => res.json(await bookings.list(req.user, req.query));
export const get = async (req, res) => res.json(await bookings.get(req.params.id, req.user));
export const create = async (req, res) => res.status(201).json(await bookings.create(req.user, req.body));
export const update = async (req, res) => res.json(await bookings.update(req.params.id, req.user, req.body));
export const setStatus = async (req, res) => res.json(await bookings.setStatus(req.params.id, req.body?.status));
export const remove = async (req, res) => {
  await bookings.remove(req.params.id, req.user);
  res.status(204).end();
};

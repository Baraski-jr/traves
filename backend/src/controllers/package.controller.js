import * as packages from '../services/package.service.js';

export const list = async (req, res) => res.json(await packages.list(req.query));
export const get = async (req, res) => res.json(await packages.get(req.params.id));
export const create = async (req, res) => res.status(201).json(await packages.create(req.body));
export const update = async (req, res) => res.json(await packages.update(req.params.id, req.body));
export const remove = async (req, res) => {
  await packages.remove(req.params.id);
  res.status(204).end();
};

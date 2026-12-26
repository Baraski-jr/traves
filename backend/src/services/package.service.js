import Package from '../models/Package.js';
import Booking from '../models/Booking.js';
import { HttpError, escapeRegex, pick, paging, paged } from '../utils.js';

const FIELDS = ['title', 'destination', 'description', 'price', 'childPrice', 'cancelled', 'seats', 'startDate', 'durationDays', 'imageUrl'];

const SORTS = {
  dateAsc: { startDate: 1, _id: 1 },
  priceAsc: { price: 1, _id: 1 },
  priceDesc: { price: -1, _id: 1 },
};
const STATUSES = {
  available: { cancelled: { $ne: true }, seats: { $gt: 0 } },
  full: { cancelled: { $ne: true }, seats: 0 },
  cancelled: { cancelled: true },
};

export async function list(query) {
  const filter = {};
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ title: rx }, { destination: rx }];
  }
  if (Number(query.maxPrice) > 0) filter.price = { $lte: Number(query.maxPrice) };
  if (query.from && !Number.isNaN(Date.parse(query.from))) filter.startDate = { $gte: new Date(query.from) };

  if (Object.hasOwn(STATUSES, query.status)) Object.assign(filter, STATUSES[query.status]);
  const sort = Object.hasOwn(SORTS, query.sort) ? SORTS[query.sort] : SORTS.dateAsc;

  const p = paging(query);
  const [items, total] = await Promise.all([
    Package.find(filter).sort(sort).skip(p.skip).limit(p.limit),
    Package.countDocuments(filter),
  ]);
  return paged(items, total, p);
}

export async function get(id) {
  const pkg = await Package.findById(id);
  if (!pkg) throw new HttpError(404, 'Package not found');
  return pkg;
}

export const create = (body) => Package.create(pick(body, FIELDS));

export async function update(id, body) {
  const pkg = await get(id);
  pkg.set(pick(body, FIELDS));
  return pkg.save(); // save() writes only the changed fields, so untouched seats are not overwritten
}

export async function remove(id) {
  const pkg = await get(id);
  // ponytail: check then delete; a booking made in between is left orphaned. Use a transaction if that matters.
  if (await Booking.exists({ package: pkg._id, status: { $ne: 'rejected' } })) {
    throw new HttpError(409, 'This package has bookings. Delete or reject them first.');
  }
  await Booking.deleteMany({ package: pkg._id });
  await pkg.deleteOne();
}

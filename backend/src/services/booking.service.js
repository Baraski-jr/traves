import Booking from '../models/Booking.js';
import Package from '../models/Package.js';
import User from '../models/User.js';
import { HttpError, escapeRegex, pick, paging, paged } from '../utils.js';

const populate = [
  { path: 'package', select: 'title destination startDate price childPrice cancelled seats imageUrl' },
  { path: 'customer', select: 'name email' },
];

// Atomic: the filter and the decrement are one operation, so seats cannot be oversold.
async function takeSeats(packageId, count) {
  const pkg = await Package.findOneAndUpdate(
    { _id: packageId, cancelled: { $ne: true }, seats: { $gte: count } },
    { $inc: { seats: -count } },
  );
  if (!pkg) throw new HttpError(409, 'Not enough seats left, or the tour is cancelled');
}

const giveSeats = (packageId, count) => Package.updateOne({ _id: packageId }, { $inc: { seats: count } });

async function find(id, user) {
  const booking = await Booking.findById(id);
  // same 404 for "missing" and "someone else's", so ids cannot be probed
  if (!booking || (user.role !== 'admin' && !booking.customer.equals(user._id))) {
    throw new HttpError(404, 'Booking not found');
  }
  return booking;
}

export async function list(user, query) {
  const filter = user.role === 'admin' ? {} : { customer: user._id };
  if (['pending', 'confirmed', 'rejected'].includes(query.status)) filter.status = query.status;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    const [packages, customers] = await Promise.all([
      Package.find({ title: rx }).distinct('_id'),
      user.role === 'admin' ? User.find({ name: rx }).distinct('_id') : [],
    ]);
    filter.$or = [{ package: { $in: packages } }, { customer: { $in: customers } }];
  }
  const p = paging(query);
  const [items, total] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1, _id: -1 }).skip(p.skip).limit(p.limit).populate(populate),
    Booking.countDocuments(filter),
  ]);
  return paged(items, total, p);
}

export const get = async (id, user) => (await find(id, user)).populate(populate);

export async function create(user, body = {}) {
  const pkg = await Package.findById(body.packageId);
  if (!pkg) throw new HttpError(404, 'Package not found');
  if (pkg.cancelled) throw new HttpError(409, 'This tour has been cancelled');
  if (pkg.startDate < new Date()) throw new HttpError(409, 'This tour has already started');

  const booking = new Booking({
    ...pick(body, ['adults', 'children', 'phone']),
    package: pkg._id,
    customer: user._id,
    adultPrice: pkg.price,
    childPrice: pkg.childPrice,
  });
  await booking.validate();
  await takeSeats(pkg._id, booking.travellers);
  try {
    await booking.save();
  } catch (err) {
    await giveSeats(pkg._id, booking.travellers);
    throw err;
  }
  return booking.populate(populate);
}

export async function update(id, user, body) {
  const booking = await find(id, user);
  if (booking.status !== 'pending') throw new HttpError(409, 'Only pending bookings can be edited');

  const { adults, children, travellers: before } = booking;
  booking.set(pick(body, ['adults', 'children', 'phone']));
  await booking.validate();
  const extra = booking.travellers - before;
  if (extra > 0) await takeSeats(booking.package, extra);

  // only applies if nobody changed the booking since we read it
  const saved = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'pending', adults, children },
    { adults: booking.adults, children: booking.children, phone: booking.phone },
    { returnDocument: 'after' },
  );
  if (!saved) {
    if (extra > 0) await giveSeats(booking.package, extra);
    throw new HttpError(409, 'Booking changed, reload and try again');
  }
  if (extra < 0) await giveSeats(booking.package, -extra);
  return saved.populate(populate);
}

export async function setStatus(id, status) {
  if (!['confirmed', 'rejected'].includes(status)) {
    throw new HttpError(400, 'Status must be confirmed or rejected');
  }
  if (status === 'confirmed') {
    const current = await Booking.findById(id).populate('package', 'cancelled');
    if (current?.package?.cancelled) throw new HttpError(409, 'This tour has been cancelled');
  }
  const booking = await Booking.findOneAndUpdate(
    { _id: id, status: 'pending' }, { status }, { returnDocument: 'after' },
  );
  if (!booking) {
    if (!(await Booking.exists({ _id: id }))) throw new HttpError(404, 'Booking not found');
    throw new HttpError(409, 'Booking is no longer pending');
  }
  if (status === 'rejected') await giveSeats(booking.package, booking.travellers);
  return booking.populate(populate);
}

// customers cancel their own, admins delete any
export async function remove(id, user) {
  await find(id, user);
  const gone = await Booking.findByIdAndDelete(id);
  if (gone && gone.status !== 'rejected') await giveSeats(gone.package, gone.travellers);
}

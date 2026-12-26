import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

const uri = process.env.TEST_MONGODB_URI || process.env.MONGODB_URI;
process.env.JWT_SECRET ||= 'test-only-secret';

let server, base;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

before(async () => {
  if (!uri) return;
  const { default: app } = await import('../src/app.js');
  // always a throwaway database, never the one named in the URI
  await mongoose.connect(uri, { dbName: `travel_test_${process.pid}` });
  await mongoose.syncIndexes();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!uri) return;
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

test('auth, roles, CRUD and seat accounting', { skip: !uri && 'set MONGODB_URI to run' }, async () => {
  const register = (name) => call('POST', '/api/auth/register', {
    body: { name, email: `${name}@example.com`, password: 'password123', role: 'admin' },
  });
  const ann = (await register('ann')).data;
  const bob = (await register('bob')).data;
  assert.equal(ann.user.role, 'customer', 'role from the request is ignored');
  assert.equal(ann.user.password, undefined);
  assert.equal((await register('ann')).status, 409);
  assert.equal((await call('POST', '/api/auth/login', { body: { email: { $ne: null }, password: 'x' } })).status, 401);

  const { default: User } = await import('../src/models/User.js');
  await User.updateOne({ email: 'bob@example.com' }, { role: 'admin' });
  const admin = bob.token;
  const cust = ann.token;
  const other = (await register('cat')).data.token;

  const body = {
    title: 'Island trip', destination: 'Kunta Kinteh', description: 'A day out',
    price: 2500, childPrice: 1000, seats: 5, startDate: '2030-01-16', durationDays: 1,
  };
  assert.equal((await call('POST', '/api/packages', { body })).status, 401);
  assert.equal((await call('POST', '/api/packages', { token: cust, body })).status, 403);
  assert.equal((await call('POST', '/api/packages', { token: admin, body: { ...body, price: 0 } })).status, 400);
  const pkg = (await call('POST', '/api/packages', { token: admin, body })).data;

  const upload = (token, type, bytes) => fetch(`${base}/api/images`, {
    method: 'POST', headers: { 'content-type': type, authorization: `Bearer ${token}` }, body: bytes,
  });
  const bytes = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  assert.equal((await upload(cust, 'image/jpeg', bytes)).status, 403);
  assert.equal((await upload(admin, 'text/html', '<p>')).status, 400);
  assert.equal((await upload(admin, 'image/jpeg', Buffer.alloc(3 * 1024 * 1024))).status, 413);
  const saved = await upload(admin, 'image/jpeg', bytes);
  assert.equal(saved.status, 201);
  const photo = await fetch((await saved.json()).url);
  assert.equal(photo.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual(Buffer.from(await photo.arrayBuffer()), bytes);
  const seats = async () => (await call('GET', `/api/packages/${pkg._id}`)).data.seats;

  assert.equal((await call('GET', '/api/packages?q=island&maxPrice=3000')).data.total, 1);
  assert.equal((await call('GET', '/api/packages?q=(')).status, 200);
  assert.equal((await call('GET', '/api/packages/nope')).status, 400);
  assert.equal((await call('PUT', `/api/packages/${pkg._id}`, { token: admin, body: { title: 'Fort trip' } })).data.title, 'Fort trip');

  const book = (adults, token = cust, children = 0) =>
    call('POST', '/api/bookings', { token, body: { packageId: pkg._id, adults, children, phone: '+220 1234567' } });

  // two 3-seat requests for 5 seats: only one may win
  const race = await Promise.all([book(3), book(3)]);
  assert.deepEqual(race.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await seats(), 2);
  const booking = race.find((r) => r.status === 201).data;
  assert.equal(booking.total, 7500);
  const url = `/api/bookings/${booking._id}`;

  assert.equal((await call('GET', url, { token: other })).status, 404);
  assert.equal((await call('DELETE', url, { token: other })).status, 404);
  assert.equal((await call('GET', '/api/bookings', { token: other })).data.total, 0);
  assert.equal((await call('GET', '/api/bookings?q=ann', { token: admin })).data.total, 1);

  assert.equal((await call('PUT', url, { token: cust, body: { adults: 9 } })).status, 409);
  assert.equal((await call('PUT', url, { token: cust, body: { adults: 1 } })).status, 200);
  assert.equal(await seats(), 4);
  const family = (await call('PUT', url, { token: cust, body: { adults: 1, children: 2 } })).data;
  assert.equal(family.total, 2500 + 2 * 1000);
  assert.equal(family.travellers, 3);
  assert.equal(await seats(), 2, 'children take seats too');
  await call('PUT', url, { token: cust, body: { children: 0 } });
  assert.equal(await seats(), 4);

  assert.equal((await call('DELETE', `/api/packages/${pkg._id}`, { token: admin })).status, 409);
  assert.equal((await call('PATCH', `${url}/status`, { token: cust, body: { status: 'confirmed' } })).status, 403);
  assert.equal((await call('PATCH', `${url}/status`, { token: admin, body: { status: 'rejected' } })).status, 200);
  assert.equal(await seats(), 5);
  assert.equal((await call('PATCH', `${url}/status`, { token: admin, body: { status: 'confirmed' } })).status, 409);
  assert.equal((await call('DELETE', url, { token: admin })).status, 204);
  assert.equal(await seats(), 5, 'deleting a rejected booking returns nothing');

  const second = (await book(2)).data;
  assert.equal((await call('DELETE', `/api/bookings/${second._id}`, { token: cust })).status, 204);
  assert.equal(await seats(), 5);

  // status and sorting
  const list = async (query) => (await call('GET', `/api/packages?${query}`)).data.items.map((p) => p.title);
  const cheap = (await call('POST', '/api/packages', {
    token: admin, body: { ...body, title: 'Cheap trip', price: 100, seats: 0, startDate: '2031-01-01' },
  })).data;
  assert.equal(cheap.status, 'full');
  assert.deepEqual(await list('sort=priceAsc'), ['Cheap trip', 'Fort trip']);
  assert.deepEqual(await list('sort=priceDesc'), ['Fort trip', 'Cheap trip']);
  assert.deepEqual(await list('sort=__proto__&status=constructor'), ['Fort trip', 'Cheap trip']);
  assert.deepEqual(await list('status=full'), ['Cheap trip']);
  assert.deepEqual(await list('status=available'), ['Fort trip']);

  const third = (await book(1)).data;
  const off = await call('PUT', `/api/packages/${pkg._id}`, { token: admin, body: { cancelled: true } });
  assert.equal(off.data.status, 'cancelled');
  assert.equal((await book(1)).status, 409);
  const thirdUrl = `/api/bookings/${third._id}`;
  assert.equal((await call('PUT', thirdUrl, { token: cust, body: { adults: 2 } })).status, 409);
  assert.equal((await call('PATCH', `${thirdUrl}/status`, { token: admin, body: { status: 'confirmed' } })).status, 409);
  assert.equal((await call('PATCH', `${thirdUrl}/status`, { token: admin, body: { status: 'rejected' } })).status, 200);
  assert.equal((await call('DELETE', `/api/packages/${pkg._id}`, { token: admin })).status, 204);
});

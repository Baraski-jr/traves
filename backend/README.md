# Travel agency API

Express 5, Mongoose, JWT, bcrypt. Routes call controllers, controllers call services.

## Run locally
1. `cp .env.example .env` and fill in `MONGODB_URI` (Atlas) and `JWT_SECRET`.
2. `npm install`
3. `npm run create-admin`
4. `npm run dev` (http://localhost:5000)

`npm test` runs against a temporary `travel_test_*` database on the same cluster, then drops it.

On a host (Render, Railway): start with `npm start` and set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (the Netlify URL, no trailing slash).

## Endpoints
Send `Authorization: Bearer <token>` where a role is needed. Lists take `page` and `limit` and return `{ items, total, page, pages }`.

| Method | Path | Who | Notes |
|---|---|---|---|
| POST | /api/auth/register | anyone | name, email, password; returns token and user |
| POST | /api/auth/login | anyone | email, password |
| GET | /api/packages | anyone | `q`, `maxPrice`, `from`, `status` (available, full, cancelled), `sort` (dateAsc, priceAsc, priceDesc) |
| GET | /api/packages/:id | anyone | |
| POST | /api/packages | admin | |
| PUT | /api/packages/:id | admin | `cancelled: true` cancels the tour |
| DELETE | /api/packages/:id | admin | refused while it has pending or confirmed bookings |
| GET | /api/bookings | logged in | own (customer) or all (admin); `q`, `status` |
| GET | /api/bookings/:id | owner or admin | |
| POST | /api/bookings | customer | packageId, adults, children, phone |
| PUT | /api/bookings/:id | owner | adults, children, phone; pending only |
| PATCH | /api/bookings/:id/status | admin | confirmed or rejected; pending only |
| DELETE | /api/bookings/:id | owner or admin | returns the seats |

## Models
- **User:** name, email (unique), password (bcrypt hash), role (`customer` or `admin`)
- **Package:** title, destination, description, price (adult), childPrice, cancelled, seats (still available), startDate, durationDays, imageUrl
- **Booking:** package (ref Package), customer (ref User), adults, children, phone, adultPrice, childPrice, status (`pending`, `confirmed`, `rejected`); `travellers` and `total` are computed; a package's `status` is computed

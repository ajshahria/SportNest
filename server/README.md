# SportNest API

REST API for **SportNest**, a platform for booking sports facilities by the hour.

- **Purpose:** let players find and book turfs, courts, pool lanes and nets, and let owners manage their listings.
- **Live site:** https://sportnest-dhaka.vercel.app
- **Client:** [`../client`](../client)

## Features

- Email and password accounts and Google login with [Better Auth](https://better-auth.com)
- JWT in an HTTPOnly cookie, checked by middleware on every private route
- Facility CRUD. Only the owner can update or delete a listing
- Search by name (`$regex`) and filter by sport (`$in`)
- Bookings priced on the server, with live availability for every hour
- Owners accept or decline bookings at their own facilities. Declining frees the hour
- No double bookings: a unique database index rejects a second booking of the same hour, even when two arrive together
- Image uploads forwarded to imgbb, so the key never reaches the browser
- 152 automated tests against a real MongoDB

## Run it locally

You need Node 22.9 or later. This starts the API with its own local database and sample data:

```bash
npm install
npm run dev:local
```

The API is on http://localhost:5000. The sample facilities belong to `owner@sportnest.example`. The local
password is set in `scripts/dev-local.js`. Data is kept in `.local-db`; delete that folder to start fresh.

To use MongoDB Atlas instead, copy `.env.example` to `.env`, fill it in, then:

```bash
npm run seed   # optional sample data, only into an empty database
npm run dev
```

Run the tests with `npm test`.

## API

| Method | Path | Who |
|---|---|---|
| `*` | `/api/auth/*` | Better Auth: sign up, log in, session, Google |
| `POST` | `/api/jwt` | logged-in users: get the API token cookie |
| `DELETE` | `/api/jwt` | anyone: clear the cookie |
| `GET` | `/api/facilities?search=&type=Football,Tennis&featured=true` | public |
| `GET` | `/api/facilities/sports` | public: count and lowest price per sport |
| `GET` | `/api/facilities/mine` | token |
| `GET` | `/api/facilities/:id` | token |
| `GET` | `/api/facilities/:id/availability?date=2026-01-31` | token |
| `POST` | `/api/facilities` | token |
| `PUT` `DELETE` | `/api/facilities/:id` | token, owner only |
| `GET` `POST` | `/api/bookings` | token, own bookings |
| `PATCH` | `/api/bookings/:id/cancel` | token, own bookings, before the start |
| `GET` | `/api/bookings/received` | token, bookings at your own facilities |
| `PATCH` | `/api/bookings/:id/confirm`, `/api/bookings/:id/decline` | token, facility owner only, before the start |
| `GET` | `/api/facilities/:id/reviews` | token, first names only |
| `GET` | `/api/reviews/mine` | token, your finished games and the reviews you left |
| `POST` | `/api/reviews` | token, your own finished booking, once per facility |
| `PUT` `DELETE` | `/api/reviews/:id` | token, your own review |
| `POST` | `/api/uploads` | token, JPG, PNG or WebP up to 4 MB |

## Database

**facilities:** `name`, `facility_type`, `image`, `location`, `price_per_hour`, `capacity`, `available_slots`,
`description`, `owner_email`, `booking_count`, `created_at`

**bookings:** `facility_id`, `facility_name`, `facility_type`, `facility_image`, `facility_location`, `user_email`,
`booking_date`, `time_slot`, `slots`, `hours`, `total_price`, `status`, `created_at`

**reviews:** `facility_id`, `user_email`, `rating`, `comment`, `created_at`. One per player and facility.

A booking is `pending` until the owner makes it `confirmed` or `declined`, and the player can make it `cancelled`. Pending
and confirmed bookings hold their hours. A booking the owner never answers still goes ahead.

A slot is one hour, stored by its start (`"18:00"`). Dates and times follow Asia/Dhaka.

**Demo accounts:** `POST /api/demo` creates one. Everything it owns carries `demo_expires_at`, which MongoDB TTL
indexes use to delete it, and its facilities, bookings and reviews also carry `demo_user`, which hides them from everyone else.
Demo accounts can't book real venues or upload images.

## Deploy to Vercel

1. In MongoDB Atlas, create a database user and allow access from anywhere (`0.0.0.0/0`), because Vercel has no fixed address.
2. Import the repository in Vercel and set the root directory to `server`. It detects Express.
3. Add the variables from `.env.example`. `CLIENT_URL` is the address of the **client**, without a trailing slash.
4. For Google login, add `<CLIENT_URL>/api/auth/callback/google` as an authorised redirect URI in Google Cloud Console.
5. Put this server's address in the client's `vercel.json`.
6. `regions` in `vercel.json` runs the API in Mumbai (`bom1`), next to the database. If your database is elsewhere, change it to match.

## NPM packages

`express`, `mongodb`, `better-auth`, `@better-auth/mongo-adapter`, `jsonwebtoken`, `cookie-parser`, `cors`,
`helmet`, `zod`. For development: `vitest`, `supertest`, `mongodb-memory-server`.

Sample photos are from [Unsplash](https://unsplash.com/license).

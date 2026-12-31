# SportNest

Book football turfs, badminton courts, swimming lanes, tennis courts, basketball courts and cricket nets in Dhaka, by the hour.

**Live site:** https://sportnest-dhaka.vercel.app

**Try it without signing up:** click **Try the demo** on the home or login page. You get a private account with sample facilities and booking requests to accept or decline. Only you can see it, and it is deleted after 24 hours.

![SportNest home page](docs/home.png)

## Purpose

Players see which hours are free and book them in a few clicks. Owners list their facility and manage it themselves.

## Features

**For players**
- Search by name and filter by one or more sports
- See free, booked and past hours for any date, and book several hours in a row
- View bookings and cancel any time before the start
- Rate a place from 1 to 5 stars after playing there, and edit or delete the review

**For owners**
- List a facility with a photo, price, capacity and opening hours
- Update or delete it. Only the owner can
- See who booked, then accept or decline each request

**For everyone**
- Log in with email and password or with Google
- Light and dark theme, on phone, tablet and desktop

![All facilities, with search and filters](docs/facilities.png)

## Built with

| Part | Technology |
|---|---|
| Client | React 19, Vite, React Router, Tailwind CSS 4, TanStack Query, React Hook Form, Framer Motion |
| Server | Node.js, Express 5, MongoDB, Better Auth, JSON Web Token, Zod |
| Tests | Vitest, Supertest, an in-memory MongoDB |
| Hosting | Vercel, MongoDB Atlas, imgbb for photos |

## Folder structure

```
SportNest/
├── client/                  React website
│   ├── public/              Favicon
│   ├── src/
│   │   ├── components/      Reusable parts: header, cards, booking form, dialogs
│   │   ├── lib/             API calls, data hooks, dates, prices, validation
│   │   ├── pages/           One file per page
│   │   │   └── home/        Sections of the home page
│   │   ├── index.css        Theme colours and shared styles
│   │   ├── main.jsx         Starts the app
│   │   └── router.jsx       Page addresses, public and private
│   ├── vercel.json          Sends /api requests to the server
│   └── vite.config.js
├── server/                  REST API
│   ├── scripts/             Sample data and the local database
│   ├── src/
│   │   ├── lib/             Database, login, validation, time slots
│   │   ├── middleware/      Token check and error handling
│   │   ├── routes/          Facilities, bookings, reviews, demo, uploads, JWT
│   │   ├── app.js           The Express app
│   │   ├── config.js        Reads the environment variables
│   │   └── index.js         Starts the server locally
│   ├── tests/               API tests
│   └── .env.example         Settings the server needs
├── docs/                    Screenshots
└── README.md
```

## How it works

```
Browser ──> client address ──/api──> Express API ──> MongoDB
```

- **No double bookings.** A unique database index rejects a second booking of the same hour, even when two people book at once.
- **Safe login.** The API token is in an HTTPOnly cookie that scripts on the page can't read. The browser only talks to the client's address, so login also works in browsers that block third-party cookies.
- **Honest ratings.** Only players whose booking has ended can leave a review, once per facility. Averages are counted from the reviews on every read.
- **Prices come from the server,** so they can't be changed in the browser.

## Run it locally

You need Node 22.9 or later. No database or accounts are needed.

```bash
git clone https://github.com/ajshahria/SportNest.git
cd SportNest
npm --prefix server install
npm --prefix client install
```

Then use two terminals:

```bash
npm --prefix server run dev:local   # API and a local database, http://localhost:5000
npm --prefix client run dev         # website, http://localhost:3000
```

Run the API tests with `npm --prefix server test`.

## Environment variables

Only needed on the server, and only with your own database. Copy `server/.env.example` to `server/.env`.

| Name | Needed | What it is |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string |
| `CLIENT_URL` | yes | Address of the website |
| `BETTER_AUTH_SECRET`, `JWT_SECRET` | yes | Two different long random strings |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no | Google login |
| `IMGBB_API_KEY` | no | Photo uploads |

## NPM packages

- **Client:** `react`, `react-dom`, `react-router`, `better-auth`, `@tanstack/react-query`, `react-hook-form`, `motion`, `sonner`, `lucide-react`, `@fontsource-variable/archivo`, `tailwindcss`, `vite`
- **Server:** `express`, `mongodb`, `better-auth`, `@better-auth/mongo-adapter`, `jsonwebtoken`, `cookie-parser`, `cors`, `helmet`, `zod`

## More detail

- [Client README](client/README.md): how login works and how to deploy the website
- [Server README](server/README.md): every API endpoint, the database fields and how to deploy the API

Sample photos are from [Unsplash](https://unsplash.com/license).

# SportNest

Book football turfs, badminton courts, swimming lanes, tennis courts, basketball courts and cricket nets by the hour.

- **Purpose:** players see which hours are free and book them. Owners list a facility and manage it themselves.
- **Live URL:** https://sportnest-dhaka.vercel.app
- **Server:** [`../server`](../server)

## Features

- **A court for every sport.** The hero lays out the court of the sport you pick, drawn from its official dimensions
- **Search and filter** by name and by one or more sports. The URL keeps your search, so you can share it
- **Live availability.** Free, booked and past hours for any date, with bookings of several hours in a row
- **My bookings** with cancellation up to the start time
- **List your own facility** with an image upload, price, capacity and opening hours, then update or delete it
- **Reviews.** Players rate a place after their game ends. Cards and details pages show the average
- **Booking requests.** Owners see who booked, then accept or decline. The hour stays held until they answer
- **Accounts** with email and password or Google. Private pages survive a reload, and login returns you to where you were
- **Light and dark theme**, and motion that respects the reduced-motion setting
- Works on phones, tablets and desktops, and with a keyboard

## Run it locally

You need Node 22.9 or later, and the SportNest server running on http://localhost:5000.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Other commands: `npm run build`, `npm run preview`, `npm run lint`.

## How login works

The browser only talks to the client's own address. Vite (locally) and `vercel.json` (live) forward `/api` to the
server. That keeps the login cookies first-party, so they also work in Safari, and no CORS setup is needed in the browser.

## Deploy to Vercel

1. Deploy the server first and note its address.
2. In `vercel.json`, replace `sportnest-server-eosin.vercel.app` with that address.
3. Import the repository in Vercel and set the root directory to `client`. It detects Vite, and no environment variables are needed.
4. Set `CLIENT_URL` on the server to this site's address and redeploy the server.

Before you publish, put your own contact details and social links at the top of `src/components/Footer.jsx`.

## NPM packages

`react`, `react-dom`, `react-router`, `better-auth`, `@tanstack/react-query`, `react-hook-form`, `motion` (Framer Motion),
`sonner`, `lucide-react`, `@fontsource-variable/archivo`. For development: `vite`, `@vitejs/plugin-react`,
`tailwindcss`, `@tailwindcss/vite`, `eslint`, `eslint-plugin-react-hooks`, `prettier`.

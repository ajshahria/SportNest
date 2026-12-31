# SportNest

Book football turfs, badminton courts, swimming lanes, tennis courts, basketball courts and cricket nets by the hour.

- **Purpose:** players see which hours are free and book them. Owners list a facility and manage it themselves.
- **Live URL:** https://sportnest-dhaka.vercel.app

| Folder | What it is |
|---|---|
| [`client/`](client) | React website: features, packages and setup are in [its README](client/README.md) |
| [`server/`](server) | Express and MongoDB API: features, endpoints and setup are in [its README](server/README.md) |

## Run it locally

You need Node 22.9 or later. No database or accounts are needed.

```bash
npm --prefix server install
npm --prefix client install
npm --prefix server run dev:local   # API and a local database on http://localhost:5000
npm --prefix client run dev         # website on http://localhost:3000, in a second terminal
```

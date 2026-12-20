# valoVault
# ValoVault

A full-stack MERN app for VALORANT players: a shared **Lineup Vault** for utility lineups and a private **Match Journal** with a stats dashboard.

**Demo video:** <link>

## Problem it solves
Players forget or lose utility lineups, and manual match tracking is scattered across notes and screenshots. ValoVault keeps both in one place.

## Features
- Register and login with JWT authentication
- Lineups: create, browse, edit and delete (owner only), favorite
- Filter lineups by map, agent, side and site
- Match journal: log, edit, delete and filter matches (private per user)
- Dashboard: win rate, K/D, average ACS, headshot %, charts by agent and map
- Server and client validation with consistent JSON error responses

## Technologies used
MongoDB (local) · Express.js · React (Vite) · Node.js · Mongoose · JWT · bcryptjs · express-validator · Recharts · Axios · React Router · Jest + Supertest

## Application architecture
```mermaid
flowchart LR
  A[React client] -->|Axios + JWT| B[Express REST API]
  B --> C[Middleware: auth, validation]
  C --> D[Controllers]
  D --> E[Mongoose models]
  E --> F[(MongoDB local)]
```

```
server/  config, models, controllers, routes, middleware, utils, tests, seed.js
client/  src/api, components, context, pages
```

## API endpoints
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Log in |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/lineups | No | List and filter lineups |
| GET | /api/lineups/:id | No | One lineup |
| POST | /api/lineups | Yes | Create |
| PUT | /api/lineups/:id | Owner | Update |
| DELETE | /api/lineups/:id | Owner | Delete |
| POST | /api/lineups/:id/favorite | Yes | Toggle favorite |
| GET, POST | /api/matches | Yes | List, create matches |
| GET, PUT, DELETE | /api/matches/:id | Yes | One match |
| GET | /api/matches/stats | Yes | Dashboard stats |

## Setup and installation
Requirements: Node.js (LTS), Git, and **MongoDB Community Server running locally** on port 27017 (MongoDB Compass optional).

1. `git clone https://github.com/<your-username>/valovault.git`
2. `cd valovault/server`, then `npm install`
3. Copy `.env.example` to `.env` (the defaults work for local MongoDB; set your own `JWT_SECRET`)
4. `cd ../client`, then `npm install`
5. Copy `client/.env.example` to `client/.env`

## Running the application
1. Make sure the MongoDB service is running.
2. Terminal 1: `cd server && npm run dev` (API on http://localhost:5000)
3. Terminal 2: `cd client && npm run dev` (app on http://localhost:5173)
4. Optional demo data: `cd server && npm run seed`, then log in with `demo@valovault.com` / `demo123`. (The seed script clears the `valovault` database first.)
5. Tests: `cd server && npm test`

## Screenshots
![Lineups](screenshots/lineups.png)
![Add lineup](screenshots/add-lineup.png)
![Matches](screenshots/matches.png)
![Dashboard](screenshots/dashboard.png)
![Database in Compass](screenshots/compass.png)
![Tests passing](screenshots/tests.png)

## Testing
See [TESTING.md](TESTING.md). Automated API tests (Jest + Supertest) and a manual workflow checklist. Bugs found and fixed are in [BUGS.md](BUGS.md).

## AI development experience (Code0)
<2-3 honest sentences: what Code0 was good at, where it was wrong or needed correcting, how you checked its output.>

## Code0 tasks
| # | Task | How Code0 helped | What I verified independently | Outcome |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

Full details: [CODE0_LOG.md](CODE0_LOG.md)

## Known limitations
- Lineup media is a link only (no file uploads)
- No pagination on lists
- No password reset or refresh tokens
- Match data is entered manually (no Riot API integration)
- Map and agent lists are hardcoded and need manual updates
- Not deployed; requires a local MongoDB to run
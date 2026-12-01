# Gladiator's Ascent API

The NestJS API uses PostgreSQL and Prisma ORM 7.10.1. Use Node.js 24 LTS for the fullstack project.

## Setup

From `backend/`, run `npm ci`. Keep your existing `.env`, or use `.env.example` as a template for a new one:

- `DATABASE_URL`: connection string for your PostgreSQL database.
- `JWT_SECRET`: required random secret. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and put the result in `.env`. Do not share or commit it. Changing it invalidates issued tokens.
- `FRONTEND_ORIGIN`: optional allowed browser origin; defaults to `http://localhost:5173`.

```bash
npx prisma validate
npx prisma migrate deploy
# Optional: fill missing catalog items and initial bots without overwriting progress
npx prisma db seed
npm run start:dev
```

Use `migrate deploy` to apply the existing migrations; do not reset a database with saved progress. Legacy unassigned gladiators are not visible to accounts. Names are unique per account, ignoring case. The gameplay migration adds battle and equipment tables, populates the catalog, and grants starter gear to existing living player gladiators.

Registering initializes a profile with 850 gold, no active gladiator, and ten bots in one transaction. The optional seed creates neither accounts nor player gladiators and does not overwrite existing progress.

Frontend setup, from `frontend/`: `npm ci` and `npm run dev`. The browser client uses `http://localhost:3000` for the API. Use `npm run build` in each directory to check the build; the backend build and start scripts generate Prisma Client first.

## API

| Method and path | Access | Behavior |
| --- | --- | --- |
| `POST /auth/register` | Public | Accepts `username`, `email`, `password`; returns `{ id, username, email }` |
| `POST /auth/login` | Public | Accepts `email`, `password`; returns `{ accessToken }` |
| `GET /auth/me` | Bearer | Returns `{ id, username, email }` |
| `GET /player` | Bearer | Returns gold, active gladiator ID, and active gladiator details (including stats and equipped items) |
| `GET /player/history` | Bearer | Returns career totals, roster, and finished battles |
| `PATCH /player/active-gladiator` | Bearer | Accepts `{ gladiatorId }`, returns the updated player state |
| `GET /gladiators` and `GET /gladiators/:id` | Bearer | Reads this account's player gladiators and bots |
| `POST /gladiators` | Bearer | Accepts `name` and `style`; creates a living player gladiator with zero kills and makes it active |
| `PATCH /gladiators/:id` | Bearer | Edits only `name` and/or `style` on an owned player gladiator |
| `DELETE /gladiators/:id` | Bearer | Deletes an owned player gladiator without battle history and clears the active reference if necessary |
| `GET /battles/current` | Bearer | Returns the account's ongoing battle or most recent result, if any |
| `POST /battles/start` | Bearer | Starts a fight with the active gladiator or returns the ongoing battle |
| `POST /battles/:id/action` | Bearer | Accepts `{ action, round }` and resolves the turn server-side |
| `GET /equipment/catalog` | Bearer | Lists purchasable items |
| `GET /equipment/:gladiatorId` | Bearer | Returns an owned player gladiator's inventory |
| `POST /equipment/:gladiatorId/purchase` | Bearer | Accepts `{ itemId }` and returns updated inventory and gold |
| `PATCH /equipment/:gladiatorId` | Bearer | Accepts `{ itemId, equipped }` to equip or unequip an owned item |

Register with a password of at least 8 characters and at most 72 UTF-8 bytes. Login next, then send `Authorization: Bearer <accessToken>` on protected requests. The React app provides the same flow. See [`requests/gladiators.http`](requests/gladiators.http) for manual requests using returned IDs and tokens. Missing or invalid authentication returns 401; inaccessible gladiators or invalid active targets return 404. Duplicate email or a duplicate name in the same account returns 409. Invalid DTOs return 400. Unknown fields such as `userId`, `kills`, `status`, and `isPlayer` are ignored by the global validation whitelist, and writes explicitly select allowed fields.

## Security and scope

- **Passwords:** bcrypt stores a salted hash, not a plaintext password. The API never returns the hash. Email is trimmed and lowercased for registration and login.
- **JWT:** the server verifies the HS256 signature and expiration on each protected request. Tokens identify the account by `sub` and last one hour. Logout clears the browser session; it does not revoke a copied token before expiration. Use HTTPS outside local development.
- **Authorization:** database operations filter by the account ID from the verified token, not from the request body. Bots are read-only, and only an owned, living player gladiator can be selected as active. The active reference is cleared by the foreign key on deletion.
- **SQL injection:** typed Prisma queries bind input as values rather than concatenating user input into SQL. The expression index lives in a static migration, not in request code.
- **XSS and CSRF:** `sessionStorage` is scoped to the browser tab/session but remains readable by JavaScript running on the page. Keep React's default escaping, avoid injecting HTML, and review third-party scripts (the existing Tailwind CDN script runs on the page). Because tokens are sent by explicit headers, not cookies automatically included by the browser, normal cookie-based CSRF is less applicable; this does not protect against XSS. CORS allows the configured frontend origin and is not a substitute for authorization.
- **Helmet:** adds browser security headers to API responses, including framing and content-type protections. A separately hosted frontend needs its own security headers.

Battle results, bot kills, purchases, and career history are persisted. Tournament displays `Fitur belum tersedia`.

## Verification

Run `npm run build` from `backend/` to generate Prisma Client and compile NestJS. Run `npm test` from `frontend/` for the pure JavaScript unit tests, and see the [root README](../README.md#unit-tests-week-12) for the function contracts.

**Do not run `requests/verify-persistence.cjs`.** It is an obsolete Week 10 script that assumes unauthenticated Gladiator CRUD and a shared roster. Use [`requests/gladiators.http`](requests/gladiators.http) for authenticated manual API requests.

# Gladiator's Ascent

Gladiator's Ascent is a single-player, turn-based arcade game. Create a gladiator, equip them, fight in the arena, and climb your account's leaderboard. Battles, gold, equipment, and career history are saved in PostgreSQL. Defeat is permanent for the gladiator, not the account. Tournament mode is not available.

- `frontend/`: React, Vite, Tailwind CSS, and Axios
- `backend/`: NestJS, JWT authentication, PostgreSQL, and Prisma ORM 7.10.1
- [`gdd.md`](gdd.md): original game design reference

## Local setup

Use Node.js 24 LTS and a PostgreSQL database. In `backend/`, create `.env` from `.env.example` if you don't already have one, and set `DATABASE_URL` and a random `JWT_SECRET`. See the [backend setup guide](backend/README.md) for details.

```bash
cd backend
npm ci
npx prisma migrate deploy
# Optional: fill missing catalog items and initial bots without overwriting progress
npx prisma db seed
npm run start:dev
```

In another terminal, from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`, register, and sign in. The API listens on `http://localhost:3000`. The backend start and build scripts generate Prisma Client automatically. For a local production frontend build, run `npm run build` and `npm run preview -- --port 5173` in `frontend/`; stop the Vite development server first to keep the configured CORS origin.

## Unit tests (Week 12)

From `frontend/`:

```bash
npm test          # Run all Vitest tests once
npm run test:watch
npm run lint
npm run build
```

The pure JavaScript tests run without a browser, API, or database:

| Function | Contract |
| --- | --- |
| `getVisibleRankedGladiators(gladiators, showDead = true)` | Takes the already-ordered leaderboard and returns `{ gladiator, rank }` entries with one-based ranks from the original array. Hiding dead gladiators leaves gaps in ranks and does not mutate the input. |
| `summarizeGladiators(gladiators)` | Counts `Alive` and `Dead` records and returns `{ total, living, deceased }`. An empty list returns zeros. |
| `describeBonuses(bonuses)` | Formats known equipment stats into a list of labels, such as `Attack +8` and `Accuracy -5%`. Positive values get `+`; negative values keep `-`; zero has no sign. An empty object returns an empty list. |

`GladiatorList` and `GladiatorSummary` use the leaderboard helpers. Shop and Equipment use the bonus formatter. The old `backend/requests/verify-persistence.cjs` is a Week 10 script incompatible with the authenticated API; do not run it. See the [authenticated REST Client examples](backend/requests/gladiators.http) for manual requests.

## Lighthouse baseline and comparison

Stage A does not change image assets, leaderboard pagination, or Tailwind loading. Capture the baseline before starting Stage B. For a meaningful comparison, use the same routes, account data, device settings, and build/preview setup for both runs.

| Audit | Results | Supporting screenshot |
| --- | --- | --- |
| Before optimization | Pending user audit | Not captured |
| After optimization | Stage B pending | Not captured |

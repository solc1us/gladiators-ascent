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

# ValiyaVeed

ValiyaVeed is a polished egg-ledger app for a shared house. It tracks egg purchases in batches, allocates egg usage using FIFO, and shows exactly who owes whom.

## Stack

- Next.js App Router
- Tailwind CSS
- shadcn/ui-style components
- Lucide icons
- Framer Motion with reduced-motion handling
- Prisma ORM
- SQLite for local development
- Turso (optional) for hosted deployment

## Features

- Seeded residents: `maddy`, `nivu`, `abhi`, `varun`, `venkidi`, `annei`, `akshay`
- Purchase batches with auto-calculated price per egg
- FIFO egg consumption across the oldest active batches
- Per-transaction debt logging
- Dashboard stats, active batches, and recent activity
- Balances page aggregating who owes whom
- History tables for batches and transactions
- API routes for purchases, usage, balances, history, and dashboard data

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
copy .env.example .env
```

3. Create the SQLite database and Prisma client:

```bash
npm run db:push
```

4. Seed the house members:

```bash
npm run db:seed
```

5. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Auth setup

Add a session secret in `.env`:

```bash
SESSION_SECRET="replace-with-a-long-random-secret"
```

Then sync the schema:

```bash
npx prisma db push
npx prisma generate
```

## Free hosting

Recommended free setup:

- Vercel for the app
- Turso for the database

### 1. Create a Turso database

Install the Turso CLI and log in, then create a database:

```bash
turso auth login
turso db create valiyaveed
```

Get the database URL and token:

```bash
turso db show valiyaveed --url
turso db tokens create valiyaveed
```

### 2. Import your local SQLite data

If you already have local data in `prisma/dev.db`, import it into Turso:

```bash
turso db import prisma/dev.db
```

This imports your existing SQLite schema and data into Turso.

### 3. Set production environment variables

In Vercel, set:

```bash
DATABASE_URL="libsql://your-database-name-your-org.turso.io"
TURSO_DATABASE_URL="libsql://your-database-name-your-org.turso.io"
TURSO_AUTH_TOKEN="your-turso-auth-token"
SESSION_SECRET="a-long-random-secret"
```

### 4. Deploy to Vercel

Push the repo to GitHub, import it into Vercel, and add the environment variables above.

## Database behavior

- Local development uses `DATABASE_URL="file:./dev.db"`
- Hosted deployments can use Turso via `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`
- The Prisma client automatically switches to the Turso libSQL adapter when Turso env vars are present

## Key logic

- Every purchase creates a new batch with its own `pricePerEgg`.
- Egg usage always draws from the oldest batch with `remainingEggs > 0`.
- If a usage event spans multiple batches, the app creates one transaction per batch segment.
- Balances are aggregated from transactions by `person -> buyer`.

## API routes

- `POST /api/batches`
- `POST /api/usage`
- `GET /api/dashboard`
- `GET /api/balances`
- `GET /api/history`

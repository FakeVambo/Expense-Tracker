# Expenza

Expenza is a private, multi-user personal expense tracker built with Next.js App Router, Drizzle ORM, and Turso (libSQL). Every account is isolated behind authentication so each user can only view and manage their own finances.

## Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS, Radix UI primitives, Lucide icons, Framer Motion, Sonner
- **Charts:** Recharts
- **Database & Auth:** Turso (`@libsql/client`) + Drizzle ORM
  - `scrypt` password hashing (`crypto.scrypt` with random per-user salts & `timingSafeEqual`)
  - Opaque 32-byte session tokens stored as SHA-256 digests in Turso (`sessions` table) with `httpOnly`, `sameSite: 'lax'`, `secure` (production) cookies
  - Turso-backed sliding-window rate limiting (`auth_rate_limits` table) on login & registration

## Features

- **Account Isolation:** Register and sign in (`/register`, `/login`); all pages and `/api/*` endpoints require a valid session and scope every query/mutation to the authenticated user's `user_id`.
- **Dashboard:** Monthly summary cards (Total Income, Spent, Balance, Savings %), suggested daily spend limit, category breakdown chart, quick insights, and recent transactions.
- **Real Mode & Home Mode:** Track actual amounts alongside parent/home-reported amounts per expense and income entry.
- **History & Calendar View:** Searchable, month-filtered transaction history with list view, heatmap calendar view, inline details modal, and edit/delete support.
- **Debts & Loans:** Track borrowed and lent amounts with settlement toggles.
- **Smart Insights:** Automated spending highlights plus interactive top-shop and category breakdowns.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file from `.env.example`:

```bash
copy .env.example .env
```

3. Fill in your Turso credentials in `.env`:

```env
TURSO_DATABASE_URL="libsql://your-database-name-your-org.turso.io"
TURSO_AUTH_TOKEN="your-turso-auth-token"
```

4. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`. Auth tables (`users`, `sessions`, `auth_rate_limits`) and per-user `user_id` columns/indexes are applied automatically and idempotently on first request via `db/ensure-schema.ts`.

## Claiming Pre-Auth Data (Existing Turso Databases)

If your Turso database already contains records created before authentication was added (`user_id IS NULL`), new accounts cannot see or claim them by default. You can attach those legacy rows to your own account in either of two ways:

1. **Via environment variable (recommended on Vercel):**
   Set `OWNER_EMAIL="you@example.com"` in your environment variables before registering or signing in with that email. All unclaimed `user_id IS NULL` records will be attached to your account automatically.
2. **Via CLI:**
   Register your account first, then run:
   ```bash
   npm run db:claim -- you@example.com
   ```

## Deploying to Vercel + Turso

1. Add the following environment variables in your Vercel project settings:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `OWNER_EMAIL` *(optional, only needed to claim pre-auth rows)*
2. Push to GitHub and deploy with Vercel (`npm run build`).

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint
- `npm run db:push` — Push Drizzle schema changes to Turso
- `npm run db:seed` — Seed legacy default shops/categories
- `npm run db:claim -- <email>` — Assign unclaimed (`user_id IS NULL`) rows to a registered user

## API Routes

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Protected (require session):**
  - `GET, POST /api/expenses` & `PUT, DELETE /api/expenses/[id]`
  - `GET, POST /api/income` & `PUT, DELETE /api/income/[id]`
  - `GET, POST /api/debts` & `PATCH, DELETE /api/debts/[id]`
  - `GET, POST /api/budget`
  - `GET, POST /api/categories`
  - `GET, POST /api/shops`
  - `GET /api/insights`

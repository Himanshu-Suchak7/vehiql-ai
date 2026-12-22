# Vehiql AI

Vehiql AI is a full-stack AI-powered car marketplace and dealership management platform built with Next.js 16 (App Router, Turbopack), React 19, TypeScript, Prisma (PostgreSQL), Clerk, Supabase Storage, Arcjet, and Google Gemini AI.

## Features

### Customer-Facing
- **AI-Powered Search & Discovery (`/`, `/cars`)**: Search inventory by keyword or upload a car photo for Gemini AI visual matching (make, body type, color), with multi-facet filtering (make, body type, fuel type, transmission, price range), sorting, and pagination.
- **Car Details & EMI Calculator (`/cars/[id]`)**: Interactive image gallery, full vehicle specifications, dealership location and working hours, share/save actions, and a real-time car loan / EMI calculator.
- **Saved Cars / Wishlist (`/saved-cars`)**: Save and manage favorite vehicles (protected by Clerk authentication).
- **Test Drive Booking (`/test-drive/[id]`) & Reservations (`/reservations`)**: Schedule test drives against dealership working hours and live slot availability, view upcoming/past bookings, and cancel reservations.

### Admin Portal (`/admin`)
- **Dashboard (`/admin`)**: Inventory breakdown (total, available, sold, featured, unavailable), test drive metrics, and test-drive-to-sale conversion rate.
- **Car Management (`/admin/cars`, `/admin/cars/create`)**: Add cars manually or auto-extract vehicle details from photos using Google Gemini AI, upload images to Supabase Storage (`car-images` bucket), toggle featured/availability status, and delete listings.
- **Test Drive Management (`/admin/test-drives`)**: Search, filter, and update booking statuses (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`).
- **Dealership Settings (`/admin/settings`)**: Configure dealership working hours and manage user roles (`USER` / `ADMIN`).

## Tech Stack

- **Framework**: Next.js 16.5.3 (App Router, Turbopack), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, Radix UI, Lucide Icons, Sonner
- **Database & ORM**: PostgreSQL + Prisma 6 (`lib/generated/prisma`)
- **Authentication**: Clerk (`@clerk/nextjs`)
- **Storage**: Supabase Storage (`@supabase/supabase-js`, `@supabase/ssr`)
- **AI**: Google Generative AI (`@google/generative-ai`)
- **Security & Rate Limiting**: Arcjet (`@arcjet/next`)
- **Forms & Validation**: React Hook Form + Zod

## Local Setup

### 1. Prerequisites
- **Node.js** 20+ and **npm**
- **PostgreSQL** database (e.g., Supabase Postgres, Neon, or local Postgres)
- **Clerk** account (for authentication)
- **Supabase** project with a public Storage bucket named `car-images`
- **Google Gemini** API key
- **Arcjet** site key

### 2. Install Dependencies
```bash
npm install
```
`postinstall` automatically runs `prisma generate`.

### 3. Configure Environment Variables (Local vs Production)
This project separates **Local PostgreSQL** (`.env.local`) from **Supabase Production PostgreSQL** (`.env.production`):

- **Local development** (`.env.local` from `.env.local.example`) — uses your local PostgreSQL database only:
  ```bash
  cp .env.local.example .env.local
  ```
- **Production / Inspecting Prod Locally** (`.env.production` from `.env.production.example`) — uses your Supabase PostgreSQL database only:
  ```bash
  cp .env.production.example .env.production
  ```

> **Note:** Local development uses `STORAGE_PROVIDER="local"` and `LOCAL_UPLOADS_DIR="public/uploads"` (stored on disk and served at `/uploads/...`). Production uses `STORAGE_PROVIDER="supabase"` with a public `car-images` bucket; if you use a different Supabase project, update `images.remotePatterns[0].hostname` in `next.config.ts`.

### 4. Initialize Local Database (Check/Create DB, Run Migrations, Seed)
Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env.local` (or let the prompt ask you), then run:

```bash
npm run db:init
```

`db:init` reads `DB_*` from `.env.local` (or prompts if missing/placeholder), checks if the database exists (creating it if missing), updates `DATABASE_URL` & `DIRECT_URL` in `.env.local`, runs `prisma generate` + `prisma migrate deploy`, and seeds dealership hours, sample cars, and default admin.

### Checking Production (Supabase) Data Locally Without Deploying
Once `.env.production` has your Supabase credentials, you can inspect or test production data locally without deploying:
- Run the app locally against the Supabase production database:
  ```bash
  npm run dev:prod
  ```
- Open Prisma Studio against the Supabase production database:
  ```bash
  npm run db:studio:prod
  ```

### Database Migration Policy (No Direct DB Changes)
All schema changes **must** go through Prisma migrations (`prisma/migrations/`). Direct `prisma db push` or manual `ALTER TABLE` edits are blocked (`npm run db:push` exits with an error).

- Create and apply a new migration locally after editing `prisma/schema.prisma`:
  ```bash
  npm run db:migrate -- --name describe_your_change
  ```
- Apply pending migrations to the Supabase production database:
  ```bash
  npm run db:migrate:prod
  ```

### 5. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Granting Admin Access
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local` (or `.env.production`):
- When `CLERK_SECRET_KEY` is configured and you run `npm run db:init` (or `npm run db:seed`), the script automatically creates the admin account in Clerk and sets `role = ADMIN` in PostgreSQL.
- Alternatively, signing up or signing in with `ADMIN_EMAIL` automatically promotes that user to `ADMIN` via `checkUser()`.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local dev server using `.env.local` (Local PostgreSQL) |
| `npm run dev:prod` | Start local dev server using `.env.production` (Supabase Prod DB) |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run db:init` | Interactive local DB check/create, migrate deploy, and seed (`.env.local`) |
| `npm run db:migrate` | Create and apply a new Prisma migration on `.env.local` |
| `npm run db:migrate:deploy` | Apply pending Prisma migrations on `.env.local` |
| `npm run db:migrate:prod` | Apply pending Prisma migrations on `.env.production` (Supabase) |
| `npm run db:seed` | Run idempotent seed script on `.env.local` |
| `npm run db:studio:local` | Open Prisma Studio on `.env.local` |
| `npm run db:studio:prod` | Open Prisma Studio on `.env.production` (Supabase Prod DB) |
| `npx tsc --noEmit` | Run TypeScript type check |

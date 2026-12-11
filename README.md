# New Dawn Chapel — Source Code

Production-ready source for the New Dawn Chapel website + admin dashboard.
This archive contains the **fixed** source (admin login placeholder and the
NextAuth configuration trigger have been corrected).

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Prisma 6** with **SQLite** for local dev (switch to PostgreSQL for production)
- **NextAuth 4** — credentials provider, JWT session strategy
- **bcryptjs** for password hashing, **zod** for validation

## Quick start (local dev)

```bash
# 1. Install dependencies
bun install            # or: npm install / pnpm install

# 2. Configure environment
cp .env.example .env   # then edit .env:
                      #   - set a strong NEXTAUTH_SECRET (openssl rand -base64 32)
                      #   - set ADMIN_EMAIL / ADMIN_PASSWORD (first admin account)

# 3. Create the database (creates prisma/dev.db from the schema)
bun run db:push        # = prisma db push --accept-data-loss

# 4. Seed the admin user + sample content
bun run prisma/seed.ts

# 5. Start the dev server
bun run dev            # -> http://localhost:3000
```

Open `http://localhost:3000/#admin` and sign in.

## Admin login

The first admin account is created by `prisma/seed.ts` from the `ADMIN_EMAIL`
and `ADMIN_PASSWORD` values in your `.env`.

- **Email:** `admin@newdawnchapel.org` (as set in `.env.example`)
- **Password:** whatever you set as `ADMIN_PASSWORD` in `.env`

> The seed script only creates the admin if no user with that email exists yet.
> To reset the password, delete the `User` row (e.g. `bunx prisma studio`) and
> re-run the seed, or change it from the dashboard after first login.

## npm scripts

| Script        | Purpose                                                      |
|---------------|--------------------------------------------------------------|
| `dev`         | Start the Next.js dev server on port 3000                    |
| `build`       | Production build (standalone output)                         |
| `start`       | Run the production server (`NODE_ENV=production`)            |
| `lint`        | ESLint                                                       |
| `db:push`     | Push schema to the database (`prisma db push`)               |
| `db:generate` | Generate the Prisma Client                                   |
| `db:migrate`  | Create/apply a migration (`prisma migrate dev`)              |
| `db:reset`    | Reset the database (`prisma migrate reset`)                  |

## Project structure

```
new-dawn-chapel/
├── prisma/
│   ├── schema.prisma     # Data model (User, Devotion, Sermon, Event, ...)
│   ├── seed.ts           # Seeds admin + sample content from seed-data.ts
│   └── seed-data.ts      # Sample devotions/sermons/events/...
├── src/
│   ├── app/
│   │   ├── api/          # REST API routes (14 routes; see NOTES.md)
│   │   └── auth/[...nextauth]/route.ts   # NextAuth handler
│   ├── components/chapel/views/   # Public + admin UI views (hash-routed SPA)
│   └── lib/              # auth.ts, prisma.ts, validations.ts, mpesa.ts, s3.ts
├── lib/                  # Mirror of src/lib (legacy import path)
├── middleware.ts         # Protects /admin/dashboard/*
├── Dockerfile            # Multi-stage production container build
├── Caddyfile             # Reverse-proxy config (HTTPS termination)
└── .env.example          # All environment variables (copy to .env)
```

## Going to production

1. In `prisma/schema.prisma`, change the datasource `provider` from `"sqlite"`
   to `"postgresql"`.
2. Set `DATABASE_URL` in `.env` to your PostgreSQL connection string.
3. Run `bunx prisma migrate deploy` to apply migrations.
4. `bun run build` then `bun run start` (or build the Docker image).
5. Set `NEXTAUTH_URL` to your real public origin and rotate `NEXTAUTH_SECRET`.

## Optional integrations

`M-Pesa` (Safaricom Daraja) and `AWS S3` (file uploads) are documented in
`.env.example` and left blank by default. The app degrades gracefully —
payments/uploads return a clear "not configured" error until the keys are set.

## Notes

- The SQLite dev database (`prisma/dev.db`) is **not** included; `bun run db:push`
  creates it fresh.
- `node_modules`, the `.next` build cache, and the local `.env` (secrets) are
  **not** included in this archive — run `bun install` and copy `.env.example`
  to `.env` as shown above.
- See `NOTES.md` for the full API route table and remaining production TODOs.
```

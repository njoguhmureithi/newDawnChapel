# Production Migration Notes

## What was done
This folder contains production-ready code for migrating the New Dawn Chapel preview app to a real backend.

## Files created
- `prisma/schema.prisma` — PostgreSQL schema with all entities + NextAuth tables
- `prisma/seed.ts` — Seeds content from sample-data.ts + creates first admin from env
- `.env.example` — All required environment variables
- `lib/prisma.ts`, `lib/auth.ts`, `lib/validations.ts`, `lib/mpesa.ts`, `lib/s3.ts` — Server-side utilities
- `src/lib/` mirrors of the above (for `@/lib/*` imports from API routes)
- `src/app/api/` — 14 API route files covering all entities
- `src/app/api/health/route.ts` — Health endpoint
- `middleware.ts` — Protects `/admin/dashboard/*` routes
- `Dockerfile` — Multi-stage production build

## API routes created
| Route | Method | Auth | Purpose |
|-------|--------|------|---------|
| `/api/devotions` | GET | Public | List published devotions |
| `/api/devotions` | POST | Admin | Create devotion |
| `/api/devotions/[id]` | GET/PUT/DELETE | Public/Admin | CRUD single devotion |
| `/api/sermons` | GET/POST | Public/Admin | List/Create sermons |
| `/api/events` | GET/POST | Public/Admin | List (upcoming+past)/Create events |
| `/api/events/[id]/rsvp` | POST | Public | Submit RSVP |
| `/api/subscribers` | GET/POST | Admin/Public | List/Create subscribers |
| `/api/books` | GET/POST | Public/Admin | List/Create books |
| `/api/books/[id]` | GET/PUT/DELETE | Public/Admin | CRUD single book |
| `/api/mpesa/stkpush` | POST | Public | Initiate M-Pesa payment |
| `/api/mpesa/callback` | POST | Public | M-Pesa callback handler |
| `/api/leaders` | GET/POST | Public/Admin | List/Create leaders |
| `/api/youtube-config` | GET/PUT | Public/Admin | Get/Update YouTube config |
| `/api/health` | GET | Public | Health check |

## Still to do (outside this sandbox)
1. **Run `prisma migrate dev`** against a real PostgreSQL database
2. **Set all env vars** from `.env.example`
3. **Run `npm run build`** and fix any build errors
4. **Replace Zustand store usage in components** — the public views and admin managers still read from the Zustand localStorage store. They need to be refactored to `fetch()` from the API routes instead. The API routes are ready; the UI wiring is the next step.
5. **Remove `sample-data.ts`** and the Zustand content store after UI is migrated to API
6. **Remove the "reset to seed" button** from the admin dashboard
7. **Replace browser-side admin login** with the NextAuth CredentialsProvider (authOptions configured in `lib/auth.ts`)
8. **Wire up S3 uploads** for publication/book files (presigned URL endpoint exists in `lib/s3.ts`)
9. **Wire up YouTube sync** using the YouTube Data API
10. **Add rate limiting** to public POST endpoints (subscribers, RSVP, M-Pesa)
11. **Remove `ignoreBuildErrors`** from `next.config.ts` if present
12. **Remove the `src/components/chapel/lib/content-store.ts`** Zustand store and `src/components/chapel/lib/admin-auth.ts` browser-side auth after migration

## Assumptions
- PostgreSQL 14+ available
- NextAuth v4 with JWT strategy
- M-Pesa Daraja API (sandbox for dev)
- AWS S3 for file uploads
- The preview app's hash-based routing will be replaced with real Next.js routes in production (each view becomes its own page)
- The `@/lib/*` path alias maps to `src/lib/*`

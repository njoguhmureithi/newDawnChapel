import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * NextAuth route handler (App Router).
 *
 * This mounts NextAuth's own endpoints (/api/auth/signin, /api/auth/callback,
 * /api/auth/session, /api/auth/csrf, /api/auth/signout) so that
 * `signIn('credentials', …)` from next-auth/react establishes a real,
 * cookie-backed server session. Without this, `getServerSession(authOptions)`
 * in the mutation routes always returned null and every admin POST/PUT/DELETE
 * was rejected with 401 — the root cause of admin changes not propagating to
 * other devices.
 */
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

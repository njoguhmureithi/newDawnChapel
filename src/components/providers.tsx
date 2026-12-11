'use client';

import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

/**
 * Client-side providers for the app.
 *
 * Wraps the tree in NextAuth's `SessionProvider` so that `useSession()`
 * (used by the admin dashboard) and `signIn()`/`signOut()` (used by the
 * login/logout flows) work in client components.
 */
export default function Providers({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

'use client';

import { SessionProvider } from 'next-auth/react';
import ViewRouter from '@/components/chapel/view-router';

export default function Home() {
  return (
    <SessionProvider>
      <ViewRouter />
    </SessionProvider>
  );
}

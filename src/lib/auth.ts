import type { NextAuthOptions } from 'next-auth';
import type { DefaultSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import {
  clearLoginAttempts,
  isLoginLocked,
  loginLockRemainingSeconds,
  recordFailedLogin,
} from '@/lib/rate-limit';

/**
 * Server-side NextAuth (credentials) configuration.
 *
 * - Verifies against the User table with bcrypt (server-side only).
 * - JWT session strategy (required for credentials login).
 * - Throttles repeated failed attempts per email to blunt brute-force logins.
 * - No default credentials exist; the first admin is created by
 *   `npm run db:seed` from ADMIN_EMAIL / ADMIN_PASSWORD env vars.
 */

declare module 'next-auth' {
  interface Session {
    user: DefaultSession['user'] & {
      id: string;
      role: 'ADMIN';
    };
  }
  interface User {
    id: string;
    role: 'ADMIN';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: 'ADMIN';
  }
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 hours
  },
  pages: {
    signIn: '/#admin', // the login UI lives on the hash-routed admin view
  },
  providers: [
    CredentialsProvider({
      name: 'Email and password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        if (isLoginLocked(email)) {
          const seconds = loginLockRemainingSeconds(email);
          throw new Error(
            `Too many failed attempts. Try again in ${Math.ceil(seconds / 60)} minute(s).`,
          );
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) {
          recordFailedLogin(email);
          return null;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
          recordFailedLogin(email);
          return null;
        }

        clearLoginAttempts(email);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id ?? '';
        session.user.role = token.role ?? 'ADMIN';
      }
      return session;
    },
  },
};

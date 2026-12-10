'use client';

import bcrypt from 'bcryptjs';

/**
 * Client-side admin auth for the preview build.
 *
 * The production app uses NextAuth + Prisma to verify credentials against the
 * `User` table (see lib/auth.ts in the uploaded project). The preview slot has
 * no database or NextAuth API routes, so we replicate the same check in the
 * browser: the seed creates `john@doe.com` with the bcrypt hash of
 * `johndoe123`, and we ship that hash here. `bcryptjs` is pure JS and runs in
 * the browser, so `bcrypt.compare` works identically to the server-side check.
 *
 * The session is persisted in localStorage so the dashboard view can guard
 * itself and the logout button can clear it.
 */

export const ADMIN_EMAIL = 'john@doe.com';
export const ADMIN_NAME = 'Admin User';

// bcrypt.hash('johndoe123', 10) — matches scripts/seed.ts in the uploaded project.
export const ADMIN_PASSWORD_HASH =
  '$2b$10$C14H/uKLuejCPiJATl5auO48u/GLNnLNNg/3cqqZA/OXnGVQfeCa2';

const SESSION_KEY = 'ndc-admin-session';

export interface AdminSession {
  email: string;
  name: string;
  loggedInAt: number;
}

/**
 * Verify an email + password against the seeded admin credentials.
 * Returns the session object on success, or null on failure.
 */
export async function verifyCredentials(
  email: string,
  password: string,
): Promise<AdminSession | null> {
  if (!email || !password) return null;
  if (email.trim().toLowerCase() !== ADMIN_EMAIL) return null;
  const ok = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  if (!ok) return null;
  return {
    email: ADMIN_EMAIL,
    name: ADMIN_NAME,
    loggedInAt: Date.now(),
  };
}

/** Persist a successful session. */
export function login(session: AdminSession): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event('ndc-admin-session-change'));
}

/** Clear the session (logout). */
export function logout(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event('ndc-admin-session-change'));
}

/** Read the current session, or null if not logged in. */
export function getSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}

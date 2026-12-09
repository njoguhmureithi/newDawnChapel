/**
 * Small in-process rate limiter and login throttler.
 *
 * Single-instance deployments only (state lives in memory); acceptable for
 * this app and avoids new infrastructure. Public write endpoints use
 * `rateLimit`, the NextAuth credentials flow uses the login-throttle helpers.
 */

interface Window {
  count: number;
  resetAt: number;
}

interface LoginState {
  count: number;
  lockedUntil: number;
}

const windows = new Map<string, Window>();
const loginStates = new Map<string, LoginState>();

// Opportunistic cleanup so the maps cannot grow unbounded.
const CLEANUP_EVERY_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function maybeCleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_EVERY_MS) return;
  lastCleanup = now;
  for (const [key, win] of windows) if (win.resetAt < now) windows.delete(key);
  for (const [key, st] of loginStates) {
    if (st.lockedUntil < now && st.count === 0) loginStates.delete(key);
  }
}

export interface RateLimitResult {
  ok: boolean;
  retryAfterSeconds: number;
}

/** Fixed-window limiter. Returns ok=false once `limit` requests in `windowMs` are exceeded. */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  maybeCleanup();
  const now = Date.now();
  const win = windows.get(key);
  if (!win || win.resetAt < now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }
  win.count += 1;
  if (win.count > limit) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((win.resetAt - now) / 1000)),
    };
  }
  return { ok: true, retryAfterSeconds: 0 };
}

/** Best-effort client IP from proxy headers. */
export function clientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

/** Standard limiter for public write endpoints (keyed by IP + route). */
export function limitPublicWrite(request: Request, route: string, limit = 10, windowMs = 60_000) {
  return rateLimit(`ip:${clientIp(request)}:${route}`, limit, windowMs);
}

// ---------------------------------------------------------------------------
// Login throttling (used by the NextAuth credentials provider)
// ---------------------------------------------------------------------------

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;

export function isLoginLocked(email: string): boolean {
  const state = loginStates.get(email.toLowerCase());
  if (!state) return false;
  if (state.lockedUntil > Date.now()) return true;
  if (state.lockedUntil !== 0 && state.lockedUntil <= Date.now()) {
    // Lock expired — reset the counter window.
    loginStates.delete(email.toLowerCase());
  }
  return false;
}

export function loginLockRemainingSeconds(email: string): number {
  const state = loginStates.get(email.toLowerCase());
  if (!state || state.lockedUntil <= Date.now()) return 0;
  return Math.ceil((state.lockedUntil - Date.now()) / 1000);
}

export function recordFailedLogin(email: string): void {
  const key = email.toLowerCase();
  const state = loginStates.get(key) ?? { count: 0, lockedUntil: 0 };
  state.count += 1;
  if (state.count >= LOGIN_MAX_ATTEMPTS) {
    state.lockedUntil = Date.now() + LOGIN_LOCK_MS;
    state.count = 0;
  }
  loginStates.set(key, state);
}

export function clearLoginAttempts(email: string): void {
  loginStates.delete(email.toLowerCase());
}

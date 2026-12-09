import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { getServerSession } from 'next-auth';
import type { Session } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * Shared helpers for every route handler: uniform JSON envelopes, session
 * checks, pagination parsing and zod body validation.
 */

export function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

/**
 * Resolve the current admin session or null. Every mutating endpoint calls
 * this server-side — the proxy/middleware layer is defense in depth, this is
 * the real check.
 */
export async function requireAdmin(): Promise<Session | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return session;
}

export interface Pagination {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
}

export function parsePagination(request: Request, defaultSize = 12, maxSize = 100): Pagination {
  const url = new URL(request.url);
  const pageRaw = Number(url.searchParams.get('page') ?? '1');
  const sizeRaw = Number(url.searchParams.get('pageSize') ?? String(defaultSize));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
  const pageSize =
    Number.isFinite(sizeRaw) && sizeRaw > 0 ? Math.min(Math.floor(sizeRaw), maxSize) : defaultSize;
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

/** Parse + validate a JSON body against a zod schema. */
export async function parseBody<S extends z.ZodTypeAny>(
  request: Request,
  schema: S,
): Promise<{ ok: true; data: z.infer<S> } | { ok: false; response: NextResponse }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, response: jsonError('Invalid JSON body', 400) };
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    return { ok: false, response: jsonError('Validation failed', 400, { issues }) };
  }
  return { ok: true, data: result.data };
}

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, requireAdmin } from '@/lib/api';
import { adminUserInputSchema } from '@/lib/validation';
import { sanitizeText } from '@/lib/sanitize';

/**
 * GET  /api/admin/users — list admin accounts (never includes password hashes).
 * POST /api/admin/users — create an admin (bcrypt hash, min 8 char password).
 * Both are double-gated: proxy.ts checks the JWT, and requireAdmin() re-checks
 * the session server-side.
 */
export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
  return NextResponse.json({
    items: users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role.toLowerCase(),
      createdAt: u.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const parsed = await parseBody(request, adminUserInputSchema);
  if (!parsed.ok) return parsed.response;

  const email = parsed.data.email.toLowerCase();
  const name = sanitizeText(parsed.data.name);
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    const user = await prisma.user.create({ data: { email, name, passwordHash } });
    return NextResponse.json(
      { id: user.id, email: user.email, name: user.name, role: user.role.toLowerCase() },
      { status: 201 },
    );
  } catch (err) {
    if (/Unique constraint/i.test(err instanceof Error ? err.message : String(err))) {
      return jsonError('An account with this email already exists', 409);
    }
    console.error('Create admin failed:', err);
    return jsonError('Could not create the account', 500);
  }
}

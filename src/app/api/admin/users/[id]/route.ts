import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, requireAdmin } from '@/lib/api';
import { adminUserUpdateSchema } from '@/lib/validation';
import { sanitizeText } from '@/lib/sanitize';

/**
 * PATCH  /api/admin/users/{id} — rename or reset an admin password.
 * DELETE /api/admin/users/{id} — revoke an admin. Guards: cannot delete
 * yourself, cannot delete the last remaining admin, never returns hashes.
 */
export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const { id } = await ctx.params;
  const parsed = await parseBody(request, adminUserUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const data: { name?: string; passwordHash?: string } = {};
  if (parsed.data.name !== undefined) data.name = sanitizeText(parsed.data.name);
  if (parsed.data.password !== undefined) {
    data.passwordHash = await bcrypt.hash(parsed.data.password, 12);
  }
  if (Object.keys(data).length === 0) {
    return jsonError('Nothing to update', 400);
  }

  try {
    const user = await prisma.user.update({ where: { id }, data });
    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.toLowerCase(),
    });
  } catch {
    return jsonError('Account not found', 404);
  }
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const { id } = await ctx.params;
  if (id === session.user.id) {
    return jsonError('You cannot delete your own account while signed in', 409);
  }

  const [target, total] = await Promise.all([
    prisma.user.findUnique({ where: { id } }),
    prisma.user.count(),
  ]);
  if (!target) return jsonError('Account not found', 404);
  if (total <= 1) return jsonError('Cannot delete the last admin account', 409);

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

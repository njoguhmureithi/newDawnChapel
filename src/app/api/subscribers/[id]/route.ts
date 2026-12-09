import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, requireAdmin } from '@/lib/api';
import { z } from 'zod';

const patchSchema = z.object({ active: z.boolean() });

/** PATCH — toggle active. DELETE — remove. Admin only. */
export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const { id } = await ctx.params;
  const parsed = await parseBody(request, patchSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const subscriber = await prisma.subscriber.update({
      where: { id },
      data: { active: parsed.data.active },
    });
    return NextResponse.json(subscriber);
  } catch {
    return jsonError('Subscriber not found', 404);
  }
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const { id } = await ctx.params;
  try {
    await prisma.subscriber.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError('Subscriber not found', 404);
  }
}

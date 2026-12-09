import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/api';

/** Admin-only: list the RSVPs for one event (newest first). */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await ctx.params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

  const rsvps = await prisma.rsvp.findMany({
    where: { eventId: id },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ items: rsvps, total: rsvps.length });
}

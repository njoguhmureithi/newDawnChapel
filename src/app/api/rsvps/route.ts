import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, parsePagination, requireAdmin } from '@/lib/api';
import { rsvpInputSchema } from '@/lib/validation';
import { sanitizeText } from '@/lib/sanitize';
import { limitPublicWrite } from '@/lib/rate-limit';

/**
 * POST /api/rsvps  — public RSVP submission (rate-limited).
 * GET  /api/rsvps  — admin list, optional ?eventId= filter.
 */
export async function POST(request: Request) {
  const limit = limitPublicWrite(request, 'rsvp', 8, 60_000);
  if (!limit.ok) {
    return jsonError('Too many requests. Please try again in a minute.', 429, {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const parsed = await parseBody(request, rsvpInputSchema);
  if (!parsed.ok) return parsed.response;

  const data = parsed.data;
  const event = await prisma.event.findUnique({ where: { id: data.eventId } });
  if (!event || !event.published) {
    return jsonError('Event not found', 404);
  }

  // Capacity check (capacity 0 = unlimited).
  if (event.capacity > 0) {
    const totalGuests = await prisma.rsvp.aggregate({
      where: { eventId: event.id },
      _sum: { guests: true },
    });
    const taken = totalGuests._sum.guests ?? 0;
    if (taken + data.guests > event.capacity) {
      return jsonError(
        'This event is fully booked. Please contact the church office to be added to the waiting list.',
        409,
      );
    }
  }

  try {
    const rsvp = await prisma.rsvp.create({
      data: {
        eventId: event.id,
        name: sanitizeText(data.name),
        email: data.email.toLowerCase(),
        phone: data.phone ?? null,
        guests: data.guests,
      },
    });
    return NextResponse.json({ ok: true, rsvp }, { status: 201 });
  } catch (err) {
    console.error('RSVP failed:', err);
    return jsonError('Could not save your RSVP right now. Please try again later.', 500);
  }
}

export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const url = new URL(request.url);
  const eventId = url.searchParams.get('eventId');
  const where = eventId ? { eventId } : {};

  const { skip, take, page, pageSize } = parsePagination(request, 50, 500);
  const [rows, total] = await Promise.all([
    prisma.rsvp.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.rsvp.count({ where }),
  ]);

  return NextResponse.json({ items: rows, total, page, pageSize });
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, parsePagination, requireAdmin } from '@/lib/api';
import { eventInputSchema } from '@/lib/validation';
import { sanitizeStringFields, withDefaults } from '@/lib/entity-helpers';

/**
 * GET — public, published events (paginated) with the total RSVP'd guests per
 * event so the cards can show attendance and spots left. Admins can pass
 * scope=all to include drafts.
 * POST — admin, zod-validated.
 */
export async function GET(request: Request) {
  const session = await requireAdmin();
  const url = new URL(request.url);
  const scopeAll = url.searchParams.get('scope') === 'all';
  const where = scopeAll && session ? {} : { published: true };

  const { skip, take, page, pageSize } = parsePagination(request);
  const [rows, total, guestSums] = await Promise.all([
    prisma.event.findMany({ where, orderBy: { date: 'desc' }, skip, take }),
    prisma.event.count({ where }),
    prisma.rsvp.groupBy({ by: ['eventId'], _sum: { guests: true } }),
  ]);

  const guestsByEvent = new Map(guestSums.map((g) => [g.eventId, g._sum.guests ?? 0]));

  return NextResponse.json({
    items: rows.map((r) => ({ ...r, rsvpTotalGuests: guestsByEvent.get(r.id) ?? 0 })),
    total,
    page,
    pageSize,
  });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const parsed = await parseBody(request, eventInputSchema);
  if (!parsed.ok) return parsed.response;

  const data = withDefaults(
    sanitizeStringFields(parsed.data as Record<string, unknown>, ['title', 'description'], ['flierUrl']),
    { published: true, capacity: 0 },
  );
  try {
    const event = await prisma.event.create({ data: data as never });
    return NextResponse.json(event, { status: 201 });
  } catch (err) {
    console.error('Event create failed:', err);
    return jsonError('Failed to save event', 500);
  }
}

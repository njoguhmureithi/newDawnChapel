import { prisma } from '@/lib/prisma';
import { jsonError, requireAdmin } from '@/lib/api';

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/** GET /api/rsvps/export?eventId=... — admin CSV download. */
export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const url = new URL(request.url);
  const eventId = url.searchParams.get('eventId');
  const rows = await prisma.rsvp.findMany({
    where: eventId ? { eventId } : {},
    orderBy: { createdAt: 'asc' },
    include: { event: { select: { title: true } } },
  });

  const header = 'event,name,email,phone,guests,createdAt';
  const lines = rows.map((r) =>
    [
      csvEscape(r.event.title),
      csvEscape(r.name),
      csvEscape(r.email),
      csvEscape(r.phone ?? ''),
      String(r.guests),
      r.createdAt.toISOString(),
    ].join(','),
  );
  const csv = [header, ...lines].join('\r\n') + '\r\n';

  const date = new Date().toISOString().slice(0, 10);
  const suffix = eventId ? `-${eventId}` : '';
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="rsvps${suffix}-${date}.csv"`,
    },
  });
}

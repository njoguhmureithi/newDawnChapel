import { prisma } from '@/lib/prisma';
import { jsonError, requireAdmin } from '@/lib/api';

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function toCsv(rows: Record<string, unknown>[], headers: string[]): string {
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(String(row[h] ?? ''))).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}

/** GET /api/subscribers/export — admin CSV download of the full mailing list. */
export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const rows = await prisma.subscriber.findMany({ orderBy: { subscribedAt: 'asc' } });
  const csv = toCsv(
    rows.map((r) => ({
      email: r.email,
      name: r.name,
      active: r.active ? 'active' : 'inactive',
      subscribedAt: r.subscribedAt.toISOString(),
    })),
    ['email', 'name', 'active', 'subscribedAt'],
  );

  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="subscribers-${date}.csv"`,
    },
  });
}

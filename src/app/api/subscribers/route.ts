import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, parsePagination, requireAdmin } from '@/lib/api';
import { subscriberInputSchema } from '@/lib/validation';
import { sanitizeText } from '@/lib/sanitize';
import { limitPublicWrite } from '@/lib/rate-limit';

/**
 * POST /api/subscribers  — public subscribe form (rate-limited, idempotent).
 * GET  /api/subscribers?scope=all — admin list with search + pagination.
 */
export async function POST(request: Request) {
  const limit = limitPublicWrite(request, 'subscribe', 5, 60_000);
  if (!limit.ok) {
    return jsonError('Too many requests. Please try again in a minute.', 429, {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const parsed = await parseBody(request, subscriberInputSchema);
  if (!parsed.ok) return parsed.response;

  const email = parsed.data.email.toLowerCase();
  const name = sanitizeText(parsed.data.name ?? '');

  try {
    // Upsert semantics: re-subscribing re-activates an existing address.
    const subscriber = await prisma.subscriber.upsert({
      where: { email },
      create: { email, name },
      update: name ? { name, active: true } : { active: true },
    });
    return NextResponse.json({ ok: true, subscriber }, { status: 201 });
  } catch (err) {
    console.error('Subscribe failed:', err);
    return jsonError('Could not subscribe right now. Please try again later.', 500);
  }
}

export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const url = new URL(request.url);
  const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();

  const where = search
    ? {
        OR: [
          { email: { contains: search, mode: 'insensitive' as const } },
          { name: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : {};

  const { skip, take, page, pageSize } = parsePagination(request, 50, 500);
  const [rows, total, activeCount] = await Promise.all([
    prisma.subscriber.findMany({ where, orderBy: { subscribedAt: 'desc' }, skip, take }),
    prisma.subscriber.count({ where }),
    prisma.subscriber.count({ where: { active: true } }),
  ]);

  return NextResponse.json({
    items: rows,
    total,
    activeCount,
    page,
    pageSize,
  });
}

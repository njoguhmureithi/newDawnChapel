import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, requireAdmin } from '@/lib/api';

/** GET /api/admin/stats — overview counts for the admin dashboard. */
export async function GET() {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const [
    devotions,
    sermons,
    publications,
    books,
    events,
    subscribers,
    rsvps,
    pendingPurchases,
    contributionsTotal,
    admins,
  ] = await Promise.all([
    prisma.devotion.count(),
    prisma.sermon.count(),
    prisma.publication.count(),
    prisma.book.count(),
    prisma.event.count(),
    prisma.subscriber.count(),
    prisma.rsvp.count(),
    prisma.bookPurchase.count({ where: { status: 'PENDING' } }),
    prisma.giving.aggregate({ where: { status: 'COMPLETED' }, _sum: { amount: true } }),
    prisma.user.count(),
  ]);

  return NextResponse.json({
    devotions,
    sermons,
    publications,
    books,
    events,
    subscribers,
    rsvps,
    pendingPurchases,
    contributionsTotal: contributionsTotal._sum.amount ?? 0,
    admins,
  });
}

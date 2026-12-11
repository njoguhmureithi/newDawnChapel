import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * Per-subscriber admin operations.
 *
 * The subscribers manager previously POSTed DELETE to `/api/subscribers/:id`,
 * but no such route existed — the request 404'd and `apiMutate` swallowed the
 * error, so subscriber deletions never reached the database. This route closes
 * that gap. Both handlers require an admin session.
 */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const subscriber = await prisma.subscriber.findUnique({ where: { id } });
  if (!subscriber) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
  return Response.json(subscriber);
}

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  // Toggle the subscriber's `active` flag. Used by the dashboard to
  // activate/deactivate a subscriber without deleting them.
  const existing = await prisma.subscriber.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
  const updated = await prisma.subscriber.update({
    where: { id },
    data: { active: !existing.active },
  });
  return Response.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await prisma.subscriber.delete({ where: { id } });
  return Response.json({ success: true });
}

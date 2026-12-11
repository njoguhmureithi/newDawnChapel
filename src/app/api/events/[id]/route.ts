import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { eventSchema } from '@/lib/validations';

/** Per-event CRUD. PUT/DELETE require an admin session. */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { rsvps: true },
  });
  if (!event || !event.published) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
  return Response.json(event);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = eventSchema.parse(await req.json());
  const event = await prisma.event.update({
    where: { id },
    data: {
      title: body.title,
      description: body.description,
      date: new Date(body.date),
      time: body.time,
      location: body.location,
      capacity: body.capacity,
      flierUrl: body.flierUrl,
      published: body.published,
    },
  });
  return Response.json(event);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await prisma.event.delete({ where: { id } });
  return Response.json({ success: true });
}

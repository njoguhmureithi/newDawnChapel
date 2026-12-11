import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { eventSchema } from '@/lib/validations';

export async function GET() {
  const now = new Date();
  const events = await prisma.event.findMany({
    where: { published: true },
    include: { rsvps: true },
    orderBy: { date: 'asc' },
  });
  const upcoming = events.filter((e) => e.date >= now);
  const past = events.filter((e) => e.date < now).reverse();
  return Response.json({ upcoming, past });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const body = eventSchema.parse(await req.json());
  const event = await prisma.event.create({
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
  return Response.json(event, { status: 201 });
}

// Always render dynamically — content is read from the database on every
// request so admin changes are visible to every device immediately.
export const dynamic = "force-dynamic";

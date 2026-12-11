import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { subscriberSchema } from '@/lib/validations';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const subscribers = await prisma.subscriber.findMany({
    orderBy: { subscribedAt: 'desc' },
  });
  return Response.json(subscribers);
}

export async function POST(req: NextRequest) {
  const body = subscriberSchema.parse(await req.json());
  const existing = await prisma.subscriber.findUnique({ where: { email: body.email } });
  if (existing) {
    return Response.json({ error: 'Already subscribed' }, { status: 409 });
  }
  const subscriber = await prisma.subscriber.create({
    data: { email: body.email, name: body.name },
  });
  return Response.json(subscriber, { status: 201 });
}

// Always render dynamically — content is read from the database on every
// request so admin changes are visible to every device immediately.
export const dynamic = "force-dynamic";

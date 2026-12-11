import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { devotionSchema } from '@/lib/validations';

export async function GET() {
  const devotions = await prisma.devotion.findMany({
    where: { published: true },
    orderBy: { date: 'desc' },
  });
  return Response.json(devotions);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const body = devotionSchema.parse(await req.json());
  const devotion = await prisma.devotion.create({
    data: {
      title: body.title,
      scripture: body.scripture,
      content: body.content,
      date: new Date(body.date),
      published: body.published,
    },
  });
  return Response.json(devotion, { status: 201 });
}

// Always render dynamically — content is read from the database on every
// request so admin changes are visible to every device immediately.
export const dynamic = "force-dynamic";

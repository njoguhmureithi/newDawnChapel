import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { leaderSchema } from '@/lib/validations';

export async function GET() {
  const leaders = await prisma.leader.findMany({
    where: { published: true },
    orderBy: { sortOrder: 'asc' },
  });
  return Response.json(leaders);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const body = leaderSchema.parse(await req.json());
  const leader = await prisma.leader.create({
    data: {
      name: body.name,
      department: body.department,
      description: body.description,
      imageUrl: body.imageUrl,
      sortOrder: body.sortOrder,
      published: body.published,
    },
  });
  return Response.json(leader, { status: 201 });
}

// Always render dynamically — content is read from the database on every
// request so admin changes are visible to every device immediately.
export const dynamic = "force-dynamic";

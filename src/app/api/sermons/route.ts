import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sermonSchema } from '@/lib/validations';

export async function GET() {
  const sermons = await prisma.sermon.findMany({
    where: { published: true },
    orderBy: { date: 'desc' },
  });
  return Response.json(sermons);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const body = sermonSchema.parse(await req.json());
  const sermon = await prisma.sermon.create({
    data: {
      title: body.title,
      speaker: body.speaker,
      date: new Date(body.date),
      duration: body.duration,
      thumbnailUrl: body.thumbnailUrl,
      youtubeId: body.youtubeId,
      description: body.description,
      published: body.published,
    },
  });
  return Response.json(sermon, { status: 201 });
}

// Always render dynamically — content is read from the database on every
// request so admin changes are visible to every device immediately.
export const dynamic = "force-dynamic";

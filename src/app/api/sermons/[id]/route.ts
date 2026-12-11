import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sermonSchema } from '@/lib/validations';

/** Per-sermon CRUD. PUT/DELETE require an admin session. */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const sermon = await prisma.sermon.findUnique({ where: { id } });
  if (!sermon || !sermon.published) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
  return Response.json(sermon);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = sermonSchema.parse(await req.json());
  const sermon = await prisma.sermon.update({
    where: { id },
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
  return Response.json(sermon);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await prisma.sermon.delete({ where: { id } });
  return Response.json({ success: true });
}

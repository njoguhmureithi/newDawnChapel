import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { devotionSchema } from '@/lib/validations';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const devotion = await prisma.devotion.findUnique({ where: { id } });
  if (!devotion || !devotion.published) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
  return Response.json(devotion);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = devotionSchema.parse(await req.json());
  const devotion = await prisma.devotion.update({
    where: { id },
    data: {
      title: body.title,
      scripture: body.scripture,
      content: body.content,
      date: new Date(body.date),
      published: body.published,
    },
  });
  return Response.json(devotion);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await prisma.devotion.delete({ where: { id } });
  return Response.json({ success: true });
}

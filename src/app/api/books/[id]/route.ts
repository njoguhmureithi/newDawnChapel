import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { bookSchema } from '@/lib/validations';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await prisma.book.findUnique({ where: { id } });
  if (!book) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(book);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = bookSchema.parse(await req.json());
  const book = await prisma.book.update({
    where: { id },
    data: {
      title: body.title,
      author: body.author,
      description: body.description,
      excerpt: body.excerpt,
      coverUrl: body.coverUrl,
      status: body.status,
      publishDate: new Date(body.publishDate),
      pages: body.pages,
      isbn: body.isbn,
      price: body.price,
      buyUrl: body.buyUrl,
      genre: body.genre,
    },
  });
  return Response.json(book);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await prisma.book.delete({ where: { id } });
  return Response.json({ success: true });
}

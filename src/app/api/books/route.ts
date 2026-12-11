import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { bookSchema } from '@/lib/validations';

export async function GET() {
  const books = await prisma.book.findMany({ orderBy: { publishDate: 'desc' } });
  return Response.json(books);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const body = bookSchema.parse(await req.json());
  const book = await prisma.book.create({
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
  return Response.json(book, { status: 201 });
}

// Always render dynamically — content is read from the database on every
// request so admin changes are visible to every device immediately.
export const dynamic = "force-dynamic";

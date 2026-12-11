import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(1),
  type: z.enum(['newsletter', 'article', 'magazine', 'pdf']).default('pdf'),
  publishDate: z.string().datetime(),
  description: z.string().min(1),
  excerpt: z.string().optional(),
  author: z.string().optional(),
  pages: z.number().int().default(0),
  fileFormat: z.enum(['pdf', 'ppt', 'docx', 'epub']).default('pdf'),
  fileSize: z.string().optional(),
  fileUrl: z.string().url().optional().or(z.string().optional()),
  coverUrl: z.string().url().optional().or(z.string().optional()),
  published: z.boolean().default(true),
});

export async function GET() {
  try {
    const items = await prisma.publication.findMany({
      where: { published: true },
      orderBy: { publishDate: 'desc' },
    });
    return NextResponse.json(items);
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = createSchema.parse(await req.json());
    const item = await prisma.publication.create({ data: body });
    return NextResponse.json(item, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Failed' }, { status: 400 });
  }
}

// Always render dynamically — content is read from the database on every
// request so admin changes are visible to every device immediately.
export const dynamic = "force-dynamic";

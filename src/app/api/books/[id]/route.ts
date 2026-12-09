import { prisma } from '@/lib/prisma';
import { createCrudHandlers } from '@/lib/crud-factory';
import type { PrimitiveRecord } from '@/lib/crud-factory';
import { bookInputSchema } from '@/lib/validation';
import { sanitizeStringFields, withDefaults, lowerEnum } from '@/lib/entity-helpers';
import type { BookStatus } from '@/lib/types';

function toPublic(row: unknown): PrimitiveRecord {
  const r = row as PrimitiveRecord;
  return { ...r, status: lowerEnum<BookStatus>(r.status) };
}

const textFields = ['title', 'author', 'description', 'excerpt', 'genre'];

const factory = createCrudHandlers({
  resource: 'Book',
  schema: bookInputSchema,
  delegate: prisma.book,
  orderBy: { publishDate: 'desc' },
  publicWhere: { published: true },
  toPublic,
  buildCreateData: (data) =>
    withDefaults(
      sanitizeStringFields(
        { ...data, status: String(data.status ?? 'forthcoming').toUpperCase() },
        textFields,
        ['coverUrl', 'buyUrl'],
      ),
      { published: true, pages: 0 },
    ),
  buildUpdateData: (data) =>
    sanitizeStringFields(
      {
        ...data,
        ...(data.status !== undefined ? { status: String(data.status).toUpperCase() } : {}),
      },
      textFields,
      ['coverUrl', 'buyUrl'],
    ),
  s3UrlFields: ['coverUrl'],
});

export const GET = factory.getItem;
export const PATCH = factory.PATCH;
export const DELETE = factory.DELETE;

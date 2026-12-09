import { prisma } from '@/lib/prisma';
import { createCrudHandlers } from '@/lib/crud-factory';
import type { PrimitiveRecord } from '@/lib/crud-factory';
import { publicationInputSchema } from '@/lib/validation';
import { sanitizeStringFields, withDefaults, lowerEnum } from '@/lib/entity-helpers';

function toPublic(row: unknown): PrimitiveRecord {
  const r = row as PrimitiveRecord;
  return { ...r, type: lowerEnum(r.type), fileFormat: lowerEnum(r.fileFormat) };
}

const textFields = ['title', 'description', 'excerpt', 'author'];

const factory = createCrudHandlers({
  resource: 'Publication',
  schema: publicationInputSchema,
  delegate: prisma.publication,
  orderBy: { publishDate: 'desc' },
  publicWhere: { published: true },
  toPublic,
  buildCreateData: (data) =>
    withDefaults(
      sanitizeStringFields(
        {
          ...data,
          type: String(data.type ?? 'pdf').toUpperCase(),
          fileFormat: String(data.fileFormat ?? 'pdf').toUpperCase(),
        },
        textFields,
        ['coverUrl', 'fileUrl'],
      ),
      { published: true, pages: 0 },
    ),
  buildUpdateData: (data) =>
    sanitizeStringFields(
      {
        ...data,
        ...(data.type !== undefined ? { type: String(data.type).toUpperCase() } : {}),
        ...(data.fileFormat !== undefined ? { fileFormat: String(data.fileFormat).toUpperCase() } : {}),
      },
      textFields,
      ['coverUrl', 'fileUrl'],
    ),
  s3UrlFields: ['fileUrl', 'coverUrl'],
});

export const GET = factory.getItem;
export const PATCH = factory.PATCH;
export const DELETE = factory.DELETE;

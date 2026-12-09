import { prisma } from '@/lib/prisma';
import { createCrudHandlers } from '@/lib/crud-factory';
import { sermonInputSchema } from '@/lib/validation';
import { sanitizeStringFields, withDefaults } from '@/lib/entity-helpers';

const factory = createCrudHandlers({
  resource: 'Sermon',
  schema: sermonInputSchema,
  delegate: prisma.sermon,
  orderBy: { date: 'desc' },
  publicWhere: { published: true },
  toPublic: (row) => row,
  buildCreateData: (data) =>
    withDefaults(sanitizeStringFields(data, ['title', 'speaker', 'description'], ['thumbnailUrl']), {
      published: true,
    }),
  buildUpdateData: (data) =>
    sanitizeStringFields(data, ['title', 'speaker', 'description'], ['thumbnailUrl']),
  uniqueConflictHint: 'A sermon with this YouTube video id already exists',
});

export const GET = factory.getItem;
export const PATCH = factory.PATCH;
export const DELETE = factory.DELETE;

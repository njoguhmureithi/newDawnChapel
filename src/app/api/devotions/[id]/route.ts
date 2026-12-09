import { prisma } from '@/lib/prisma';
import { createCrudHandlers } from '@/lib/crud-factory';
import { devotionInputSchema } from '@/lib/validation';
import { sanitizeStringFields, withDefaults } from '@/lib/entity-helpers';

const factory = createCrudHandlers({
  resource: 'Devotion',
  schema: devotionInputSchema,
  delegate: prisma.devotion,
  orderBy: { date: 'desc' },
  publicWhere: { published: true },
  toPublic: (row) => row,
  buildCreateData: (data) =>
    withDefaults(sanitizeStringFields(data, ['title', 'scripture', 'content']), {
      published: true,
    }),
  buildUpdateData: (data) => sanitizeStringFields(data, ['title', 'scripture', 'content']),
});

export const GET = factory.getItem;
export const PATCH = factory.PATCH;
export const DELETE = factory.DELETE;

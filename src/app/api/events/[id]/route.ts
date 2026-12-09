import { prisma } from '@/lib/prisma';
import { createCrudHandlers } from '@/lib/crud-factory';
import { eventInputSchema } from '@/lib/validation';
import { sanitizeStringFields, withDefaults } from '@/lib/entity-helpers';

const factory = createCrudHandlers({
  resource: 'Event',
  schema: eventInputSchema,
  delegate: prisma.event,
  orderBy: { date: 'desc' },
  publicWhere: { published: true },
  toPublic: (row) => row,
  buildCreateData: (data) =>
    withDefaults(sanitizeStringFields(data, ['title', 'description'], ['flierUrl']), {
      published: true,
      capacity: 0,
    }),
  buildUpdateData: (data) => sanitizeStringFields(data, ['title', 'description'], ['flierUrl']),
  s3UrlFields: ['flierUrl'],
});

export const GET = factory.getItem;
export const PATCH = factory.PATCH;
export const DELETE = factory.DELETE;

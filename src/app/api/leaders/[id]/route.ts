import { prisma } from '@/lib/prisma';
import { createCrudHandlers } from '@/lib/crud-factory';
import { leaderInputSchema } from '@/lib/validation';
import { sanitizeStringFields, withDefaults } from '@/lib/entity-helpers';

const factory = createCrudHandlers({
  resource: 'Leader',
  schema: leaderInputSchema,
  delegate: prisma.leader,
  orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  publicWhere: { published: true },
  toPublic: (row) => row,
  buildCreateData: (data) =>
    withDefaults(sanitizeStringFields(data, ['name', 'department', 'description'], ['photoUrl']), {
      published: true,
      order: 0,
    }),
  buildUpdateData: (data) =>
    sanitizeStringFields(data, ['name', 'department', 'description'], ['photoUrl']),
  s3UrlFields: ['photoUrl'],
});

export const GET = factory.getItem;
export const PATCH = factory.PATCH;
export const DELETE = factory.DELETE;

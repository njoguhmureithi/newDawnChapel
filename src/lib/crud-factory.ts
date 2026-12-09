import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { jsonError, parseBody, parsePagination, requireAdmin } from '@/lib/api';
import { keyFromOwnUrl, tryDeleteObjectForKey } from '@/lib/s3';

/**
 * Generic CRUD route factory for admin-editable content entities.
 *
 * Gives every entity the same contract:
 *   GET  /api/{entity}        — public, paginated, published rows only
 *   GET  /api/{entity}?scope=all — admin only, includes drafts
 *   POST /api/{entity}        — admin only (zod-validated)
 *   GET    /api/{entity}/{id} — public if published, admin sees drafts
 *   PATCH  /api/{entity}/{id} — admin only
 *   DELETE /api/{entity}/{id} — admin only (+ S3 object cleanup)
 */

export type PrimitiveRecord = Record<string, unknown>;

/** Loose structural view of a Prisma delegate (any-args, unknown rows). */
export type CrudDelegate = {
  findMany(args?: any): Promise<unknown[]>;
  count(args?: any): Promise<number>;
  findUnique(args: any): Promise<any>;
  create(args: any): Promise<any>;
  update(args: any): Promise<any>;
  delete(args: any): Promise<any>;
};

export interface CrudConfig {
  resource: string;
  schema: z.ZodObject;
  /** Prisma delegate, typed loosely on purpose — each route passes its own. */
  delegate: CrudDelegate;
  orderBy: Record<string, 'asc' | 'desc'> | Array<Record<string, 'asc' | 'desc'>>;
  /** Where clause used for public reads, e.g. { published: true }. */
  publicWhere: Record<string, unknown>;
  /** Map a raw Prisma row to its public JSON shape (enums → lowercase etc.). */
  toPublic: (row: unknown) => unknown;
  /** Fill create-time defaults + sanitize text/url fields. */
  buildCreateData: (data: Record<string, unknown>) => Record<string, unknown>;
  /** Sanitize text/url fields for PATCH (undefined stays undefined). */
  buildUpdateData: (data: Record<string, unknown>) => Record<string, unknown>;
  /** Record fields holding our own S3 URLs whose objects are deleted with the row. */
  s3UrlFields?: string[];
  /** Uniqueness conflict message support (e.g. Sermon.youtubeId). */
  uniqueConflictHint?: string;
}

export function createCrudHandlers(config: CrudConfig) {
  // -------------------------------------------------------------------------
  // GET /api/{entity}      public (published only, paginated)
  // POST /api/{entity}     admin
  // -------------------------------------------------------------------------
  async function GET(request: Request) {
    const session = await requireAdmin();
    const url = new URL(request.url);
    const scopeAll = url.searchParams.get('scope') === 'all';
    const where = scopeAll && session ? {} : config.publicWhere;

    const { skip, take, page, pageSize } = parsePagination(request);
    const [rows, total] = await Promise.all([
      config.delegate.findMany({ where, orderBy: config.orderBy, skip, take }),
      config.delegate.count({ where }),
    ]);
    return NextResponse.json({
      items: rows.map(config.toPublic),
      total,
      page,
      pageSize,
    });
  }

  async function POST(request: Request) {
    const session = await requireAdmin();
    if (!session) return jsonError('Unauthorized', 401);

    const parsed = await parseBody(request, config.schema);
    if (!parsed.ok) return parsed.response;

    const data = config.buildCreateData(parsed.data as Record<string, unknown>);
    try {
      const row = await config.delegate.create({ data });
      return NextResponse.json(config.toPublic(row), { status: 201 });
    } catch (err) {
      return createErrorResponse(err, config);
    }
  }

  // -------------------------------------------------------------------------
  // GET    /api/{entity}/{id}
  // PATCH  /api/{entity}/{id}
  // DELETE /api/{entity}/{id}
  // -------------------------------------------------------------------------
  async function getItem(_request: Request, ctx: { params: Promise<{ id: string }> }) {
    const { id } = await ctx.params;
    const row = await config.delegate.findUnique({ where: { id } });
    if (!row) return jsonError(`${config.resource} not found`, 404);

    const session = await requireAdmin();
    if (!session) {
      const published = (row as PrimitiveRecord).published;
      if (published !== true) return jsonError(`${config.resource} not found`, 404);
    }
    return NextResponse.json(config.toPublic(row));
  }

  async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
    const session = await requireAdmin();
    if (!session) return jsonError('Unauthorized', 401);

    const { id } = await ctx.params;
    const existing = await config.delegate.findUnique({ where: { id } });
    if (!existing) {
      return jsonError(`${config.resource} not found`, 404);
    }

    const parsed = await parseBody(request, config.schema.partial());
    if (!parsed.ok) return parsed.response;

    const data = config.buildUpdateData(parsed.data as Record<string, unknown>);
    try {
      const row = await config.delegate.update({ where: { id }, data });
      return NextResponse.json(config.toPublic(row));
    } catch (err) {
      return createErrorResponse(err, config);
    }
  }

  async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
    const session = await requireAdmin();
    if (!session) return jsonError('Unauthorized', 401);

    const { id } = await ctx.params;
    const existing = (await config.delegate.findUnique({ where: { id } })) as
      | PrimitiveRecord
      | null;
    if (!existing) return jsonError(`${config.resource} not found`, 404);

    // Delete backing S3 objects for our own uploads (best-effort).
    for (const field of config.s3UrlFields ?? []) {
      const url = existing[field];
      if (typeof url === 'string') {
        await tryDeleteObjectForKey(keyFromOwnUrl(url));
      }
    }

    await config.delegate.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  }

  return { GET, POST, getItem, PATCH, DELETE };
}

function createErrorResponse(err: unknown, config: CrudConfig) {
  const message = err instanceof Error ? err.message : String(err);
  if (/Unique constraint/i.test(message) && config.uniqueConflictHint) {
    return jsonError(config.uniqueConflictHint, 409);
  }
  console.error(`${config.resource} write failed:`, err);
  return jsonError(`Failed to save ${config.resource.toLowerCase()}`, 500);
}

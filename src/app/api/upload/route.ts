import { NextResponse } from 'next/server';
import { jsonError, parseBody, requireAdmin } from '@/lib/api';
import { uploadRequestSchema } from '@/lib/validation';
import {
  UPLOAD_RULES,
  buildKey,
  isS3Configured,
  presignPutUrl,
  publicUrlFor,
  s3NotConfiguredError,
} from '@/lib/s3';

/**
 * POST /api/upload — admin only. Validates kind + MIME + size and returns a
 * short-lived presigned PUT URL. The browser uploads the bytes directly to
 * object storage; the returned public URL is then stored on the record.
 */
export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  if (!isS3Configured()) {
    const { error, status } = s3NotConfiguredError();
    return jsonError(error, status);
  }

  const parsed = await parseBody(request, uploadRequestSchema);
  if (!parsed.ok) return parsed.response;

  const { kind, fileName, contentType, sizeBytes } = parsed.data;
  const rules = UPLOAD_RULES[kind];

  if (!rules.mimes.includes(contentType)) {
    return jsonError(
      `Unsupported file type "${contentType}" for ${kind}. Allowed: ${rules.mimes.join(', ')}`,
      400,
    );
  }
  if (sizeBytes > rules.maxBytes) {
    const mb = Math.round(rules.maxBytes / (1024 * 1024));
    return jsonError(`File exceeds the ${mb} MB limit for ${kind}.`, 400);
  }

  const key = buildKey(rules.prefix, fileName);
  const uploadUrl = await presignPutUrl(key, contentType);

  return NextResponse.json({
    uploadUrl,
    publicUrl: publicUrlFor(key),
    key,
    expiresIn: 900,
  });
}

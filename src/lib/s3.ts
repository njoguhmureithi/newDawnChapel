import { randomUUID } from 'crypto';
import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PutObjectCommand } from '@aws-sdk/client-s3';

/**
 * S3-compatible upload support (AWS S3, Cloudflare R2, MinIO, Wasabi...).
 *
 * Flow: admin asks /api/upload for a presigned PUT URL (per-kind MIME and
 * size rules), uploads the bytes directly from the browser, then stores the
 * returned public URL on the record. When a record is deleted the API also
 * deletes the backing object via deleteObjectForKey.
 */

const REGION = process.env.S3_REGION || 'us-east-1';
const BUCKET = process.env.S3_BUCKET ?? '';
const ACCESS_KEY = process.env.S3_ACCESS_KEY_ID ?? '';
const SECRET_KEY = process.env.S3_SECRET_ACCESS_KEY ?? '';
const ENDPOINT = process.env.S3_ENDPOINT ?? '';
const PUBLIC_BASE_URL = (process.env.S3_PUBLIC_BASE_URL ?? '').replace(/\/+$/, '');

export function isS3Configured(): boolean {
  return Boolean(BUCKET && ACCESS_KEY && SECRET_KEY);
}

export function s3NotConfiguredError() {
  return {
    error: 'Object storage is not configured. Set the S3_* environment variables.',
    status: 503 as const,
  };
}

let client: S3Client | null = null;

function getClient(): S3Client {
  if (!client) {
    client = new S3Client({
      region: REGION,
      ...(ENDPOINT ? { endpoint: ENDPOINT, forcePathStyle: true } : {}),
      credentials: { accessKeyId: ACCESS_KEY, secretAccessKey: SECRET_KEY },
    });
  }
  return client;
}

// ---------------------------------------------------------------------------
// Per-kind upload rules (type + size limits)
// ---------------------------------------------------------------------------

const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const DOC_MIMES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/epub+zip',
];

export interface UploadKindRule {
  prefix: string;
  mimes: string[];
  maxBytes: number;
}

export const UPLOAD_RULES: Record<
  'sermon-thumbnail' | 'publication-file' | 'event-poster' | 'book-cover',
  UploadKindRule
> = {
  'sermon-thumbnail': { prefix: 'sermon-thumbnails', mimes: IMAGE_MIMES, maxBytes: 5 * 1024 * 1024 },
  'event-poster': { prefix: 'event-posters', mimes: IMAGE_MIMES, maxBytes: 5 * 1024 * 1024 },
  'book-cover': { prefix: 'book-covers', mimes: IMAGE_MIMES, maxBytes: 5 * 1024 * 1024 },
  'publication-file': { prefix: 'publication-files', mimes: [...DOC_MIMES, ...IMAGE_MIMES], maxBytes: 25 * 1024 * 1024 },
};

// ---------------------------------------------------------------------------
// Keys + URLs
// ---------------------------------------------------------------------------

function safeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(-100) || 'file';
}

export function buildKey(prefix: string, fileName: string): string {
  return `${prefix}/${randomUUID()}-${safeFileName(fileName)}`;
}

export function publicUrlFor(key: string): string {
  if (PUBLIC_BASE_URL) return `${PUBLIC_BASE_URL}/${key}`;
  return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
}

/** Reverse-map one of our own public URLs back to the object key, or null. */
export function keyFromOwnUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const bases = [PUBLIC_BASE_URL, `https://${BUCKET}.s3.${REGION}.amazonaws.com`].filter(Boolean);
  for (const base of bases) {
    if (base && url.startsWith(`${base}/`)) {
      return url.slice(base.length + 1);
    }
  }
  // Path-style endpoint fallback (MinIO etc.)
  if (ENDPOINT) {
    const base = `${ENDPOINT.replace(/\/+$/, '')}/${BUCKET}/`;
    if (url.startsWith(base)) return url.slice(base.length);
  }
  return null;
}

// ---------------------------------------------------------------------------
// Operations
// ---------------------------------------------------------------------------

export async function presignPutUrl(key: string, contentType: string, expiresIn = 900) {
  const command = new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType });
  return getSignedUrl(getClient(), command, { expiresIn });
}

export async function deleteObjectForKey(key: string) {
  await getClient().send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

/** Best-effort delete (logs, never throws — record deletion must succeed). */
export async function tryDeleteObjectForKey(key: string | null) {
  if (!key) return;
  try {
    await deleteObjectForKey(key);
  } catch (err) {
    console.error(`Failed to delete object ${key}:`, err);
  }
}

'use client';

import { apiFetch } from '@/lib/api-client';

/** Shared client-side helpers for the admin managers. */

export interface AdminStats {
  devotions: number;
  sermons: number;
  publications: number;
  books: number;
  events: number;
  subscribers: number;
  rsvps: number;
  pendingPurchases: number;
  contributionsTotal: number;
  admins: number;
}

/**
 * Ask the API for a presigned upload URL, upload the file directly to object
 * storage, and return the public URL. Throws with a readable message.
 */
export async function uploadFile(
  kind: 'sermon-thumbnail' | 'publication-file' | 'event-poster' | 'book-cover',
  file: File,
): Promise<string> {
  const presigned = await apiFetch<{ uploadUrl: string; publicUrl: string }>('/api/upload', {
    method: 'POST',
    body: JSON.stringify({
      kind,
      fileName: file.name,
      contentType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
    }),
  });

  const res = await fetch(presigned.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });
  if (!res.ok) {
    throw new Error(`Upload failed (${res.status})`);
  }
  return presigned.publicUrl;
}

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong';
}

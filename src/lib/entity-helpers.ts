import { sanitizeText, sanitizeUrl } from '@/lib/sanitize';
import type { PrimitiveRecord } from '@/lib/crud-factory';

/**
 * Field-level helpers shared by the entity route files. Undefined values pass
 * through untouched (PATCH semantics); present values are sanitized.
 */

export function sanitizeStringFields(
  data: PrimitiveRecord,
  textFields: string[],
  urlFields: string[] = [],
): PrimitiveRecord {
  const out: PrimitiveRecord = { ...data };
  for (const field of textFields) {
    const value = out[field];
    if (typeof value === 'string') out[field] = sanitizeText(value);
  }
  for (const field of urlFields) {
    if (out[field] !== undefined) {
      out[field] = sanitizeUrl(out[field] as string | null | undefined);
    }
  }
  return out;
}

export function withDefaults(
  data: PrimitiveRecord,
  defaults: PrimitiveRecord,
): PrimitiveRecord {
  const out: PrimitiveRecord = { ...data };
  for (const [key, value] of Object.entries(defaults)) {
    if (out[key] === undefined) out[key] = value;
  }
  return out;
}

export function lowerEnum<T extends string>(value: unknown): T {
  return typeof value === 'string' ? (value.toLowerCase() as T) : (value as T);
}

export function isoOrNull(value: unknown): string | null {
  return value instanceof Date ? value.toISOString() : value === null ? null : (value as string);
}

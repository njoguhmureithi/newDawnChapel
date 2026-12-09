import sanitizeHtml from 'sanitize-html';

/**
 * Sanitization helpers applied to EVERY free-text field before it is stored
 * via the API. Content coming back out of the database is rendered as plain
 * text by React (auto-escaped), and these helpers guarantee no markup, script
 * or event-handler payload ever enters storage in the first place.
 */

/** Strip all tags — for plain-text fields (titles, bodies, names, etc.). */
export function sanitizeText(input: string): string {
  return sanitizeHtml(input, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'discard',
  }).trim();
}

/** Allow a minimal rich-text subset — reserved for future rich-text fields. */
export function sanitizeRichText(input: string): string {
  return sanitizeHtml(input, {
    allowedTags: [
      'p', 'br', 'strong', 'em', 'b', 'i', 'u', 'ul', 'ol', 'li',
      'blockquote', 'h3', 'h4', 'code', 'pre', 'a',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
    },
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', {
        rel: 'noopener noreferrer nofollow',
        target: '_blank',
      }),
    },
    allowedSchemes: ['http', 'https', 'mailto'],
  }).trim();
}

/** Sanitize a user-supplied URL (only http(s) is allowed). */
export function sanitizeUrl(input: string | null | undefined): string | null {
  const value = (input ?? '').trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) return null;
  return value;
}

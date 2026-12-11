'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Devotion,
  Sermon,
  Publication,
  EventItem,
  Book,
} from './types';

/**
 * Client-side cache of the chapel's editable content.
 *
 * The AUTHORITATIVE source of truth is the Prisma database, read and written
 * through the /api/* routes. This Zustand store is only a client-side cache:
 *
 *   - On mount, `syncFromApi()` (called from view-router.tsx) pulls the latest
 *     content from the API into the store.
 *   - Every mutation action below performs the POST/PUT/DELETE against the API
 *     FIRST and only updates the local cache from the server's response on
 *     success. On failure it throws, so the admin sees an error toast and the
 *     cache is never left out of sync with the database.
 *
 * This is what makes admin changes take effect globally: because every change
 * is written to the shared database (not to localStorage), any other device
 * that loads the site — and runs syncFromApi — sees the same data. Previously
 * mutations only updated localStorage and the API call was fire-and-forget that
 * silently swallowed the 401, so changes never reached the database.
 */

export interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  active: boolean;
  subscribedAt: string;
}

export interface Rsvp {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  guests: number;
  createdAt: string;
}

export interface BookPurchase {
  id: string;
  bookId: string;
  bookTitle: string;
  buyerName: string;
  email: string;
  phone: string;
  amount: string;
  paymentMethod: 'mpesa' | 'cash';
  createdAt: string;
}

/**
 * Perform a JSON fetch against the API and return the parsed response.
 *
 * Throws an Error (carrying the server's `error` message when present) on any
 * non-2xx response, so callers can surface the failure instead of silently
 * dropping it. Same-origin credentials are sent automatically, so the NextAuth
 * session cookie authorizes admin routes.
 */
async function apiFetch<T>(
  url: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      /* non-JSON body */
    }
  }
  if (!res.ok) {
    const msg =
      data && typeof data === 'object' && 'error' in data
        ? String((data as { error?: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

interface ContentState {
  devotions: Devotion[];
  sermons: Sermon[];
  publications: Publication[];
  events: EventItem[];
  subscribers: Subscriber[];
  rsvps: Rsvp[];
  books: Book[];
  bookPurchases: BookPurchase[];

  // Devotions
  addDevotion: (data: Omit<Devotion, 'id'>) => Promise<void>;
  updateDevotion: (id: string, data: Omit<Devotion, 'id'>) => Promise<void>;
  deleteDevotion: (id: string) => Promise<void>;

  // Sermons
  addSermon: (data: Omit<Sermon, 'id'>) => Promise<void>;
  updateSermon: (id: string, data: Omit<Sermon, 'id'>) => Promise<void>;
  deleteSermon: (id: string) => Promise<void>;

  // Publications
  addPublication: (data: Omit<Publication, 'id'>) => Promise<void>;
  updatePublication: (id: string, data: Omit<Publication, 'id'>) => Promise<void>;
  deletePublication: (id: string) => Promise<void>;

  // Events
  addEvent: (data: Omit<EventItem, 'id' | 'rsvps'>) => Promise<void>;
  updateEvent: (id: string, data: Omit<EventItem, 'id' | 'rsvps'>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  // Subscribers
  addSubscriber: (data: { email: string; name?: string }) => Promise<boolean>;
  deleteSubscriber: (id: string) => Promise<void>;
  toggleSubscriberActive: (id: string) => Promise<void>;

  // RSVPs
  addRsvp: (data: Omit<Rsvp, 'id' | 'createdAt'>) => Promise<void>;

  // Books
  addBook: (data: Omit<Book, 'id'>) => Promise<void>;
  updateBook: (id: string, data: Omit<Book, 'id'>) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;

  // Book purchases — public form submissions (no API route yet, local only)
  addBookPurchase: (data: Omit<BookPurchase, 'id' | 'createdAt'>) => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useContentStore = create<ContentState>()(
  persist(
    (set) => ({
      devotions: [],
      sermons: [],
      publications: [],
      events: [],
      subscribers: [],
      rsvps: [],
      books: [],
      bookPurchases: [],

      // ---- Devotions ----
      addDevotion: async (data) => {
        const created = await apiFetch<Devotion>('/api/devotions', 'POST', {
          ...data,
          date: toApiDate(data.date),
          published: true,
        });
        set((s) => ({ devotions: [created, ...s.devotions] }));
      },
      updateDevotion: async (id, data) => {
        const updated = await apiFetch<Devotion>(`/api/devotions/${id}`, 'PUT', {
          ...data,
          date: toApiDate(data.date),
          published: true,
        });
        set((s) => ({
          devotions: s.devotions.map((d) => (d.id === id ? updated : d)),
        }));
      },
      deleteDevotion: async (id) => {
        await apiFetch(`/api/devotions/${id}`, 'DELETE');
        set((s) => ({ devotions: s.devotions.filter((d) => d.id !== id) }));
      },

      // ---- Sermons ----
      addSermon: async (data) => {
        const created = await apiFetch<Sermon>('/api/sermons', 'POST', {
          ...data,
          date: toApiDate(data.date),
          thumbnailUrl: optionalUrl(data.thumbnailUrl),
          published: true,
        });
        set((s) => ({ sermons: [created, ...s.sermons] }));
      },
      updateSermon: async (id, data) => {
        const updated = await apiFetch<Sermon>(`/api/sermons/${id}`, 'PUT', {
          ...data,
          date: toApiDate(data.date),
          thumbnailUrl: optionalUrl(data.thumbnailUrl),
          published: true,
        });
        set((s) => ({
          sermons: s.sermons.map((m) => (m.id === id ? updated : m)),
        }));
      },
      deleteSermon: async (id) => {
        await apiFetch(`/api/sermons/${id}`, 'DELETE');
        set((s) => ({ sermons: s.sermons.filter((m) => m.id !== id) }));
      },

      // ---- Publications ----
      addPublication: async (data) => {
        const created = await apiFetch<Publication>('/api/publications', 'POST', {
          ...data,
          publishDate: toApiDate(data.publishDate),
          fileUrl: optionalUrl(data.fileUrl),
          coverUrl: optionalUrl(data.coverUrl),
          published: true,
        });
        set((s) => ({ publications: [created, ...s.publications] }));
      },
      updatePublication: async (id, data) => {
        const updated = await apiFetch<Publication>(`/api/publications/${id}`, 'PUT', {
          ...data,
          publishDate: toApiDate(data.publishDate),
          fileUrl: optionalUrl(data.fileUrl),
          coverUrl: optionalUrl(data.coverUrl),
          published: true,
        });
        set((s) => ({
          publications: s.publications.map((p) => (p.id === id ? updated : p)),
        }));
      },
      deletePublication: async (id) => {
        await apiFetch(`/api/publications/${id}`, 'DELETE');
        set((s) => ({
          publications: s.publications.filter((p) => p.id !== id),
        }));
      },

      // ---- Events ----
      addEvent: async (data) => {
        const created = await apiFetch<EventItem>('/api/events', 'POST', {
          ...data,
          date: toApiDate(data.date),
          flierUrl: optionalUrl(data.flierUrl),
          published: true,
        });
        // A freshly created event has no RSVPs yet; ensure the field exists so
        // the EventItem shape stays consistent for the UI.
        set((s) => ({ events: [{ ...created, rsvps: [] }, ...s.events] }));
      },
      updateEvent: async (id, data) => {
        const updated = await apiFetch<EventItem>(`/api/events/${id}`, 'PUT', {
          ...data,
          date: toApiDate(data.date),
          flierUrl: optionalUrl(data.flierUrl),
          published: true,
        });
        set((s) => ({
          events: s.events.map((e) => (e.id === id ? { ...e, ...updated } : e)),
        }));
      },
      deleteEvent: async (id) => {
        await apiFetch(`/api/events/${id}`, 'DELETE');
        set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
      },

      // ---- Subscribers ----
      addSubscriber: async ({ email, name }) => {
        try {
          const created = await apiFetch<Subscriber>('/api/subscribers', 'POST', {
            email,
            name,
          });
          set((s) => ({ subscribers: [created, ...s.subscribers] }));
          return true;
        } catch {
          // 409 Conflict (already subscribed) or network error → not a new signup.
          return false;
        }
      },
      deleteSubscriber: async (id) => {
        await apiFetch(`/api/subscribers/${id}`, 'DELETE');
        set((s) => ({
          subscribers: s.subscribers.filter((sub) => sub.id !== id),
        }));
      },
      toggleSubscriberActive: async (id) => {
        const updated = await apiFetch<Subscriber>(`/api/subscribers/${id}`, 'PATCH');
        set((s) => ({
          subscribers: s.subscribers.map((sub) => (sub.id === id ? updated : sub)),
        }));
      },

      // ---- RSVPs ----
      addRsvp: async (data) => {
        const created = await apiFetch<Rsvp>(
          `/api/events/${data.eventId}/rsvp`,
          'POST',
          data,
        );
        set((s) => ({
          rsvps: [created, ...s.rsvps],
          // Also bump the event's rsvps array so the public spots-left count updates.
          events: s.events.map((e) =>
            e.id === data.eventId
              ? { ...e, rsvps: [...e.rsvps, { guests: data.guests }] }
              : e,
          ),
        }));
      },

      // ---- Books ----
      addBook: async (data) => {
        const created = await apiFetch<Book>('/api/books', 'POST', {
          ...data,
          publishDate: toApiDate(data.publishDate),
          buyUrl: optionalUrl(data.buyUrl),
          published: true,
        });
        set((s) => ({ books: [created, ...s.books] }));
      },
      updateBook: async (id, data) => {
        const updated = await apiFetch<Book>(`/api/books/${id}`, 'PUT', {
          ...data,
          publishDate: toApiDate(data.publishDate),
          buyUrl: optionalUrl(data.buyUrl),
          published: true,
        });
        set((s) => ({ books: s.books.map((b) => (b.id === id ? updated : b)) }));
      },
      deleteBook: async (id) => {
        await apiFetch(`/api/books/${id}`, 'DELETE');
        set((s) => ({ books: s.books.filter((b) => b.id !== id) }));
      },

      // ---- Book purchases (no backend route yet — local only) ----
      addBookPurchase: (data) =>
        set((s) => ({
          bookPurchases: [
            { ...data, id: makeId('bp'), createdAt: new Date().toISOString() },
            ...s.bookPurchases,
          ],
        })),
    }),
    {
      name: 'ndc-content',
      // Bumped from 7: the previous version was seeded from the now-removed
      // sample-data.ts. A version mismatch discards any old localStorage so the
      // store starts empty and is repopulated from the database via syncFromApi.
      version: 8,
    },
  ),
);

/**
 * Pull all editable content from the /api/* routes and merge it into the
 * Zustand store. Called once on app mount (see view-router.tsx) so that data an
 * admin saved on another device — or directly to the database — shows up.
 *
 * - Each endpoint is fetched independently; a single failure does not block the
 *   others.
 * - On any error (network, 401, 404, malformed JSON) the call is silently
 *   skipped and the existing localStorage cache is kept.
 * - Existing state is NEVER cleared before a fetch — state is only replaced
 *   when the API returns a non-empty array.
 * - The events API returns `{ upcoming, past }`; those arrays are concatenated
 *   into the single `events` slice used by the UI.
 */
export async function syncFromApi(): Promise<void> {
  // Devotions
  try {
    const res = await fetch('/api/devotions', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        useContentStore.setState({ devotions: data });
      }
    }
  } catch {
    /* silent — keep cached data */
  }

  // Sermons
  try {
    const res = await fetch('/api/sermons', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        useContentStore.setState({ sermons: data });
      }
    }
  } catch {
    /* silent */
  }

  // Publications
  try {
    const res = await fetch('/api/publications', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        useContentStore.setState({ publications: data });
      }
    }
  } catch {
    /* silent */
  }

  // Books
  try {
    const res = await fetch('/api/books', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        useContentStore.setState({ books: data });
      }
    }
  } catch {
    /* silent */
  }

  // Subscribers (GET requires auth; silently 401 on the public site)
  try {
    const res = await fetch('/api/subscribers', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        useContentStore.setState({ subscribers: data });
      }
    }
  } catch {
    /* silent */
  }

  // Events — API returns { upcoming, past }; combine into one array
  try {
    const res = await fetch('/api/events', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const upcoming = Array.isArray(data?.upcoming) ? data.upcoming : [];
      const past = Array.isArray(data?.past) ? data.past : [];
      const combined = [...upcoming, ...past];
      if (combined.length > 0) {
        useContentStore.setState({ events: combined });
      }
    }
  } catch {
    /* silent */
  }

  // Leaders — fetched for completeness; there is no leaders slice in the store
  // yet, so the response is discarded. Wrapped in try/catch so a missing/404
  // endpoint never breaks the rest of the sync.
  try {
    await fetch('/api/leaders', { cache: 'no-store' });
  } catch {
    /* silent */
  }
}

/**
 * Normalize a date value for the API's `z.string().datetime()` validation.
 * Accepts either a `YYYY-MM-DD` string (from `<input type="date">`) or a full
 * ISO datetime string, and returns a full ISO datetime string in UTC.
 */
export function toApiDate(s: string): string {
  if (!s) return new Date().toISOString();
  if (s.includes('T')) return new Date(s).toISOString();
  // Use noon UTC to avoid any off-by-one issues when SQLite/Prisma round-trips
  // the date back to a `YYYY-MM-DD` display value.
  return new Date(`${s}T12:00:00.000Z`).toISOString();
}

/**
 * Returns the value only if it is a non-empty string; otherwise undefined.
 * Useful for shaping payloads with `z.string().url().optional()` fields where
 * the form holds `''` but the API rejects empty strings as invalid URLs.
 */
export function optionalUrl(s: string | undefined | null): string | undefined {
  return s && s.trim() !== '' ? s : undefined;
}

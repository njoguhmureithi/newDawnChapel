'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  devotions as seedDevotions,
  sermons as seedSermons,
  publications as seedPublications,
  upcomingEvents as seedUpcomingEvents,
  pastEvents as seedPastEvents,
  books as seedBooks,
  type Devotion,
  type Sermon,
  type Publication,
  type EventItem,
  type Book,
} from '@/components/chapel/data/sample-data';

/**
 * Single source of truth for all editable chapel content in the preview.
 *
 * In the production app these entities live in Prisma tables and are mutated
 * via the /api/* routes. The preview slot can't host API routes or a
 * database, so we use a Zustand store persisted to localStorage. Both the
 * public views (devotions list, sermons list, etc.) and the admin CRUD
 * managers read from and write to this store — so changes an admin makes
 * appear instantly on the public site.
 */

export interface Subscriber {
  id: string;
  email: string;
  name: string;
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
  addDevotion: (data: Omit<Devotion, 'id'>) => void;
  updateDevotion: (id: string, data: Partial<Omit<Devotion, 'id'>>) => void;
  deleteDevotion: (id: string) => void;

  // Sermons
  addSermon: (data: Omit<Sermon, 'id'>) => void;
  updateSermon: (id: string, data: Partial<Omit<Sermon, 'id'>>) => void;
  deleteSermon: (id: string) => void;

  // Publications
  addPublication: (data: Omit<Publication, 'id'>) => void;
  updatePublication: (id: string, data: Partial<Omit<Publication, 'id'>>) => void;
  deletePublication: (id: string) => void;

  // Events
  addEvent: (data: Omit<EventItem, 'id' | 'rsvps'>) => void;
  updateEvent: (id: string, data: Partial<Omit<EventItem, 'id' | 'rsvps'>>) => void;
  deleteEvent: (id: string) => void;

  // Subscribers
  addSubscriber: (data: { email: string; name?: string }) => boolean;
  deleteSubscriber: (id: string) => void;
  toggleSubscriberActive: (id: string) => void;

  // RSVPs
  addRsvp: (data: Omit<Rsvp, 'id' | 'createdAt'>) => void; // includes phone

  // Books
  addBook: (data: Omit<Book, 'id'>) => void;
  updateBook: (id: string, data: Partial<Omit<Book, 'id'>>) => void;
  deleteBook: (id: string) => void;

  // Book purchases
  addBookPurchase: (data: Omit<BookPurchase, 'id' | 'createdAt'>) => void;

  // Maintenance
  resetToSeed: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const seedSubscribers: Subscriber[] = [
  {
    id: 'sub-1',
    email: 'subscriber1@example.com',
    name: 'John Smith',
    active: true,
    subscribedAt: '2026-10-12T09:14:00.000Z',
  },
  {
    id: 'sub-2',
    email: 'subscriber2@example.com',
    name: 'Mary Johnson',
    active: true,
    subscribedAt: '2026-09-28T18:42:00.000Z',
  },
  {
    id: 'sub-3',
    email: 'grace.mwangi@example.com',
    name: 'Grace Mwangi',
    active: true,
    subscribedAt: '2026-11-02T11:05:00.000Z',
  },
  {
    id: 'sub-4',
    email: 'peter.kariuki@example.com',
    name: 'Peter Kariuki',
    active: false,
    subscribedAt: '2026-08-19T07:30:00.000Z',
  },
];

const initialEvents: EventItem[] = [...seedUpcomingEvents, ...seedPastEvents];

export const useContentStore = create<ContentState>()(
  persist(
    (set, get) => ({
      devotions: seedDevotions,
      sermons: seedSermons,
      publications: seedPublications,
      events: initialEvents,
      subscribers: seedSubscribers,
      rsvps: [],
      books: seedBooks,
      bookPurchases: [],

      addDevotion: (data) =>
        set((s) => ({
          devotions: [{ ...data, id: makeId('d') }, ...s.devotions],
        })),
      updateDevotion: (id, data) =>
        set((s) => ({
          devotions: s.devotions.map((d) => (d.id === id ? { ...d, ...data } : d)),
        })),
      deleteDevotion: (id) =>
        set((s) => ({ devotions: s.devotions.filter((d) => d.id !== id) })),

      addSermon: (data) =>
        set((s) => ({
          sermons: [{ ...data, id: makeId('s') }, ...s.sermons],
        })),
      updateSermon: (id, data) =>
        set((s) => ({
          sermons: s.sermons.map((m) => (m.id === id ? { ...m, ...data } : m)),
        })),
      deleteSermon: (id) =>
        set((s) => ({ sermons: s.sermons.filter((m) => m.id !== id) })),

      addPublication: (data) =>
        set((s) => ({
          publications: [{ ...data, id: makeId('p') }, ...s.publications],
        })),
      updatePublication: (id, data) =>
        set((s) => ({
          publications: s.publications.map((p) =>
            p.id === id ? { ...p, ...data } : p,
          ),
        })),
      deletePublication: (id) =>
        set((s) => ({
          publications: s.publications.filter((p) => p.id !== id),
        })),

      addEvent: (data) =>
        set((s) => ({
          events: [
            { ...data, id: makeId('e'), rsvps: [] },
            ...s.events,
          ],
        })),
      updateEvent: (id, data) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === id ? { ...e, ...data } : e,
          ),
        })),
      deleteEvent: (id) =>
        set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      addSubscriber: ({ email, name }) => {
        const existing = get().subscribers.find(
          (sub) => sub.email.toLowerCase() === email.toLowerCase(),
        );
        if (existing) return false;
        set((s) => ({
          subscribers: [
            {
              id: makeId('sub'),
              email,
              name: name || '',
              active: true,
              subscribedAt: new Date().toISOString(),
            },
            ...s.subscribers,
          ],
        }));
        return true;
      },
      deleteSubscriber: (id) =>
        set((s) => ({
          subscribers: s.subscribers.filter((sub) => sub.id !== id),
        })),
      toggleSubscriberActive: (id) =>
        set((s) => ({
          subscribers: s.subscribers.map((sub) =>
            sub.id === id ? { ...sub, active: !sub.active } : sub,
          ),
        })),

      addRsvp: (data) =>
        set((s) => ({
          rsvps: [
            { ...data, id: makeId('rsvp'), createdAt: new Date().toISOString() },
            ...s.rsvps,
          ],
          // Also bump the event's rsvps array so the public spots-left count updates.
          events: s.events.map((e) =>
            e.id === data.eventId
              ? { ...e, rsvps: [...e.rsvps, { guests: data.guests }] }
              : e,
          ),
        })),

      addBook: (data) =>
        set((s) => ({
          books: [{ ...data, id: makeId('b') }, ...s.books],
        })),
      updateBook: (id, data) =>
        set((s) => ({
          books: s.books.map((b) => (b.id === id ? { ...b, ...data } : b)),
        })),
      deleteBook: (id) =>
        set((s) => ({ books: s.books.filter((b) => b.id !== id) })),

      addBookPurchase: (data) =>
        set((s) => ({
          bookPurchases: [
            { ...data, id: makeId('bp'), createdAt: new Date().toISOString() },
            ...s.bookPurchases,
          ],
        })),

      resetToSeed: () =>
        set({
          devotions: seedDevotions,
          sermons: seedSermons,
          publications: seedPublications,
          events: initialEvents,
          subscribers: seedSubscribers,
          rsvps: [],
          books: seedBooks,
          bookPurchases: [],
        }),
    }),
    {
      name: 'ndc-content',
      version: 7,
    },
  ),
);

/**
 * Pull all editable content from the /api/* routes and merge it into the
 * Zustand store. Called once on app mount (see view-router.tsx) so that data
 * an admin saved on another device or via the database shows up everywhere.
 *
 * - Each endpoint is fetched independently; a single failure does not block
 *   the others.
 * - On any error (network, 401, 404, malformed JSON) the call is silently
 *   skipped and the existing seed/localStorage data is kept.
 * - Existing state is NEVER cleared before a fetch — state is only replaced
 *   when the API returns a non-empty array.
 * - The events API returns `{ upcoming, past }`; those two arrays are
 *   concatenated into the single `events` slice used by the UI.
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
    /* silent — keep seed/localStorage data */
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

  // Subscribers (GET requires auth; will silently 401 on the public site)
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

  // Leaders — fetched for completeness; there is no leaders slice in the
  // store yet, so the response is discarded. Wrapped in try/catch so a
  // missing/404 endpoint never breaks the rest of the sync.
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
 * Fire-and-forget a POST/PUT/DELETE to the API after a Zustand mutation has
 * already updated the local UI. Any failure (network error, 401, 4xx/5xx) is
 * silently swallowed — the local Zustand mutation already took effect, so the
 * UI stays correct; the database just lags behind until the next sync.
 *
 * Returns a Promise that never rejects.
 */
export async function apiMutate(
  url: string,
  method: 'POST' | 'PUT' | 'DELETE',
  body?: unknown,
): Promise<void> {
  try {
    await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    /* silent — Zustand mutation already took effect locally */
  }
}

/**
 * Returns the value only if it is a non-empty string; otherwise undefined.
 * Useful for shaping payloads with `z.string().url().optional()` fields where
 * the form holds `''` but the API rejects empty strings as invalid URLs.
 */
export function optionalUrl(s: string | undefined | null): string | undefined {
  return s && s.trim() !== '' ? s : undefined;
}

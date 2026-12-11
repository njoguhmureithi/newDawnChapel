/**
 * Shared content types for New Dawn Chapel.
 *
 * These describe the shape of the editable content used by the public views
 * and the admin managers. The authoritative data lives in the Prisma database
 * (see prisma/schema.prisma) and is read/written through the /api/* routes;
 * the Zustand store in content-store.ts is only a client-side cache of that
 * data, typed by these interfaces.
 *
 * Note: Prisma returns dates as ISO strings and generates `id`s (cuids), so
 * every entity here carries a string `id` and string date fields.
 */

export interface Devotion {
  id: string;
  title: string;
  scripture: string;
  content: string;
  date: string;
}

export interface Sermon {
  id: string;
  title: string;
  speaker: string;
  date: string;
  duration: string;
  thumbnailUrl: string;
  youtubeId: string;
  description: string;
}

export interface Publication {
  id: string;
  title: string;
  type: 'newsletter' | 'article' | 'magazine' | 'pdf';
  publishDate: string;
  description: string;
  coverUrl?: string;
  excerpt: string;
  author: string;
  pages: number;
  fileFormat: 'pdf' | 'ppt' | 'docx' | 'epub';
  fileSize: string;
  fileUrl: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  capacity: number;
  rsvps: { guests: number }[];
  flierUrl: string;
}

export type BookStatus = 'published' | 'forthcoming';

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  excerpt: string;
  coverUrl: string;
  status: BookStatus;
  publishDate: string;
  pages: number;
  isbn: string;
  price: string;
  buyUrl: string;
  genre: string;
}

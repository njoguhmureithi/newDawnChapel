// Sample content used to populate the chapel views in the preview build.
// In the production app this data comes from Prisma + the admin dashboard,
// but the preview slot has no database, so we ship realistic static content
// that mirrors what a chapel admin would publish.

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

export const devotions: Devotion[] = [];

export const sermons: Sermon[] = [];

export const publications: Publication[] = [];

// Build event dates relative to a fixed "today" so the upcoming/past split is always live.
const todayIso = '2026-11-21T00:00:00Z';
const todayMs = Date.parse(todayIso);
function shiftDate(days: number): string {
  const d = new Date(todayMs);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const upcomingEvents: EventItem[] = [];

export const books: Book[] = [];

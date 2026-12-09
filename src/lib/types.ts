/**
 * Shared entity types used by client components.
 *
 * These mirror the Prisma models but are serialized shapes — dates arrive as
 * ISO strings over the API. `sample-data.ts` was removed; the API is now the
 * single source of truth and `prisma/seed.ts` holds the only optional sample
 * content.
 */

export interface Devotion {
  id: string;
  title: string;
  scripture: string;
  content: string;
  date: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Sermon {
  id: string;
  title: string;
  speaker: string;
  date: string;
  duration: string | null;
  thumbnailUrl: string | null;
  youtubeId: string;
  description: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PublicationType = 'newsletter' | 'article' | 'magazine' | 'pdf';
export type PublicationFormat = 'pdf' | 'ppt' | 'docx' | 'epub';

export interface Publication {
  id: string;
  title: string;
  type: PublicationType;
  publishDate: string;
  description: string;
  coverUrl: string | null;
  excerpt: string;
  author: string;
  pages: number;
  fileFormat: PublicationFormat;
  fileSize: string | null;
  fileUrl: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string | null;
  location: string | null;
  capacity: number;
  flierUrl: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  /** Sum of guests across all RSVPs for this event (public list payload). */
  rsvpTotalGuests?: number;
}

export interface Rsvp {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string | null;
  guests: number;
  createdAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  name: string;
  active: boolean;
  subscribedAt: string;
  createdAt: string;
  updatedAt: string;
}

export type BookStatus = 'published' | 'forthcoming';

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  excerpt: string;
  coverUrl: string | null;
  status: BookStatus;
  publishDate: string;
  pages: number;
  isbn: string | null;
  price: string | null;
  buyUrl: string | null;
  genre: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookPurchase {
  id: string;
  bookId: string | null;
  bookTitle: string;
  buyerName: string;
  email: string;
  phone: string | null;
  amount: number;
  paymentMethod: 'mpesa' | 'cash';
  status: 'pending' | 'completed' | 'failed';
  mpesaReceipt: string | null;
  downloadSentAt: string | null;
  createdAt: string;
}

export interface Giving {
  id: string;
  name: string;
  phone: string;
  amount: number;
  givingType: string;
  status: 'pending' | 'completed' | 'failed';
  mpesaReceipt: string | null;
  createdAt: string;
}

export interface Leader {
  id: string;
  name: string;
  department: string;
  description: string;
  initials: string | null;
  monogram: string | null;
  photoUrl: string | null;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface YoutubeConfig {
  id: string;
  channelId: string;
  channelUrl: string | null;
  channelHandle: string | null;
  liveVideoId: string | null;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN';
  createdAt: string;
}

/** Standard paginated list envelope returned by every collection endpoint. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

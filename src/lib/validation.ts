import { z } from 'zod';

/**
 * Zod validation schemas for every API input. The API never trusts the
 * client: each route parses its payload through one of these before the
 * Prisma layer sees it.
 *
 * NOTE: no `.default()` is used anywhere — the collection POST handlers fill
 * defaults explicitly, so that `.partial()` (PATCH) never injects values the
 * client did not send.
 */

const isoDate = z.coerce.date();

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => v === '' || /^https?:\/\//i.test(v), 'Must be a valid http(s) URL')
  .optional()
  .nullable()
  .transform((v) => (v === undefined ? undefined : v ? v || null : null));

const optionalShort = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v === undefined ? undefined : v ? v : null));

const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .transform((v) => (v === undefined ? undefined : v ? v.trim() : ''));

export const devotionInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  scripture: z.string().trim().min(1).max(300),
  content: z.string().trim().min(1).max(20000),
  date: isoDate,
  published: z.boolean(),
});

export const sermonInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  speaker: z.string().trim().min(1).max(120),
  date: isoDate,
  duration: optionalShort(20),
  thumbnailUrl: optionalUrl,
  youtubeId: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{11}$/, 'Must be an 11-character YouTube video id'),
  description: z.string().trim().min(1).max(5000),
  published: z.boolean(),
});

export const publicationInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  type: z.enum(['newsletter', 'article', 'magazine', 'pdf']),
  publishDate: isoDate,
  description: z.string().trim().min(1).max(5000),
  coverUrl: optionalUrl,
  excerpt: z.string().trim().min(1).max(5000),
  author: z.string().trim().min(1).max(120),
  pages: z.number().int().min(0).max(10000),
  fileFormat: z.enum(['pdf', 'ppt', 'docx', 'epub']),
  fileSize: optionalShort(20),
  fileUrl: optionalUrl,
  published: z.boolean(),
});

export const eventInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(5000),
  date: isoDate,
  time: optionalShort(60),
  location: optionalShort(200),
  capacity: z.number().int().min(0).max(100000),
  flierUrl: optionalUrl,
  published: z.boolean(),
});

export const rsvpInputSchema = z.object({
  eventId: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(100),
  email: z.email().max(200),
  phone: optionalShort(30),
  guests: z.number().int().min(1).max(20),
});

export const subscriberInputSchema = z.object({
  email: z.email().max(200),
  name: optionalText(100),
});

export const bookInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(5000),
  excerpt: z.string().trim().min(1).max(5000),
  coverUrl: optionalUrl,
  status: z.enum(['published', 'forthcoming']),
  publishDate: isoDate,
  pages: z.number().int().min(0).max(10000),
  isbn: optionalShort(30),
  price: optionalShort(30),
  buyUrl: optionalUrl,
  genre: optionalShort(60),
  published: z.boolean(),
});

export const leaderInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  department: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(5000),
  initials: optionalShort(4),
  monogram: optionalShort(4),
  photoUrl: optionalUrl,
  order: z.number().int().min(0).max(1000),
  published: z.boolean(),
});

export const givingInputSchema = z.object({
  name: z.string().trim().max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(?:0|\+?254)?[17]\d{8}$/, 'Enter a valid Kenyan phone number'),
  amount: z.number().int().min(1).max(1_000_000),
  givingType: z.string().trim().max(50),
});

export const bookPurchaseInputSchema = z.object({
  bookId: z.string().trim().min(1).max(64),
  buyerName: z.string().trim().max(100),
  email: z.email().max(200),
  phone: optionalShort(30),
  paymentMethod: z.enum(['mpesa', 'cash']),
});

export const adminUserInputSchema = z.object({
  email: z.email().max(200),
  name: z.string().trim().min(1).max(100),
  password: z.string().min(8).max(100),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  password: z.string().min(8).max(100).optional(),
});

export const youtubeConfigInputSchema = z.object({
  channelId: z.string().trim().min(1).max(100),
  channelUrl: optionalUrl,
  channelHandle: optionalShort(60),
  liveVideoId: optionalShort(20),
});

export const uploadRequestSchema = z.object({
  kind: z.enum(['sermon-thumbnail', 'publication-file', 'event-poster', 'book-cover']),
  fileName: z.string().trim().min(1).max(200),
  contentType: z.string().trim().min(1).max(100),
  sizeBytes: z.number().int().min(1),
});

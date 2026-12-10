import { z } from 'zod';

export const devotionSchema = z.object({
  title: z.string().min(1),
  scripture: z.string().min(1),
  content: z.string().min(1),
  date: z.string().datetime(),
  published: z.boolean().default(true),
});

export const sermonSchema = z.object({
  title: z.string().min(1),
  speaker: z.string().min(1),
  date: z.string().datetime(),
  duration: z.string().optional(),
  thumbnailUrl: z.string().url().optional(),
  youtubeId: z.string().min(1),
  description: z.string().min(1),
  published: z.boolean().default(true),
});

export const publicationSchema = z.object({
  title: z.string().min(1),
  type: z.enum(['newsletter', 'article', 'magazine', 'pdf']).default('pdf'),
  publishDate: z.string().datetime(),
  description: z.string().min(1),
  excerpt: z.string().optional(),
  author: z.string().optional(),
  pages: z.number().int().default(0),
  fileFormat: z.enum(['pdf', 'ppt', 'docx', 'epub']).default('pdf'),
  fileSize: z.string().optional(),
  fileUrl: z.string().url().optional(),
  coverUrl: z.string().url().optional(),
  published: z.boolean().default(true),
});

export const eventSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.string().datetime(),
  time: z.string().optional(),
  location: z.string().optional(),
  capacity: z.number().int().default(0),
  flierUrl: z.string().url().optional(),
  published: z.boolean().default(true),
});

export const rsvpSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  guests: z.number().int().min(1).max(10),
});

export const subscriberSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
});

export const bookSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  description: z.string().min(1),
  excerpt: z.string().min(1),
  coverUrl: z.string().url(),
  status: z.enum(['published', 'forthcoming']).default('forthcoming'),
  publishDate: z.string().datetime(),
  pages: z.number().int().default(0),
  isbn: z.string().optional(),
  price: z.string().optional(),
  buyUrl: z.string().url().optional(),
  genre: z.string().optional(),
});

export const bookPurchaseSchema = z.object({
  bookId: z.string().min(1),
  buyerName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  amount: z.string().min(1),
  paymentMethod: z.enum(['mpesa', 'cash']).default('mpesa'),
});

export const leaderSchema = z.object({
  name: z.string().min(1),
  department: z.string().min(1),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(true),
});

export const youtubeConfigSchema = z.object({
  channelId: z.string().min(1),
  channelUrl: z.string().url().optional(),
  liveStreamId: z.string().optional(),
});

export const mpesaStkPushSchema = z.object({
  phoneNumber: z.string().min(10),
  amount: z.number().int().min(1),
  accountReference: z.string().optional(),
  description: z.string().optional(),
});

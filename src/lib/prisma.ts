import { PrismaClient } from '@prisma/client';

/**
 * The single Prisma client singleton for the whole app.
 * Import { prisma } from '@/lib/prisma' everywhere — never instantiate
 * PrismaClient directly in a route or component.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

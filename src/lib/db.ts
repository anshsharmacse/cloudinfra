import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const createPrismaClient = () => {
  return new PrismaClient({
    // Only log in development
    ...(process.env.NODE_ENV === 'development' && {
      log: ['error', 'warn'],
    }),
    // Connection pool settings for PostgreSQL in production
    ...(process.env.DATABASE_URL?.startsWith('postgresql') && {
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    }),
  })
}

export const db = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
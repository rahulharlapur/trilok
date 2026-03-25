import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function normalizeConnectionString(connectionString: string) {
  const hasSslMode = /([?&])sslmode=([^&]+)/i.test(connectionString);

  if (!hasSslMode) {
    return connectionString;
  }

  return connectionString.replace(
    /([?&])sslmode=(prefer|require|verify-ca)(?=&|$)/gi,
    '$1sslmode=verify-full',
  );
}

function createPrismaClient() {
  const rawConnectionString = process.env.DATABASE_URL;
  
  if (!rawConnectionString) {
    throw new Error('DATABASE_URL environment variable is not set');
  }

  const connectionString = normalizeConnectionString(rawConnectionString);

  const pool = new Pool({
    connectionString,
    ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: true },
  });
  const adapter = new PrismaPg(pool);
  
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;

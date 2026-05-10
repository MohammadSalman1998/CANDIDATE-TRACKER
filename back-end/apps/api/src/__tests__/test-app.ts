import { vi } from 'vitest';
import { buildApp } from '../app.js';
import type { PrismaClient } from '@prisma/client';

/**
 * Test application bootstrap.
 *
 * - Mocks the Prisma client module (`../prisma.js`) so tests don't need a database.
 * - Exports a single Fastify app instance for `inject()` requests.
 */
const prismaMock = {
  candidate: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    deleteMany: vi.fn(),
  },
  application: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
    count: vi.fn(),
    groupBy: vi.fn(),
  },
  $disconnect: vi.fn(),
} satisfies Partial<PrismaClient>;

vi.mock('../prisma.js', () => ({
  prisma: prismaMock as PrismaClient,
}));

export const app = buildApp();

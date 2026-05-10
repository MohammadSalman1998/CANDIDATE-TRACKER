/**
 * Prisma client singleton for the API.
 *
 * The default `DATABASE_URL` is for local development (docker-compose).
 * Production should always provide a real `DATABASE_URL` via environment.
 */
import { PrismaClient } from '@prisma/client';
import { apiConfig } from './config.js';

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: apiConfig.databaseUrl,
    },
  },
});

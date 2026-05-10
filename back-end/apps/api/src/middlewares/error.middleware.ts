/**
 * Global error handler for the API.
 *
 * Responsibilities:
 * - Convert Zod validation errors to 400 responses with issue details.
 * - Map common Prisma errors (unique constraint, missing record) to HTTP status codes.
 * - Fall back to a safe 500 error payload for unexpected failures.
 */
import { ZodError } from 'zod';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import type { FastifyInstance } from 'fastify';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function errorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      reply.status(400).send({
        message: 'Validation error',
        issues: error.format(),
      });
      return;
    }

    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        reply.status(409).send({ message: 'Duplicate value error' });
        return;
      }

      if (error.code === 'P2025') {
        reply.status(404).send({ message: 'Resource not found' });
        return;
      }
    }

    request.log.error(error);
    const statusCode =
      isRecord(error) && 'statusCode' in error
        ? (typeof error.statusCode === 'number' ? error.statusCode : 500)
        : 500;
    const message =
      isRecord(error) && 'message' in error
        ? (typeof error.message === 'string' ? error.message : 'Internal Server Error')
        : 'Internal Server Error';

    reply.status(statusCode).send({
      message,
    });
  });
}

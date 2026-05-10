/**
 * Application routes plugin.
 *
 * Wires HTTP endpoints to controller handlers and attaches Zod schemas for:
 * - params/query/body validation
 * - typed response shapes (always includes parent candidate summary)
 */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ApplicationsController } from '../controllers/applications.controller.js';
import { applicationValidators, ApplicationSchema } from '../validators/application.validator.js';
import { CandidateSchema } from '@candidate-tracker/shared';

const paramsSchema = z.object({ id: z.string().uuid() });
const ErrorSchema = z.object({ message: z.string() });

const CandidateSummarySchema = CandidateSchema.pick({ id: true, name: true, email: true });

const ApplicationWithCandidateSchema = ApplicationSchema.extend({
  candidate: CandidateSummarySchema,
});

const ApplicationListResponseSchema = z.object({
  data: z.array(ApplicationWithCandidateSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
});

export default async function applicationRoutes(app: FastifyInstance) {
  app.get(
    '/api/applications',
    {
      schema: {
        querystring: applicationValidators.query,
        response: {
          200: ApplicationListResponseSchema,
        },
      },
    },
    ApplicationsController.getApplications,
  );

  app.get(
    '/api/applications/:id',
    {
      schema: {
        params: paramsSchema,
        response: {
          200: ApplicationWithCandidateSchema,
          404: ErrorSchema,
        },
      },
    },
    ApplicationsController.getApplicationById,
  );

  app.post(
    '/api/applications',
    {
      schema: {
        body: applicationValidators.create,
        response: {
          201: ApplicationWithCandidateSchema,
          400: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    ApplicationsController.createApplication,
  );

  app.put(
    '/api/applications/:id',
    {
      schema: {
        params: paramsSchema,
        body: applicationValidators.update,
        response: {
          200: ApplicationWithCandidateSchema,
          400: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    ApplicationsController.updateApplication,
  );

  app.patch(
    '/api/applications/:id',
    {
      schema: {
        params: paramsSchema,
        body: applicationValidators.update,
        response: {
          200: ApplicationWithCandidateSchema,
          400: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    ApplicationsController.updateApplication,
  );

  app.delete(
    '/api/applications/:id',
    {
      schema: {
        params: paramsSchema,
        response: { 204: z.null() },
      },
    },
    ApplicationsController.deleteApplication,
  );
}

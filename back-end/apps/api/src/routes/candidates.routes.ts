/**
 * Candidate routes plugin.
 *
 * Wires HTTP endpoints to controller handlers and attaches Zod schemas for:
 * - params/query/body validation
 * - typed response shapes
 */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { CandidatesController } from '../controllers/candidates.controller.js';
import { candidateValidators, CandidateSchema } from '../validators/candidate.validator.js';
import { ApplicationSchema } from '@candidate-tracker/shared';

const paramsSchema = z.object({ id: z.string().uuid() });

const CandidateResponseSchema = CandidateSchema;
const CandidateDetailResponseSchema = CandidateSchema.extend({
  applications: z.array(ApplicationSchema),
});

const CandidateListResponseSchema = z.object({
  data: z.array(CandidateSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
});

const ErrorSchema = z.object({ message: z.string() });

export default async function candidateRoutes(app: FastifyInstance) {
  app.get(
    '/api/candidates',
    {
      schema: {
        querystring: candidateValidators.query,
        response: {
          200: CandidateListResponseSchema,
        },
      },
    },
    CandidatesController.getCandidates,
  );

  app.get(
    '/api/candidates/:id',
    {
      schema: {
        params: paramsSchema,
        response: {
          200: CandidateDetailResponseSchema,
          404: ErrorSchema,
        },
      },
    },
    CandidatesController.getCandidateById,
  );

  app.post(
    '/api/candidates',
    {
      schema: {
        body: candidateValidators.create,
        response: { 201: CandidateResponseSchema },
      },
    },
    CandidatesController.createCandidate,
  );

  app.put(
    '/api/candidates/:id',
    {
      schema: {
        params: paramsSchema,
        body: candidateValidators.update,
        response: {
          200: CandidateResponseSchema,
          404: ErrorSchema,
        },
      },
    },
    CandidatesController.updateCandidate,
  );

  app.patch(
    '/api/candidates/:id',
    {
      schema: {
        params: paramsSchema,
        body: candidateValidators.update,
        response: {
          200: CandidateResponseSchema,
          404: ErrorSchema,
        },
      },
    },
    CandidatesController.updateCandidate,
  );

  app.delete(
    '/api/candidates/:id',
    {
      schema: {
        params: paramsSchema,
        response: { 204: z.null() },
      },
    },
    CandidatesController.deleteCandidate,
  );
}

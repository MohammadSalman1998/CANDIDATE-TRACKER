/**
 * Candidate validators.
 *
 * Re-exports shared Zod schemas for route-level validation.
 * Keeping them here makes route files smaller and consistent.
 */
import {
  CandidateQuerySchema,
  CandidateSchema,
  CreateCandidateSchema,
  UpdateCandidateSchema,
} from '@candidate-tracker/shared';

export { CandidateSchema };

export const candidateValidators = {
  query: CandidateQuerySchema,
  response: CandidateSchema,
  create: CreateCandidateSchema,
  update: UpdateCandidateSchema,
};

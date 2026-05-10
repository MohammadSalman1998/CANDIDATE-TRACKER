/**
 * Application validators.
 *
 * Re-exports shared Zod schemas for route-level validation.
 * Keeping them here makes route files smaller and consistent.
 */
import {
  ApplicationQuerySchema,
  ApplicationSchema,
  CreateApplicationSchema,
  UpdateApplicationSchema,
} from '@candidate-tracker/shared';

export { ApplicationSchema };

export const applicationValidators = {
  query: ApplicationQuerySchema,
  response: ApplicationSchema,
  create: CreateApplicationSchema,
  update: UpdateApplicationSchema,
};

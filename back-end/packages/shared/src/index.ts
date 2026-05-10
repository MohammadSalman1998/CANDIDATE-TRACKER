import { z } from 'zod';

/**
 * Shared schemas/types between backend and frontend.
 *
 * Key principle: define Zod schemas once, infer TS types from them, and import
 * them from both apps to avoid drift.
 *
 * Timestamps are represented as ISO datetime strings (JSON-friendly).
 */
const IsoDateTimeSchema = z.string().datetime();

export const CandidateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  linkedin_url: z.string().url().optional().nullable(),
  notes: z.string().optional().nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
  deleted_at: IsoDateTimeSchema.nullable(),
});

export const CreateCandidateSchema = CandidateSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  deleted_at: true,
});

export const UpdateCandidateSchema = CreateCandidateSchema.partial();

export type Candidate = z.infer<typeof CandidateSchema>;
export type CreateCandidateInput = z.infer<typeof CreateCandidateSchema>;
export type UpdateCandidateInput = z.infer<typeof UpdateCandidateSchema>;

export const ApplicationStatusSchema = z.enum([
  'applied',
  'screening',
  'interview',
  'offer',
  'hired',
  'rejected',
]);

export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;

export const ApplicationSchema = z.object({
  id: z.string().uuid(),
  candidate_id: z.string().uuid(),
  job_title: z.string().min(1),
  company: z.string().min(1),
  status: ApplicationStatusSchema,
  applied_at: z.string(),
  salary_expectation: z.number().int().positive().optional().nullable(),
  source: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});

export const CreateApplicationSchema = ApplicationSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const UpdateApplicationSchema = CreateApplicationSchema.partial();

export type Application = z.infer<typeof ApplicationSchema>;
export type CreateApplicationInput = z.infer<typeof CreateApplicationSchema>;
export type UpdateApplicationInput = z.infer<typeof UpdateApplicationSchema>;

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type Pagination = z.infer<typeof PaginationSchema>;

export const CandidateQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
});

export type CandidateQuery = z.infer<typeof CandidateQuerySchema>;

export const ApplicationQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
  status: ApplicationStatusSchema.optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export type ApplicationQuery = z.infer<typeof ApplicationQuerySchema>;

export const DashboardMetricsSchema = z.object({
  totalCandidates: z.number(),
  totalApplications: z.number(),
  byStatus: z.record(ApplicationStatusSchema, z.number()),
  hiredThisMonth: z.number(),
  rejectionRate: z.number(),
  latestApplications: z
    .array(
      ApplicationSchema.extend({
        candidate: CandidateSchema.pick({ name: true, email: true }),
      }),
    )
    .max(10),
});

export type DashboardMetrics = z.infer<typeof DashboardMetricsSchema>;

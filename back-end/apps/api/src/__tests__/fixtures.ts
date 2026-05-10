import type { Application, Candidate, Prisma } from '@prisma/client';

/**
 * Shared test fixtures.
 *
 * Centralizes common object shapes so tests stay small and consistent.
 * Dates are returned as `Date` objects because Prisma returns `Date`s; controllers
 * then serialize them to ISO strings in responses.
 */
export function candidateBase(overrides: Partial<Candidate> = {}): Candidate {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Alice',
    email: 'alice@example.com',
    phone: null,
    location: 'Berlin',
    linkedin_url: null,
    notes: null,
    created_at: new Date('2026-01-01T00:00:00.000Z'),
    updated_at: new Date('2026-01-01T00:00:00.000Z'),
    deleted_at: null,
    ...overrides,
  };
}

export function applicationBase(overrides: Partial<Application> = {}): Application {
  return {
    id: '770e8400-e29b-41d4-a716-446655440000',
    candidate_id: '550e8400-e29b-41d4-a716-446655440000',
    job_title: 'Engineer',
    company: 'ACME',
    status: 'applied',
    applied_at: new Date('2026-01-01T00:00:00.000Z'),
    salary_expectation: null,
    source: null,
    notes: null,
    created_at: new Date('2026-01-01T00:00:00.000Z'),
    updated_at: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  };
}

export function applicationWithCandidate(
  overrides: Partial<Prisma.ApplicationGetPayload<{ include: { candidate: { select: { id: true; name: true; email: true } } } }>> = {},
): Prisma.ApplicationGetPayload<{ include: { candidate: { select: { id: true; name: true; email: true } } } }> {
  return {
    ...applicationBase(),
    candidate: { id: '550e8400-e29b-41d4-a716-446655440000', name: 'Alice', email: 'alice@example.com' },
    ...overrides,
  };
}

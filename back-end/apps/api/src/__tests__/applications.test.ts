import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app } from './test-app.js';
import { prisma } from '../prisma.js';
import { applicationWithCandidate, candidateBase } from './fixtures.js';

function jsonIncludesAll(haystack: unknown, needles: string[]) {
  const text = JSON.stringify(haystack);
  for (const n of needles) {
    expect(text).toContain(n);
  }
}

describe('Applications routes', () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates application and includes parent candidate summary', async () => {
    vi.mocked(prisma.candidate.findFirst).mockResolvedValue(candidateBase());

    vi.mocked(prisma.application.create).mockResolvedValue(
      applicationWithCandidate({ created_at: new Date(), updated_at: new Date() }),
    );

    const response = await app.inject({
      method: 'POST',
      url: '/api/applications',
      payload: {
        candidate_id: '550e8400-e29b-41d4-a716-446655440000',
        job_title: 'Engineer',
        company: 'ACME',
        status: 'applied',
        applied_at: '2026-01-01',
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body).toHaveProperty('candidate');
    expect(body.candidate).toHaveProperty('email');
    expect(typeof body.created_at).toBe('string');
    expect(typeof body.updated_at).toBe('string');
    expect(typeof body.applied_at).toBe('string');
  });

  it('returns 404 when creating application with unknown candidate_id', async () => {
    vi.mocked(prisma.candidate.findFirst).mockResolvedValue(null);

    const response = await app.inject({
      method: 'POST',
      url: '/api/applications',
      payload: {
        candidate_id: '550e8400-e29b-41d4-a716-446655440000',
        job_title: 'Engineer',
        company: 'ACME',
        status: 'applied',
        applied_at: '2026-01-01',
      },
    });

    expect(response.statusCode).toBe(404);
  });

  it('searches applications across candidate fields', async () => {
    vi.mocked(prisma.application.count).mockResolvedValue(1);
    vi.mocked(prisma.application.findMany).mockResolvedValue([
      applicationWithCandidate({ created_at: new Date(), updated_at: new Date() }),
    ]);

    const response = await app.inject({
      method: 'GET',
      url: '/api/applications?page=1&limit=10&search=Alice',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.total).toBe(1);
    expect(body.data[0]).toHaveProperty('candidate');

    // Ensure server-side join filters are passed (cross-entity search)
    const call = vi.mocked(prisma.application.findMany).mock.calls[0];
    expect(call).toBeTruthy();
    const [args] = call ?? [];
    expect(args).toBeTruthy();
    jsonIncludesAll(args, ['candidate', 'name', 'email', 'location']);
  });
});

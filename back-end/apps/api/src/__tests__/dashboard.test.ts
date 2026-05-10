import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app } from './test-app.js';
import { prisma } from '../prisma.js';
import { applicationWithCandidate } from './fixtures.js';

describe('Dashboard routes', () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns dashboard metrics', async () => {
    vi.mocked(prisma.candidate.count).mockResolvedValue(2);
    vi.mocked(prisma.application.count).mockResolvedValueOnce(5); // totalApplications
    vi.mocked(prisma.application.groupBy).mockResolvedValue([
      { status: 'applied', _count: { id: 2 } },
      { status: 'rejected', _count: { id: 1 } },
    ] as unknown as Array<{ status: string; _count: { id: number } }>);
    vi.mocked(prisma.application.count).mockResolvedValueOnce(1); // hiredThisMonth
    vi.mocked(prisma.application.count).mockResolvedValueOnce(1); // rejectedCount
    vi.mocked(prisma.application.findMany).mockResolvedValue([
      applicationWithCandidate({
        created_at: new Date(),
        updated_at: new Date(),
        candidate: { id: '550e8400-e29b-41d4-a716-446655440000', name: 'Alice', email: 'alice@example.com' },
      }),
    ]);

    const response = await app.inject({ method: 'GET', url: '/api/dashboard' });
    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body).toHaveProperty('totalCandidates');
    expect(body).toHaveProperty('totalApplications');
    expect(body).toHaveProperty('byStatus');
    expect(body).toHaveProperty('hiredThisMonth');
    expect(body).toHaveProperty('rejectionRate');
    expect(body).toHaveProperty('latestApplications');
    expect(Array.isArray(body.latestApplications)).toBe(true);
    if (body.latestApplications[0]) {
      expect(typeof body.latestApplications[0].created_at).toBe('string');
      expect(typeof body.latestApplications[0].updated_at).toBe('string');
      expect(typeof body.latestApplications[0].applied_at).toBe('string');
    }
  });
});

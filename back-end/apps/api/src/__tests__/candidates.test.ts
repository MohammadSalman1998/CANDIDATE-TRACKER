import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app } from './test-app.js';
import { prisma } from '../prisma.js';
import { applicationBase, candidateBase } from './fixtures.js';

describe('Candidates routes', () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates a candidate successfully', async () => {
    const mockCandidate = candidateBase({
      name: 'New Candidate',
      email: 'new@example.com',
      location: 'Remote',
      created_at: new Date(),
      updated_at: new Date(),
    });

    vi.mocked(prisma.candidate.create).mockResolvedValue(mockCandidate);

    const response = await app.inject({
      method: 'POST',
      url: '/api/candidates',
      payload: {
        name: 'New Candidate',
        email: 'new@example.com',
        location: 'Remote',
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body).toHaveProperty('id');
    expect(body.email).toBe('new@example.com');
    expect(typeof body.created_at).toBe('string');
    expect(typeof body.updated_at).toBe('string');
  });

  it('rejects candidate creation with missing required fields', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/candidates',
      payload: {
        name: 'Incomplete Candidate',
      },
    });

    expect(response.statusCode).toBe(400);
  });

  it('retrieves candidates with pagination', async () => {
    const mockCandidates = [
      candidateBase({
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123456789',
        location: 'New York',
        created_at: new Date(),
        updated_at: new Date(),
      }),
    ];

    vi.mocked(prisma.candidate.findMany).mockResolvedValue(mockCandidates);
    vi.mocked(prisma.candidate.count).mockResolvedValue(1);

    const response = await app.inject({
      method: 'GET',
      url: '/api/candidates?page=1&limit=10',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body.data)).toBe(true);
    expect(body).toHaveProperty('page');
    expect(body).toHaveProperty('limit');
    expect(body).toHaveProperty('total');
  });

  it('returns 404 for non-existent candidate', async () => {
    vi.mocked(prisma.candidate.findFirst).mockResolvedValue(null);

    const response = await app.inject({
      method: 'GET',
      url: '/api/candidates/550e8400-e29b-41d4-a716-446655440000',
    });

    expect(response.statusCode).toBe(404);
    const body = JSON.parse(response.body);
    expect(body).toHaveProperty('message');
  });

  it('returns candidate detail with applications', async () => {
    const mockCandidate = {
      ...candidateBase({ created_at: new Date(), updated_at: new Date() }),
      applications: [
        applicationBase({
          id: '660e8400-e29b-41d4-a716-446655440000',
          applied_at: new Date('2026-01-01T00:00:00.000Z'),
          created_at: new Date(),
          updated_at: new Date(),
        }),
      ],
    };

    vi.mocked(prisma.candidate.findFirst).mockResolvedValue(mockCandidate);

    const response = await app.inject({
      method: 'GET',
      url: '/api/candidates/550e8400-e29b-41d4-a716-446655440000',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body).toHaveProperty('applications');
    expect(Array.isArray(body.applications)).toBe(true);
    expect(body.applications[0]).toHaveProperty('applied_at');
    expect(typeof body.applications[0].applied_at).toBe('string');
  });

  it('soft deletes candidate and returns 204', async () => {
    const mockCandidate = candidateBase({ deleted_at: null });

    vi.mocked(prisma.candidate.findFirst).mockResolvedValue(mockCandidate);
    vi.mocked(prisma.candidate.update).mockResolvedValue({ ...candidateBase(), deleted_at: new Date() });

    const response = await app.inject({
      method: 'DELETE',
      url: '/api/candidates/550e8400-e29b-41d4-a716-446655440000',
    });

    expect(response.statusCode).toBe(204);
  });
});

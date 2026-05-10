/**
 * Candidates controller.
 *
 * Implements CRUD-ish handlers for the Candidate entity:
 * - List: pagination + multi-field search, always excludes soft-deleted candidates
 * - Detail: candidate profile + applications list
 * - Create/Update: validates via shared Zod schemas (wired in routes)
 * - Delete: soft delete (sets `deleted_at`) and returns 204
 *
 * Note: Responses serialize Date fields to ISO strings to match shared schemas.
 */
import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { CandidateQuerySchema, CreateCandidateSchema, UpdateCandidateSchema } from '@candidate-tracker/shared';
import { serializeApplication, serializeCandidate } from '../utils/response.utils.js';
import type { Prisma } from '@prisma/client';

export class CandidatesController {
  static async getCandidates(request: FastifyRequest<{ Querystring: z.infer<typeof CandidateQuerySchema> }>) {
    const { search, page, limit } = request.query;
    const filters: Prisma.CandidateWhereInput[] = [{ deleted_at: null }];

    if (search?.trim()) {
      const term = search.trim();
      filters.push({
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { email: { contains: term, mode: 'insensitive' } },
          { phone: { contains: term, mode: 'insensitive' } },
          { location: { contains: term, mode: 'insensitive' } },
        ],
      });
    }

    const where: Prisma.CandidateWhereInput =
      filters.length > 1 ? { AND: filters } : { deleted_at: null };

    const [total, data] = await Promise.all([
      prisma.candidate.count({ where }),
      prisma.candidate.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
    ]);

    return { data: data.map(serializeCandidate), page, limit, total };
  }

  static async getCandidateById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    const candidate = await prisma.candidate.findFirst({
      where: { id, deleted_at: null },
      include: {
        applications: {
          orderBy: { created_at: 'desc' },
        },
      },
    });

    if (!candidate) {
      return reply.status(404).send({ message: 'Candidate not found' });
    }

    return {
      ...serializeCandidate(candidate),
      applications: candidate.applications.map(serializeApplication),
    };
  }

  static async createCandidate(request: FastifyRequest<{ Body: z.infer<typeof CreateCandidateSchema> }>, reply: FastifyReply) {
    const body = request.body;
    const candidate = await prisma.candidate.create({
      data: body,
    });

    reply.status(201);
    return serializeCandidate(candidate);
  }

  static async updateCandidate(
    request: FastifyRequest<{ Params: { id: string }; Body: z.infer<typeof UpdateCandidateSchema> }>,
    reply: FastifyReply,
  ) {
    const { id } = request.params;
    const body = request.body;
    const candidate = await prisma.candidate.findFirst({
      where: { id, deleted_at: null },
    });

    if (!candidate) {
      return reply.status(404).send({ message: 'Candidate not found' });
    }

    const updated = await prisma.candidate.update({
      where: { id },
      data: body,
    });

    return serializeCandidate(updated);
  }

  static async deleteCandidate(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    const candidate = await prisma.candidate.findFirst({
      where: { id, deleted_at: null },
    });

    if (!candidate) {
      return reply.status(404).send({ message: 'Candidate not found' });
    }

    await prisma.candidate.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    reply.status(204);
    return reply.send(null);
  }
}

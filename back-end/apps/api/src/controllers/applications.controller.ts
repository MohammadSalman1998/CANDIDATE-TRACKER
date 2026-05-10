/**
 * Applications controller.
 *
 * Implements CRUD handlers for the Application entity with key requirements:
 * - List: pagination + filters (status, date range) + cross-entity search (JOIN via Prisma relation)
 * - Detail: includes parent candidate summary
 * - Create/Update: validates candidate existence, parses `applied_at` safely
 * - Delete: hard delete (per challenge: soft delete acceptable but not required here)
 *
 * Note: Responses serialize Date fields to ISO strings to match shared schemas.
 */
import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { ApplicationQuerySchema, CreateApplicationSchema, UpdateApplicationSchema } from '@candidate-tracker/shared';
import { parseDate } from '../utils/date.utils.js';
import { serializeApplication } from '../utils/response.utils.js';
import type { Prisma } from '@prisma/client';

export class ApplicationsController {
  static async getApplications(request: FastifyRequest<{ Querystring: z.infer<typeof ApplicationQuerySchema> }>) {
    const { search, status, from, to, page, limit } = request.query;
    const conditions: Prisma.ApplicationWhereInput[] = [{ candidate: { deleted_at: null } }];

    if (status) {
      conditions.push({ status });
    }

    const fromDate = parseDate(from);
    const toDate = parseDate(to);

    if (fromDate || toDate) {
      const range: Prisma.DateTimeFilter = {};
      if (fromDate) range.gte = fromDate;
      if (toDate) range.lte = toDate;
      conditions.push({ applied_at: range });
    }

    if (search?.trim()) {
      const term = search.trim();
      conditions.push({
        OR: [
          { job_title: { contains: term, mode: 'insensitive' } },
          { company: { contains: term, mode: 'insensitive' } },
          { source: { contains: term, mode: 'insensitive' } },
          { notes: { contains: term, mode: 'insensitive' } },
          {
            candidate: {
              OR: [
                { name: { contains: term, mode: 'insensitive' } },
                { email: { contains: term, mode: 'insensitive' } },
                { location: { contains: term, mode: 'insensitive' } },
              ],
            },
          },
        ],
      });
    }

    const where: Prisma.ApplicationWhereInput =
      conditions.length > 1 ? { AND: conditions } : conditions[0];

    const [total, data] = await Promise.all([
      prisma.application.count({ where }),
      prisma.application.findMany({
        where,
        include: { candidate: { select: { id: true, name: true, email: true } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
    ]);

    return {
      data: data.map(serializeApplication),
      page,
      limit,
      total,
    };
  }

  static async getApplicationById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    const application = await prisma.application.findFirst({
      where: { id, candidate: { deleted_at: null } },
      include: { candidate: { select: { id: true, name: true, email: true } } },
    });

    if (!application) {
      return reply.status(404).send({ message: 'Application not found' });
    }

    return serializeApplication(application);
  }

  static async createApplication(request: FastifyRequest<{ Body: z.infer<typeof CreateApplicationSchema> }>, reply: FastifyReply) {
    const { candidate_id, applied_at, ...payload } = request.body;
    const candidate = await prisma.candidate.findFirst({
      where: { id: candidate_id, deleted_at: null },
    });

    if (!candidate) {
      return reply.status(404).send({ message: 'Candidate not found' });
    }

    const parsedAppliedAt = parseDate(applied_at);
    if (!parsedAppliedAt) {
      return reply.status(400).send({ message: 'Invalid applied_at date' });
    }

    const application = await prisma.application.create({
      data: {
        candidate_id,
        applied_at: parsedAppliedAt,
        ...payload,
      },
      include: { candidate: { select: { id: true, name: true, email: true } } },
    });

    reply.status(201);
    return serializeApplication(application);
  }

  static async updateApplication(request: FastifyRequest<{ Params: { id: string }; Body: z.infer<typeof UpdateApplicationSchema> }>, reply: FastifyReply) {
    const { id } = request.params;
    const body = request.body;
    const existing = await prisma.application.findUnique({
      where: { id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Application not found' });
    }

    const updateData: Prisma.ApplicationUpdateInput = { ...body };

    if ('candidate_id' in body && body.candidate_id) {
      const candidate = await prisma.candidate.findFirst({
        where: { id: body.candidate_id, deleted_at: null },
      });

      if (!candidate) {
        return reply.status(404).send({ message: 'Candidate not found' });
      }
    }

    if ('applied_at' in body && body.applied_at) {
      const parsed = parseDate(body.applied_at);
      if (!parsed) {
        return reply.status(400).send({ message: 'Invalid applied_at date' });
      }
      updateData.applied_at = parsed;
    }

    const updated = await prisma.application.update({
      where: { id },
      data: updateData,
      include: { candidate: { select: { id: true, name: true, email: true } } },
    });

    return serializeApplication(updated);
  }

  static async deleteApplication(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    const existing = await prisma.application.findUnique({
      where: { id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Application not found' });
    }

    await prisma.application.delete({ where: { id } });
    reply.status(204);
    return reply.send(null);
  }
}

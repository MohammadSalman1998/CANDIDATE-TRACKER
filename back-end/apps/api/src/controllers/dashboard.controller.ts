/**
 * Dashboard controller.
 *
 * Provides aggregated metrics for the home dashboard.
 * All numbers are computed in the database (counts/groupBy/findMany) and exclude
 * soft-deleted candidates via `candidate.deleted_at: null`.
 */
import type { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../prisma.js';
import { serializeApplication } from '../utils/response.utils.js';

const statuses = [
  'applied',
  'screening',
  'interview',
  'offer',
  'hired',
  'rejected',
] as const;

export class DashboardController {
  static async getDashboard(request: FastifyRequest, reply: FastifyReply) {
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const nextMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);

    const [totalCandidates, totalApplications, statusGroups, hiredThisMonth, rejectedCount, latestApplications] =
      await Promise.all([
        prisma.candidate.count({ where: { deleted_at: null } }),
        prisma.application.count({ where: { candidate: { deleted_at: null } } }),
        prisma.application.groupBy({
          by: ['status'],
          _count: { id: true },
          where: { candidate: { deleted_at: null } },
        }),
        prisma.application.count({
          where: {
            status: 'hired',
            applied_at: { gte: monthStart, lt: nextMonthStart },
            candidate: { deleted_at: null },
          },
        }),
        prisma.application.count({
          where: {
            status: 'rejected',
            candidate: { deleted_at: null },
          },
        }),
        prisma.application.findMany({
          where: { candidate: { deleted_at: null } },
          include: { candidate: { select: { name: true, email: true } } },
          orderBy: { created_at: 'desc' },
          take: 10,
        }),
      ]);

    const byStatus = statuses.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {} as Record<(typeof statuses)[number], number>);

    for (const group of statusGroups) {
      const key = group.status as (typeof statuses)[number];
      byStatus[key] = group._count.id;
    }

    const rejectionRate = totalApplications
      ? Number(((rejectedCount / totalApplications) * 100).toFixed(1))
      : 0;

    return {
      totalCandidates,
      totalApplications,
      byStatus,
      hiredThisMonth,
      rejectionRate,
      latestApplications: latestApplications.map(serializeApplication),
    };
  }
}

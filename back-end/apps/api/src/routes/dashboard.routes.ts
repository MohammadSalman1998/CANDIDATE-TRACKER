/**
 * Dashboard routes plugin.
 *
 * Exposes `GET /api/dashboard` returning aggregated pipeline metrics.
 */
import type { FastifyInstance } from 'fastify';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { DashboardMetricsSchema } from '@candidate-tracker/shared';

export default async function dashboardRoutes(app: FastifyInstance) {
  app.get(
    '/api/dashboard',
    {
      schema: {
        response: {
          200: DashboardMetricsSchema,
        },
      },
    },
    DashboardController.getDashboard,
  );
}

/**
 * Fastify application factory.
 *
 * - Registers Zod type provider (request/response validation + serialization)
 * - Registers CORS + global error handler
 * - Mounts API routes under `/api/*`
 * - Disconnects Prisma on shutdown
 *
 * Exported as a builder so tests can use Fastify `inject()` without opening a port.
 */
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type { ZodTypeProvider } from '@fastify/type-provider-zod';
import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod';
import { prisma } from './prisma.js';
import { apiConfig } from './config.js';
import candidateRoutes from './routes/candidates.routes.js';
import applicationRoutes from './routes/applications.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

export function buildApp() {
  const app = Fastify({ logger: true }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  void app.register(cors, {
    origin: apiConfig.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  });

  void app.register(helmet, { contentSecurityPolicy: false });

  void app.register(rateLimit, {
    max: apiConfig.rateLimitMax,
    timeWindow: apiConfig.rateLimitWindow,
  });

  app.addHook('onRequest', async (request, reply) => {
    if (request.method !== 'GET' && request.method !== 'HEAD' && request.method !== 'OPTIONS') {
      const contentType = request.headers['content-type'] ?? '';
      if (!contentType.includes('application/json')) {
        return reply.status(415).send({ message: 'Unsupported media type. Use application/json.' });
      }
    }
  });

  errorHandler(app);
  void app.register(candidateRoutes);
  void app.register(applicationRoutes);
  void app.register(dashboardRoutes);

  app.addHook('onClose', async () => {
    await prisma.$disconnect();
  });

  return app;
}

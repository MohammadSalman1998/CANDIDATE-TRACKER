/**
 * API entrypoint.
 *
 * Starts the Fastify server (HTTP) using env-driven `PORT`/`HOST`.
 * Keep this file minimal; app composition lives in `app.ts`.
 */
import 'dotenv/config';
import { buildApp } from './app.js';
import { apiConfig } from './config.js';

const app = buildApp();

const start = async () => {
  try {
    await app.listen({ port: apiConfig.port, host: apiConfig.host });
    app.log.info(`Server running at http://localhost:${apiConfig.port}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

void start();

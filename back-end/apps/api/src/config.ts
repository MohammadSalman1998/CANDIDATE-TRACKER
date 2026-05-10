import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().nonempty(),
  PORT: z.coerce.number().int().positive().default(3001),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  RATE_LIMIT_WINDOW: z.string().default('1 minute'),
});

const parseResult = envSchema.safeParse(process.env);
if (!parseResult.success) {
  throw new Error(`Invalid environment variables:\n${JSON.stringify(parseResult.error.format(), null, 2)}`);
}

const raw = parseResult.data;

export const apiConfig = {
  databaseUrl: raw.DATABASE_URL,
  port: raw.PORT,
  host: raw.HOST,
  nodeEnv: raw.NODE_ENV,
  corsOrigins: raw.CORS_ORIGIN.split(',').map((value) => value.trim()).filter(Boolean),
  rateLimitMax: raw.RATE_LIMIT_MAX,
  rateLimitWindow: raw.RATE_LIMIT_WINDOW,
};

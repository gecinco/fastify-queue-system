import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default('0.0.0.0'),

  // Redis
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().optional(),

  // Workers
  WORKER_CONCURRENCY: z.coerce.number().default(5),
  API_ONLY: z.string().transform((val) => val === 'true').default('false'),
  WORKERS_ONLY: z.string().transform((val) => val === 'true').default('false'),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;

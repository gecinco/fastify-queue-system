import IORedis from 'ioredis';
import { env } from './env.js';

export const createRedisConnection = () => {
  return new IORedis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
    maxRetriesPerRequest: null, // Required by BullMQ
  });
};

export const redisConnection = createRedisConnection();

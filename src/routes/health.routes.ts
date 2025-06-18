import { FastifyInstance } from 'fastify';
import { allQueues } from '../queues/index.js';
import { redisConnection } from '../config/redis.js';

export const healthRoutes = async (fastify: FastifyInstance) => {
  fastify.get('/health', async (request, reply) => {
    const redisStatus = redisConnection.status;

    // Get queue stats
    const queueStats = await Promise.all(
      allQueues.map(async (queue) => {
        const [waiting, active, completed, failed] = await Promise.all([
          queue.getWaitingCount(),
          queue.getActiveCount(),
          queue.getCompletedCount(),
          queue.getFailedCount(),
        ]);

        return {
          name: queue.name,
          waiting,
          active,
          completed,
          failed,
        };
      })
    );

    const isHealthy = redisStatus === 'ready';

    return reply.status(isHealthy ? 200 : 503).send({
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      redis: {
        status: redisStatus,
      },
      queues: queueStats,
    });
  });

  fastify.get('/health/ready', async (request, reply) => {
    const redisStatus = redisConnection.status;

    if (redisStatus !== 'ready') {
      return reply.status(503).send({ ready: false });
    }

    return reply.send({ ready: true });
  });

  fastify.get('/health/live', async (request, reply) => {
    return reply.send({ alive: true });
  });
};

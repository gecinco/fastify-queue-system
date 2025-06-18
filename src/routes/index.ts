import { FastifyInstance } from 'fastify';
import { emailRoutes } from './email.routes.js';
import { notificationRoutes } from './notification.routes.js';
import { reportRoutes } from './report.routes.js';
import { healthRoutes } from './health.routes.js';

export const registerRoutes = async (fastify: FastifyInstance) => {
  // Health routes at root
  await fastify.register(healthRoutes);

  // API routes
  await fastify.register(
    async (api) => {
      await api.register(emailRoutes, { prefix: '/emails' });
      await api.register(notificationRoutes, { prefix: '/notifications' });
      await api.register(reportRoutes, { prefix: '/reports' });
    },
    { prefix: '/api' }
  );
};

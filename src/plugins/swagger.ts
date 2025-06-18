import { FastifyInstance } from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

export const registerSwagger = async (fastify: FastifyInstance) => {
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Queue Workers API',
        description: 'API for managing job queues',
        version: '1.0.0',
      },
      tags: [
        { name: 'Email', description: 'Email queue operations' },
        { name: 'Notification', description: 'Notification queue operations' },
        { name: 'Report', description: 'Report generation queue' },
        { name: 'Health', description: 'Health check endpoints' },
      ],
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });
};

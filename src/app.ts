import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerRoutes } from './routes/index.js';
import { registerBullBoard } from './plugins/bullboard.js';
import { registerSwagger } from './plugins/swagger.js';
import { logger } from './utils/logger.js';
import { env } from './config/env.js';

export const buildApp = async () => {
  const fastify = Fastify({
    logger: {
      level: env.NODE_ENV === 'production' ? 'info' : 'debug',
      transport:
        env.NODE_ENV !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'HH:MM:ss',
              },
            }
          : undefined,
    },
  });

  // CORS
  await fastify.register(cors, {
    origin: true,
  });

  // Swagger documentation
  await registerSwagger(fastify);

  // Bull Board dashboard
  await registerBullBoard(fastify);

  // API routes
  await registerRoutes(fastify);

  // Global error handler
  fastify.setErrorHandler((error, request, reply) => {
    logger.error({ error, url: request.url }, 'Request error');

    reply.status(error.statusCode || 500).send({
      success: false,
      error: error.message,
      ...(env.NODE_ENV !== 'production' && { stack: error.stack }),
    });
  });

  return fastify;
};

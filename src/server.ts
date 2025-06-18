import { buildApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { closeQueues } from './queues/index.js';
import { startWorkers, stopWorkers } from './workers/index.js';

const start = async () => {
  try {
    // Build Fastify app
    const app = await buildApp();

    // Start workers if not API-only mode
    if (!env.API_ONLY) {
      startWorkers();
    }

    // Start server
    await app.listen({
      port: env.PORT,
      host: env.HOST,
    });

    logger.info(`🚀 Server running at http://${env.HOST}:${env.PORT}`);
    logger.info(`📚 Swagger docs: http://${env.HOST}:${env.PORT}/docs`);
    logger.info(`📊 Bull Board: http://${env.HOST}:${env.PORT}/admin/queues`);

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);

      try {
        await app.close();
        logger.info('HTTP server closed');

        if (!env.API_ONLY) {
          await stopWorkers();
        }

        await closeQueues();

        logger.info('Shutdown complete');
        process.exit(0);
      } catch (error) {
        logger.error({ error }, 'Error during shutdown');
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
};

start();

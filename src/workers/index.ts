import { Worker } from 'bullmq';
import { createEmailWorker } from './email.worker.js';
import { createNotificationWorker } from './notification.worker.js';
import { createReportWorker } from './report.worker.js';
import { createImageWorker } from './image.worker.js';
import { logger } from '../utils/logger.js';

let workers: Worker[] = [];

export const startWorkers = () => {
  logger.info('Starting workers...');

  workers = [
    createEmailWorker(),
    createNotificationWorker(),
    createReportWorker(),
    createImageWorker(),
  ];

  logger.info(`Started ${workers.length} workers`);

  return workers;
};

export const stopWorkers = async () => {
  logger.info('Stopping workers...');

  await Promise.all(workers.map((worker) => worker.close()));

  logger.info('All workers stopped');
};

// If running standalone
if (process.env.WORKERS_ONLY === 'true') {
  startWorkers();

  const shutdown = async () => {
    logger.info('Received shutdown signal');
    await stopWorkers();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

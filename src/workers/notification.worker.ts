import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { NOTIFICATION_QUEUE_NAME, PushNotificationJob } from '../jobs/notification.job.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

const processNotification = async (job: Job<PushNotificationJob>): Promise<{ delivered: boolean }> => {
  const { userId, title, message, priority } = job.data;

  logger.info({ jobId: job.id, userId, title, priority }, 'Processing notification job');

  // Simulate push notification
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000));

  // Simulate occasional failures
  if (Math.random() < 0.05) {
    throw new Error('Push notification service unavailable');
  }

  logger.info({ jobId: job.id, userId }, 'Notification delivered');

  return { delivered: true };
};

export const createNotificationWorker = () => {
  const worker = new Worker<PushNotificationJob>(NOTIFICATION_QUEUE_NAME, processNotification, {
    connection: redisConnection,
    concurrency: env.WORKER_CONCURRENCY * 2, // Higher concurrency for notifications
    limiter: {
      max: 500,
      duration: 60000,
    },
  });

  worker.on('completed', (job, result) => {
    logger.info({ jobId: job.id, result }, 'Notification job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, 'Notification job failed');
  });

  return worker;
};

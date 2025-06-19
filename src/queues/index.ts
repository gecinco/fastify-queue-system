import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { EMAIL_QUEUE_NAME, emailJobOptions } from '../jobs/email.job.js';
import { NOTIFICATION_QUEUE_NAME, notificationJobOptions } from '../jobs/notification.job.js';
import { REPORT_QUEUE_NAME, reportJobOptions } from '../jobs/report.job.js';
import { IMAGE_QUEUE_NAME, imageJobOptions } from '../jobs/image.job.js';
import { logger } from '../utils/logger.js';

// Email Queue
export const emailQueue = new Queue(EMAIL_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: emailJobOptions,
});

// Notification Queue
export const notificationQueue = new Queue(NOTIFICATION_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: notificationJobOptions,
});

// Report Queue
export const reportQueue = new Queue(REPORT_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: reportJobOptions,
});

// Image Queue
export const imageQueue = new Queue(IMAGE_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: imageJobOptions,
});

// All queues for Bull Board
export const allQueues = [
  emailQueue,
  notificationQueue,
  reportQueue,
  imageQueue,
];

// Graceful shutdown
export const closeQueues = async () => {
  logger.info('Closing queues...');
  await Promise.all(allQueues.map((queue) => queue.close()));
  logger.info('All queues closed');
};

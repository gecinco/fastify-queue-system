import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { EMAIL_QUEUE_NAME, SendEmailJob } from '../jobs/email.job.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

const processEmail = async (job: Job<SendEmailJob>): Promise<{ sent: boolean; messageId: string }> => {
  const { to, subject, body, template } = job.data;

  logger.info({ jobId: job.id, to, subject }, 'Processing email job');

  // Simulate email sending
  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000));

  // Simulate occasional failures for testing
  if (Math.random() < 0.1) {
    throw new Error('Simulated email sending failure');
  }

  const messageId = `msg_${Date.now()}_${Math.random().toString(36).substring(7)}`;

  logger.info({ jobId: job.id, messageId }, 'Email sent successfully');

  return { sent: true, messageId };
};

export const createEmailWorker = () => {
  const worker = new Worker<SendEmailJob>(EMAIL_QUEUE_NAME, processEmail, {
    connection: redisConnection,
    concurrency: env.WORKER_CONCURRENCY,
    limiter: {
      max: 100, // Max 100 jobs
      duration: 60000, // per minute
    },
  });

  worker.on('completed', (job, result) => {
    logger.info({ jobId: job.id, result }, 'Email job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, 'Email job failed');
  });

  worker.on('stalled', (jobId) => {
    logger.warn({ jobId }, 'Email job stalled');
  });

  return worker;
};

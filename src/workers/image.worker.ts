import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { IMAGE_QUEUE_NAME, ProcessImageJob } from '../jobs/image.job.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

interface ImageResult {
  originalUrl: string;
  processedUrl: string;
  operations: string[];
  processingTime: number;
}

const processImage = async (job: Job<ProcessImageJob>): Promise<ImageResult> => {
  const startTime = Date.now();
  const { imageUrl, operations, options } = job.data;

  logger.info({ jobId: job.id, imageUrl, operations }, 'Processing image job');

  // Simulate image processing for each operation
  for (let i = 0; i < operations.length; i++) {
    const operation = operations[i];
    logger.debug({ jobId: job.id, operation }, `Applying operation: ${operation}`);

    // Simulate processing time per operation
    await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000));

    await job.updateProgress(Math.round(((i + 1) / operations.length) * 100));
  }

  const processedUrl = `https://cdn.example.com/processed/${Date.now()}_${Math.random().toString(36).substring(7)}.${options?.format || 'jpg'}`;
  const processingTime = Date.now() - startTime;

  logger.info({ jobId: job.id, processedUrl, processingTime }, 'Image processed successfully');

  return {
    originalUrl: imageUrl,
    processedUrl,
    operations,
    processingTime,
  };
};

export const createImageWorker = () => {
  const worker = new Worker<ProcessImageJob, ImageResult>(IMAGE_QUEUE_NAME, processImage, {
    connection: redisConnection,
    concurrency: env.WORKER_CONCURRENCY,
  });

  worker.on('completed', (job, result) => {
    logger.info({ jobId: job.id, result }, 'Image job completed');

    // If callback URL provided, notify
    if (job.data.callbackUrl) {
      logger.info({ callbackUrl: job.data.callbackUrl }, 'Would notify callback URL');
      // In production, you'd make an HTTP request here
    }
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, 'Image job failed');
  });

  return worker;
};

import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { REPORT_QUEUE_NAME, GenerateReportJob } from '../jobs/report.job.js';
import { logger } from '../utils/logger.js';

interface ReportResult {
  reportId: string;
  fileUrl: string;
  generatedAt: string;
}

const processReport = async (job: Job<GenerateReportJob>): Promise<ReportResult> => {
  const { type, period, format, requestedBy } = job.data;

  logger.info({ jobId: job.id, type, period, format }, 'Processing report job');

  // Update progress
  await job.updateProgress(10);

  // Simulate data fetching
  await new Promise((resolve) => setTimeout(resolve, 2000));
  await job.updateProgress(30);

  // Simulate data processing
  await new Promise((resolve) => setTimeout(resolve, 3000));
  await job.updateProgress(60);

  // Simulate report generation
  await new Promise((resolve) => setTimeout(resolve, 2000));
  await job.updateProgress(90);

  // Simulate file upload
  await new Promise((resolve) => setTimeout(resolve, 1000));
  await job.updateProgress(100);

  const reportId = `report_${Date.now()}`;
  const fileUrl = `https://storage.example.com/reports/${reportId}.${format}`;

  logger.info({ jobId: job.id, reportId, fileUrl }, 'Report generated successfully');

  return {
    reportId,
    fileUrl,
    generatedAt: new Date().toISOString(),
  };
};

export const createReportWorker = () => {
  const worker = new Worker<GenerateReportJob, ReportResult>(REPORT_QUEUE_NAME, processReport, {
    connection: redisConnection,
    concurrency: 2, // Limited concurrency for heavy reports
  });

  worker.on('completed', (job, result) => {
    logger.info({ jobId: job.id, result }, 'Report job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, 'Report job failed');
  });

  worker.on('progress', (job, progress) => {
    logger.info({ jobId: job.id, progress }, 'Report job progress');
  });

  return worker;
};

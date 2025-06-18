import { FastifyInstance } from 'fastify';
import { reportQueue } from '../queues/index.js';
import { generateReportSchema } from '../jobs/report.job.js';
import { logger } from '../utils/logger.js';

export const reportRoutes = async (fastify: FastifyInstance) => {
  // Generate report
  fastify.post('/generate', {
    schema: {
      description: 'Queue a report for generation',
      tags: ['Report'],
    },
  }, async (request, reply) => {
    const result = generateReportSchema.safeParse(request.body);

    if (!result.success) {
      return reply.status(400).send({
        success: false,
        error: result.error.errors,
      });
    }

    const job = await reportQueue.add('generate-report', result.data);

    logger.info({ jobId: job.id, type: result.data.type }, 'Report job added');

    return reply.status(202).send({
      success: true,
      jobId: job.id,
      message: 'Report generation queued',
      statusUrl: `/api/reports/${job.id}/status`,
    });
  });

  // Get report status
  fastify.get('/:jobId/status', async (request, reply) => {
    const { jobId } = request.params as { jobId: string };

    const job = await reportQueue.getJob(jobId);

    if (!job) {
      return reply.status(404).send({
        success: false,
        error: 'Report job not found',
      });
    }

    const state = await job.getState();

    return reply.send({
      success: true,
      report: {
        id: job.id,
        state,
        progress: job.progress,
        type: job.data.type,
        format: job.data.format,
        result: job.returnvalue,
        failedReason: job.failedReason,
        createdAt: new Date(job.timestamp).toISOString(),
        completedAt: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
      },
    });
  });

  // List pending/active reports
  fastify.get('/', async (request, reply) => {
    const [waiting, active, completed, failed] = await Promise.all([
      reportQueue.getWaiting(0, 10),
      reportQueue.getActive(0, 10),
      reportQueue.getCompleted(0, 10),
      reportQueue.getFailed(0, 10),
    ]);

    return reply.send({
      success: true,
      reports: {
        waiting: waiting.map((j) => ({ id: j.id, type: j.data.type })),
        active: active.map((j) => ({ id: j.id, type: j.data.type, progress: j.progress })),
        completed: completed.map((j) => ({ id: j.id, type: j.data.type, result: j.returnvalue })),
        failed: failed.map((j) => ({ id: j.id, type: j.data.type, error: j.failedReason })),
      },
    });
  });
};

import { FastifyInstance } from 'fastify';
import { emailQueue } from '../queues/index.js';
import { sendEmailSchema, bulkEmailSchema, SendEmailJob } from '../jobs/email.job.js';
import { logger } from '../utils/logger.js';

export const emailRoutes = async (fastify: FastifyInstance) => {
  // Send single email
  fastify.post('/send', {
    schema: {
      description: 'Add email to queue',
      tags: ['Email'],
      body: {
        type: 'object',
        required: ['to', 'subject', 'body'],
        properties: {
          to: { type: 'string', format: 'email' },
          subject: { type: 'string' },
          body: { type: 'string' },
          template: { type: 'string' },
        },
      },
      response: {
        202: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            jobId: { type: 'string' },
            message: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const result = sendEmailSchema.safeParse(request.body);

    if (!result.success) {
      return reply.status(400).send({
        success: false,
        error: result.error.errors,
      });
    }

    const job = await emailQueue.add('send-email', result.data);

    logger.info({ jobId: job.id, to: result.data.to }, 'Email job added to queue');

    return reply.status(202).send({
      success: true,
      jobId: job.id,
      message: 'Email queued successfully',
    });
  });

  // Send bulk emails
  fastify.post('/send-bulk', {
    schema: {
      description: 'Add multiple emails to queue',
      tags: ['Email'],
    },
  }, async (request, reply) => {
    const result = bulkEmailSchema.safeParse(request.body);

    if (!result.success) {
      return reply.status(400).send({
        success: false,
        error: result.error.errors,
      });
    }

    const jobs = await emailQueue.addBulk(
      result.data.emails.map((email) => ({
        name: 'send-email',
        data: { ...email, template: result.data.template } as SendEmailJob,
      }))
    );

    logger.info({ count: jobs.length }, 'Bulk email jobs added to queue');

    return reply.status(202).send({
      success: true,
      count: jobs.length,
      jobIds: jobs.map((j) => j.id),
      message: `${jobs.length} emails queued successfully`,
    });
  });

  // Get job status
  fastify.get('/:jobId/status', async (request, reply) => {
    const { jobId } = request.params as { jobId: string };

    const job = await emailQueue.getJob(jobId);

    if (!job) {
      return reply.status(404).send({
        success: false,
        error: 'Job not found',
      });
    }

    const state = await job.getState();

    return reply.send({
      success: true,
      job: {
        id: job.id,
        state,
        progress: job.progress,
        data: job.data,
        returnvalue: job.returnvalue,
        failedReason: job.failedReason,
        attemptsMade: job.attemptsMade,
        timestamp: job.timestamp,
        finishedOn: job.finishedOn,
      },
    });
  });
};

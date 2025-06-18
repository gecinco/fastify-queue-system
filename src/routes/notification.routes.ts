import { FastifyInstance } from 'fastify';
import { notificationQueue } from '../queues/index.js';
import {
  pushNotificationSchema,
  scheduledNotificationSchema,
  getJobPriority,
} from '../jobs/notification.job.js';
import { logger } from '../utils/logger.js';

export const notificationRoutes = async (fastify: FastifyInstance) => {
  // Send push notification
  fastify.post('/push', {
    schema: {
      description: 'Send push notification',
      tags: ['Notification'],
    },
  }, async (request, reply) => {
    const result = pushNotificationSchema.safeParse(request.body);

    if (!result.success) {
      return reply.status(400).send({
        success: false,
        error: result.error.errors,
      });
    }

    const job = await notificationQueue.add('push-notification', result.data, {
      priority: getJobPriority(result.data.priority),
    });

    logger.info({ jobId: job.id, userId: result.data.userId }, 'Notification job added');

    return reply.status(202).send({
      success: true,
      jobId: job.id,
      message: 'Notification queued successfully',
    });
  });

  // Schedule notification
  fastify.post('/schedule', {
    schema: {
      description: 'Schedule a notification for later',
      tags: ['Notification'],
    },
  }, async (request, reply) => {
    const result = scheduledNotificationSchema.safeParse(request.body);

    if (!result.success) {
      return reply.status(400).send({
        success: false,
        error: result.error.errors,
      });
    }

    const sendAt = new Date(result.data.sendAt);
    const delay = sendAt.getTime() - Date.now();

    if (delay < 0) {
      return reply.status(400).send({
        success: false,
        error: 'sendAt must be in the future',
      });
    }

    const job = await notificationQueue.add(
      'scheduled-notification',
      {
        userId: result.data.userId,
        title: result.data.title,
        message: result.data.message,
        priority: 'normal' as const,
      },
      { delay }
    );

    logger.info({ jobId: job.id, sendAt: result.data.sendAt, delay }, 'Scheduled notification added');

    return reply.status(202).send({
      success: true,
      jobId: job.id,
      scheduledFor: result.data.sendAt,
      message: 'Notification scheduled successfully',
    });
  });
};

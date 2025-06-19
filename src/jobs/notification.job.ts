import { z } from 'zod';

export const pushNotificationSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  data: z.record(z.unknown()).optional(),
  priority: z.enum(['low', 'normal', 'high']).default('normal'),
});

export const scheduledNotificationSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  sendAt: z.string().datetime(),
});

export type PushNotificationJob = z.infer<typeof pushNotificationSchema>;
export type ScheduledNotificationJob = z.infer<typeof scheduledNotificationSchema>;

export const NOTIFICATION_QUEUE_NAME = 'notification-queue';

export const notificationJobOptions = {
  attempts: 5,
  backoff: {
    type: 'exponential' as const,
    delay: 1000,
  },
  removeOnComplete: {
    age: 1800, // 30 minutes
    count: 500,
  },
  removeOnFail: {
    age: 43200, // 12 hours
  },
};

export const getJobPriority = (priority: 'low' | 'normal' | 'high'): number => {
  switch (priority) {
    case 'high':
      return 1;
    case 'normal':
      return 2;
    case 'low':
      return 3;
    default:
      return 2;
  }
};

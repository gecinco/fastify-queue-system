import { z } from 'zod';

export const sendEmailSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1).max(200),
  body: z.string().min(1),
  template: z.string().optional(),
  attachments: z
    .array(
      z.object({
        filename: z.string(),
        content: z.string(),
      })
    )
    .optional(),
});

export const bulkEmailSchema = z.object({
  emails: z.array(
    z.object({
      to: z.string().email(),
      subject: z.string().min(1).max(200),
      body: z.string().min(1),
    })
  ),
  template: z.string().optional(),
});

export type SendEmailJob = z.infer<typeof sendEmailSchema>;
export type BulkEmailJob = z.infer<typeof bulkEmailSchema>;

export const EMAIL_QUEUE_NAME = 'email-queue';

export const emailJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 2000,
  },
  removeOnComplete: {
    age: 3600, // 1 hour
    count: 1000,
  },
  removeOnFail: {
    age: 86400, // 24 hours
  },
};

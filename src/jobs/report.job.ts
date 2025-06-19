import { z } from 'zod';

export const generateReportSchema = z.object({
  type: z.enum(['sales', 'inventory', 'users', 'analytics']),
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  format: z.enum(['pdf', 'csv', 'xlsx']).default('pdf'),
  filters: z
    .object({
      startDate: z.string().datetime().optional(),
      endDate: z.string().datetime().optional(),
      categories: z.array(z.string()).optional(),
    })
    .optional(),
  requestedBy: z.string().uuid(),
});

export type GenerateReportJob = z.infer<typeof generateReportSchema>;

export const REPORT_QUEUE_NAME = 'report-queue';

export const reportJobOptions = {
  attempts: 2,
  backoff: {
    type: 'fixed' as const,
    delay: 5000,
  },
  removeOnComplete: {
    age: 7200, // 2 hours
    count: 100,
  },
  removeOnFail: {
    age: 172800, // 48 hours
  },
  // Reports can take a while
  timeout: 300000, // 5 minutes
};

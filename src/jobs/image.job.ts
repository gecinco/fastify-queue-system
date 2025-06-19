import { z } from 'zod';

export const processImageSchema = z.object({
  imageUrl: z.string().url(),
  operations: z.array(
    z.enum(['resize', 'compress', 'watermark', 'thumbnail', 'convert'])
  ),
  options: z
    .object({
      width: z.number().positive().optional(),
      height: z.number().positive().optional(),
      quality: z.number().min(1).max(100).optional(),
      format: z.enum(['jpg', 'png', 'webp']).optional(),
      watermarkText: z.string().optional(),
    })
    .optional(),
  callbackUrl: z.string().url().optional(),
});

export type ProcessImageJob = z.infer<typeof processImageSchema>;

export const IMAGE_QUEUE_NAME = 'image-queue';

export const imageJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 3000,
  },
  removeOnComplete: {
    age: 1800,
    count: 200,
  },
  removeOnFail: {
    age: 86400,
  },
  timeout: 120000, // 2 minutes
};

import { z } from 'zod';

const aiResponseSchema = z.object({
  transactions: z.array(z.record(z.string(), z.any())),
  meta: z
    .object({
      runId: z.string().optional(),
      model: z.string().optional(),
    })
    .optional(),
});

export type AiResponse = z.infer<typeof aiResponseSchema>;

export const validateAiResponse = (payload: unknown): AiResponse => {
  const result = aiResponseSchema.safeParse(payload);
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? 'AI validation failed');
  }
  return result.data;
};

export const retryWithBackoff = async <T>(
  operation: () => Promise<T>,
  attempts = 3,
  baseDelay = 500,
): Promise<T> => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt === attempts) break;
      const delay = baseDelay * 2 ** (attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Operation failed');
};

export const safeJsonParse = (payload: string) => {
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
};

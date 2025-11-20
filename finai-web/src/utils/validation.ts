import { z } from 'zod';

export const userProfileSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  photoURL: z.string().url().optional(),
  onboardingStatus: z.enum(['pending', 'completed']),
  createdAt: z.string(),
  lastLoginAt: z.string(),
});

export const transactionSchema = z.object({
  id: z.string(),
  uid: z.string(),
  amount: z.number().finite(),
  currency: z.string().length(3),
  category: z.string(),
  description: z.string().min(1),
  merchant: z.string().optional(),
  timestamp: z.string(),
  source: z.enum(['manual', 'chat', 'ocr']),
  status: z.enum(['pending', 'confirmed', 'failed']),
  receiptUrl: z.string().url().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const transactionInputSchema = transactionSchema
  .omit({ id: true, createdAt: true, updatedAt: true, status: true })
  .extend({
    status: transactionSchema.shape.status.default('pending'),
  });

export const budgetSchema = z.object({
  id: z.string(),
  uid: z.string(),
  name: z.string(),
  category: z.string(),
  limit: z.number().positive(),
  spent: z.number().nonnegative(),
  currency: z.string().length(3),
  period: z.enum(['monthly', 'quarterly', 'yearly']),
  color: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const goalSchema = z.object({
  id: z.string(),
  uid: z.string(),
  name: z.string(),
  targetAmount: z.number().positive(),
  currentAmount: z.number().nonnegative(),
  currency: z.string().length(3),
  deadline: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  createdAt: z.string(),
  transactionId: z.string().optional(),
  status: z.enum(['pending', 'completed', 'error']).default('completed'),
});

export type UserProfileSchema = z.infer<typeof userProfileSchema>;
export type TransactionSchema = z.infer<typeof transactionSchema>;
export type TransactionInputSchema = z.infer<typeof transactionInputSchema>;
export type BudgetSchema = z.infer<typeof budgetSchema>;
export type GoalSchema = z.infer<typeof goalSchema>;
export type ChatMessageSchema = z.infer<typeof chatMessageSchema>;

import { validateAiResponse } from '@/utils/ai';
import { transactionInputSchema } from '@/utils/validation';
import type { TransactionInputSchema } from '@/utils/validation';

const AI_ENDPOINT = import.meta.env.VITE_AI_ENDPOINT ?? '/api/ai/transactions';

export interface ChatRequestPayload {
  message: string;
  context?: Record<string, unknown>;
}

export interface ChatResponse {
  transactions: TransactionInputSchema[];
  raw: string;
}

export const aiClient = {
  async logExpense(payload: ChatRequestPayload): Promise<ChatResponse> {
    const response = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('AI service failed');
    }

    const data = await response.json();
    const parsed = validateAiResponse(data);

    const transactions = parsed.transactions
      .map((transaction) => transactionInputSchema.safeParse(transaction))
      .filter((result): result is { success: true; data: TransactionInputSchema } => result.success)
      .map((result) => result.data);

    return { transactions, raw: JSON.stringify(data) };
  },
};

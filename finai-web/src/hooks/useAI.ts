import { useCallback, useState } from 'react';
import { aiClient } from '@/services/aiClient';
import { retryWithBackoff } from '@/utils/ai';
import type { TransactionInputSchema } from '@/utils/validation';
import { useTransactions } from './useTransactions';
import { useToast } from '@/components/ui/ToastProvider';

type ChatStatus = 'idle' | 'processing' | 'error';

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  status: 'pending' | 'completed' | 'error';
  createdAt: string;
}

export const useAI = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>('idle');
  const { createTransaction } = useTransactions();
  const { pushToast } = useToast();

  const appendMessage = useCallback((message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: ChatMessage = {
        id: createId(),
        role: 'user',
        content,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      appendMessage(userMessage);
      setStatus('processing');

      try {
        const response = await retryWithBackoff(() => aiClient.logExpense({ message: content }));

        if (!response.transactions.length) {
          throw new Error('AI did not return valid transactions');
        }

        await Promise.all(
          response.transactions.map(async (transaction: TransactionInputSchema) =>
            createTransaction(transaction),
          ),
        );

        appendMessage({
          id: createId(),
          role: 'assistant',
          content: `Logged ${response.transactions.length} transaction(s).`,
          status: 'completed',
          createdAt: new Date().toISOString(),
        });
        setStatus('idle');
      } catch (error) {
        appendMessage({
          id: createId(),
          role: 'assistant',
          content:
            error instanceof Error
              ? error.message
              : 'Something went wrong parsing your message. Please retry.',
          status: 'error',
          createdAt: new Date().toISOString(),
        });
        setStatus('error');
        pushToast({
          type: 'error',
          title: 'AI parsing failed',
          description: 'We could not parse that receipt. Please try again.',
        });
      }
    },
    [appendMessage, createTransaction, pushToast],
  );

  return {
    messages,
    status,
    sendMessage,
  };
};

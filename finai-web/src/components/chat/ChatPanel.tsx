import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ChatMessage } from '@/hooks/useAI';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

interface ChatPanelProps {
  messages: ChatMessage[];
  status: 'idle' | 'processing' | 'error';
  onSend: (message: string) => Promise<void>;
}

export const ChatPanel = ({ messages, status, onSend }: ChatPanelProps) => {
  const [draft, setDraft] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    await onSend(draft.trim());
    setDraft('');
  };

  return (
    <div className="glass-panel flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-secondary">FinAI Assistant</h2>
          <p className="text-xs text-slate-500">Describe spending and we will log it instantly.</p>
        </div>
        {status === 'processing' && <Skeleton className="h-2 w-16" />}
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
        {messages.length === 0 && (
          <div className="text-center text-sm text-slate-500">
            No chat history yet. Try “I spent $45 at Whole Foods yesterday.”
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-md rounded-2xl px-4 py-3 text-sm shadow-card ${
                message.role === 'user'
                  ? 'bg-primary text-white'
                  : 'bg-white/80 text-secondary dark:bg-slate-900/70 dark:text-slate-100'
              }`}
            >
              <p>{message.content}</p>
              {message.status === 'error' && (
                <p className="mt-2 text-xs text-danger">Something went wrong. Try again.</p>
              )}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="border-t border-white/5 p-4">
        <div className="flex items-end gap-3 rounded-3xl border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/60">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Describe your expense or paste receipt summary..."
            className="h-20 flex-1 resize-none bg-transparent text-sm text-secondary outline-none placeholder:text-slate-400"
          />
          <Button type="submit" disabled={status === 'processing'}>
            {status === 'processing' ? 'Logging...' : 'Send'}
          </Button>
        </div>
      </form>
    </div>
  );
};

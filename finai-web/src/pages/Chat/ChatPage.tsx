import { ChatPanel } from '@/components/chat/ChatPanel';
import { useAI } from '@/hooks/useAI';

const ChatPage = () => {
  const { messages, status, sendMessage } = useAI();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h1 className="text-2xl font-semibold text-secondary">Chat-based logging</h1>
        <p className="text-sm text-slate-500">
          Ask FinAI to log transactions, split receipts, and adjust budgets in natural language.
        </p>
        <div className="mt-6 grid gap-3 text-sm text-secondary">
          {[
            '“Log $28 at Starbucks as coffee.”',
            '“I paid $210 for groceries today with Amex.”',
            '“Split $120 dinner between work and personal budgets.”',
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="rounded-2xl border border-slate-200/70 px-4 py-3 text-left text-slate-600 hover:border-primary hover:text-primary dark:border-slate-800/60 dark:text-slate-300"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
      <ChatPanel messages={messages} status={status} onSend={sendMessage} />
    </div>
  );
};

export default ChatPage;

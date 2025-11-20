import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import hero from '@/assets/finai-logo.svg';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-8">
        <p className="text-2xl font-semibold text-primary">FinAI</p>
        <div className="space-x-3">
          <Button variant="ghost" onClick={() => navigate('/auth')}>
            Log in
          </Button>
          <Button onClick={() => navigate('/auth')}>Get started</Button>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="rounded-full border border-white/20 px-5 py-2 text-sm text-white/80">
          AI-first personal finance OS
        </p>
        <h1 className="mt-6 text-4xl font-semibold leading-tight md:text-6xl">
          Automate your money with chat, OCR, and realtime analytics.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-white/70">
          Connect your accounts, forward receipts, and talk to FinAI. We log every transaction and
          keep budgets, goals, and alerts in sync.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button size="lg" onClick={() => navigate('/auth')}>
            Launch App
          </Button>
          <Button variant="ghost" size="lg">
            Book a demo →
          </Button>
        </div>
        <img src={hero} alt="" className="mt-16 w-full max-w-3xl opacity-80" />
      </main>
    </div>
  );
};

export default LandingPage;

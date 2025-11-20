import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import hero from '@/assets/finai-logo.svg';

const AuthPage = () => {
  const { user, loading, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [loading, navigate, user]);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white">
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 text-center">
        <img src={hero} alt="" className="mb-8 w-24 opacity-80" />
        <h1 className="text-4xl font-semibold">Sign in to FinAI</h1>
        <p className="mt-3 max-w-xl text-sm text-white/60">
          Use your Google account to sync spending, budgets, goals, and AI insights securely.
        </p>
        <Button
          size="lg"
          className="mt-8 bg-white text-slate-900 hover:bg-slate-100"
          onClick={signInWithGoogle}
          loading={loading}
        >
          Continue with Google
        </Button>
      </div>
    </div>
  );
};

export default AuthPage;

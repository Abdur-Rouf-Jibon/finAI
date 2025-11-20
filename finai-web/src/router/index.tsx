import type { ReactNode } from 'react';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import LandingPage from '@/pages/Auth/LandingPage';
import AuthPage from '@/pages/Auth/AuthPage';
import DashboardPage from '@/pages/Dashboard/DashboardPage';
import TransactionsPage from '@/pages/Transactions/TransactionsPage';
import BudgetsPage from '@/pages/Budgets/BudgetsPage';
import GoalsPage from '@/pages/Goals/GoalsPage';
import SettingsPage from '@/pages/Settings/SettingsPage';
import ChatPage from '@/pages/Chat/ChatPage';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import { LoadingBoundary } from '@/components/modals/LoadingBoundary';

type ProtectedRouteProps = {
  children: ReactNode;
};

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingBoundary message="Checking authentication..." />;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <AppLayout>{children}</AppLayout>;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/auth',
    element: <AuthPage />,
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/transactions',
    element: (
      <ProtectedRoute>
        <TransactionsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/budgets',
    element: (
      <ProtectedRoute>
        <BudgetsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/goals',
    element: (
      <ProtectedRoute>
        <GoalsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/settings',
    element: (
      <ProtectedRoute>
        <SettingsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/chat',
    element: (
      <ProtectedRoute>
        <ChatPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

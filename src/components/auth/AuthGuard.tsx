import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useSession } from '@/context/SessionContext';

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { session, loading } = useSession();

  if (loading) {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-spinner">
          <span className="auth-loading-icon">⚡</span>
          <span className="auth-loading-text">Loading Empire...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

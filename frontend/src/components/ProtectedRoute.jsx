'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedRoute({ children, reqAdmin = false }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (reqAdmin && user.role !== 'admin') {
        router.push('/');
      }
    }
  }, [user, loading, router, reqAdmin]);

  if (loading || (!user && !loading)) {
    return (
      <div className="flex-center" style={{ minHeight: '60vh' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-blue)', animation: 'slowSpin 1s linear infinite' }}></div>
      </div>
    );
  }

  return children;
}

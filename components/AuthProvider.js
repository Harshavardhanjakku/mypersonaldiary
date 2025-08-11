import { useEffect, useState } from 'react';
import { useAuthStore } from '../lib/store';
import { useRouter } from 'next/router';

export default function AuthProvider({ children }) {
  const { user, isAuthenticated, setUser, setToken, logout } = useAuthStore();
  const router = useRouter();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    const handleRouteChange = () => {
      checkAuthStatus();
    };

    router.events.on('routeChangeComplete', handleRouteChange);
    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router]);

  const checkAuthStatus = async () => {
    setIsCheckingAuth(true);
    try {
      const response = await fetch('/api/auth/simple-check', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();

        if (data.authenticated) {
          setUser(data.user);
          setToken('authenticated');

          if (router.pathname === '/login') {
            router.push('/dashboard');
          }
        } else {
          logout();
          if (!['/', '/login'].includes(router.pathname)) {
            router.push('/login');
          }
        }
      } else {
        logout();
        if (!['/', '/login'].includes(router.pathname)) {
          router.push('/login');
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
      if (!['/', '/login'].includes(router.pathname)) {
        router.push('/login');
      }
    } finally {
      setIsCheckingAuth(false);
    }
  };

  // 🌀 Show loading spinner while checking auth on initial mount
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return children;
}

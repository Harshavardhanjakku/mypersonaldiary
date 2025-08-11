import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useAuthStore } from '../lib/store';

export default function Logout() {
  const router = useRouter();
  const logout = useAuthStore(state => state.logout);

  useEffect(() => {
    const performLogout = async () => {
      try {
        // 1. Call backend to clear session/cookies
        await fetch('/api/auth/logout', { method: 'POST' });

        // 2. Reset Zustand store
        logout();

        // 3. Clear browser storage
        if (typeof window !== 'undefined') {
          localStorage.clear();
          sessionStorage.clear();
          document.cookie.split(";").forEach(function (c) {
            document.cookie = c
              .replace(/^ +/, "")
              .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
          });
        }

        // 4. Redirect to Keycloak logout
        const keycloakUrl = process.env.NEXT_PUBLIC_KEYCLOAK_URL || 'http://localhost:8080';
        const realm = process.env.NEXT_PUBLIC_KEYCLOAK_REALM || 'diary-realm';
        const clientId = process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'diary-client';
        const redirectUri = encodeURIComponent(`${window.location.origin}/login`);
        
        window.location.href = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/logout?client_id=${clientId}&post_logout_redirect_uri=${redirectUri}`;
      } catch (error) {
        console.error('Logout error:', error);
        router.push('/login'); // fallback
      }
    };

    performLogout();
  }, [router, logout]);

  return (
    <>
      <Head>
        <title>Logging out...</title>
      </Head>
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Logging out...</p>
        </div>
      </div>
    </>
  );
}

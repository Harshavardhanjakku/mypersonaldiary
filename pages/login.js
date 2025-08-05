import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function Login() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check for error messages in URL
    const { error } = router.query;
    if (error) {
      toast.error(`Authentication failed: ${error}`);
    }
  }, [router.query]);

  const handleKeycloakLogin = async () => {
    setIsLoading(true);
    try {
      // Redirect to Keycloak login with proper callback URL
      const keycloakUrl = process.env.NEXT_PUBLIC_KEYCLOAK_URL || 'http://localhost:8080';
      const realm = process.env.NEXT_PUBLIC_KEYCLOAK_REALM || 'diary-realm';
      const clientId = process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'diary-client';
      const redirectUri = encodeURIComponent(`${window.location.origin}/api/auth/callback`);
      
      window.location.href = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/auth?client_id=${clientId}&response_type=code&scope=openid&redirect_uri=${redirectUri}`;
    } catch (error) {
      console.error('Keycloak login error:', error);
      toast.error('Keycloak login failed');
      setIsLoading(false);
    }
  };

  const handleKeycloakRegister = async () => {
    setIsLoading(true);
    try {
      // Redirect to Keycloak registration with proper callback URL
      const keycloakUrl = process.env.NEXT_PUBLIC_KEYCLOAK_URL || 'http://localhost:8080';
      const realm = process.env.NEXT_PUBLIC_KEYCLOAK_REALM || 'diary-realm';
      const clientId = process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'diary-client';
      const redirectUri = encodeURIComponent(`${window.location.origin}/api/auth/callback`);
      
      window.location.href = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/registrations?client_id=${clientId}&response_type=code&scope=openid&redirect_uri=${redirectUri}`;
    } catch (error) {
      console.error('Keycloak registration error:', error);
      toast.error('Keycloak registration failed');
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    const keycloakUrl = process.env.NEXT_PUBLIC_KEYCLOAK_URL || 'http://localhost:8080';
    const realm = process.env.NEXT_PUBLIC_KEYCLOAK_REALM || 'diary-realm';
    const clientId = process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'diary-client';
    const redirectUri = encodeURIComponent(window.location.origin);
    
    window.location.href = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/auth?client_id=${clientId}&response_type=code&scope=openid&redirect_uri=${redirectUri}&kc_action=UPDATE_PASSWORD`;
  };

  return (
    <>
      <Head>
        <title>Login - Personal Diary</title>
        <meta name="description" content="Login to your personal diary" />
      </Head>

      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
              <svg
                className="h-8 w-8 text-blue-600 dark:text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-gray-100">
              Welcome to Your Personal Diary
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
              Sign in to access your private thoughts and memories
            </p>
          </div>

          <div className="mt-8 space-y-6">
            <div>
              <button
                onClick={handleKeycloakLogin}
                disabled={isLoading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                {isLoading ? 'Redirecting...' : 'Login with Keycloak'}
              </button>
            </div>
            <div>
              <button
                onClick={handleKeycloakRegister}
                disabled={isLoading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-blue-600 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                {isLoading ? 'Redirecting...' : 'Register with Keycloak'}
              </button>
            </div>
            <div className="text-center space-y-2">
              <button
                onClick={handleForgotPassword}
                className="text-sm text-blue-600 hover:text-blue-500 block"
              >
                Forgot Password?
              </button>
              <Link href="/logout" className="text-sm text-red-600 hover:text-red-500 block">
                Clear Session / Logout
              </Link>
            </div>
            <div className="text-center">
              <Link href="/" className="text-sm text-blue-600 hover:text-blue-500">
                ← Back to Home
              </Link>
            </div>
          </div>

          {/* Features */}
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
              Features
            </h3>
            <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-center">
                <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Secure authentication with Keycloak
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Create, edit, and delete diary entries
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Image upload with drag-and-drop
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Search and filter entries
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Flashcard mode for reviewing entries
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
} 
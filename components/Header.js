import Link from 'next/link';
import { useAuthStore } from '../lib/store';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';

export default function Header() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/simple-logout', {
        method: 'POST',
      });
      if (response.ok) {
        logout();
        toast.success('Logged out successfully');
        router.push('/');
      } else {
        toast.error('Logout failed');
      }
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  // Don't render header on login page or landing page
  if (router.pathname === '/login' || router.pathname === '/') return null;
  
  // Show header for authenticated users or on protected pages
  if (!isAuthenticated && !['/dashboard', '/entries', '/profile'].includes(router.pathname)) return null;

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm mb-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-4">
        <div className="flex items-center space-x-6">
          <Link href="/dashboard" className="font-bold text-lg text-blue-600 dark:text-blue-400">Diary</Link>
          <Link href="/entries" className="text-gray-700 dark:text-gray-200 hover:underline">Entries</Link>
          <Link href="/profile" className="text-gray-700 dark:text-gray-200 hover:underline">Profile</Link>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Welcome, {user?.name || user?.email || user?.username || 'User'}
          </span>
          <button onClick={handleLogout} className="btn-secondary text-sm">Logout</button>
        </div>
      </div>
    </header>
  );
}
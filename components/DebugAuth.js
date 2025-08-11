import { useAuthStore } from '../lib/store';

export default function DebugAuth() {
  const { user, isAuthenticated, token } = useAuthStore();

  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-75 text-white p-4 rounded-lg text-xs max-w-xs">
      <div className="font-bold mb-2">Debug Auth State:</div>
      <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
      <div>User: {user?.name || 'None'}</div>
      <div>Email: {user?.email || 'None'}</div>
      <div>Token: {token ? 'Present' : 'None'}</div>
    </div>
  );
} 
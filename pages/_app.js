import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '../lib/store';
import AuthProvider from '../components/AuthProvider';
import Header from '../components/Header';
import DebugAuth from '../components/DebugAuth';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  const { setLoading } = useAuthStore();

  return (
    <AuthProvider>
      <Header />
      <Component {...pageProps} />
      <DebugAuth />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </AuthProvider>
  );
} 
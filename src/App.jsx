import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SmartListPage from './pages/SmartListPage';
import ContactsPage from './pages/ContactsPage';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppLayout() {
  return (
    <div style={{ display: 'flex', width: '100%', height: '100vh' }}>
      <Sidebar />
      <main style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Routes>
          <Route path="/" element={<DashboardWrapper />} />
          <Route path="/attention" element={<SmartListPage type="important" />} />
          <Route path="/ai-handling" element={<SmartListPage type="pending" />} />
          <Route path="/followups" element={<SmartListPage type="followups" />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function DashboardWrapper() {
  return (
    <>
      <Dashboard />
      <div style={{
        width: 'var(--ai-panel-width)',
        minWidth: 'var(--ai-panel-width)',
        height: '100vh',
        borderLeft: '1px solid var(--surface-border)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-tertiary)',
        fontSize: 'var(--text-sm)',
        gap: '12px',
        padding: '24px',
        textAlign: 'center',
      }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 2a8 8 0 0 1 8 8v4a8 8 0 0 1-16 0v-4a8 8 0 0 1 8-8z" />
          <path d="M9 12h6M9 16h6" />
        </svg>
        <p>Navigate to a conversation to see AI insights here.</p>
      </div>
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

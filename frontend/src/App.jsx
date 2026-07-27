import { useEffect, useState } from 'react';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import AppLayout from './layouts/AppLayout';

const STORAGE_KEY = 'vista-analytics-data';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [analytics, setAnalytics] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
  });
  useEffect(() => { analytics ? localStorage.setItem(STORAGE_KEY, JSON.stringify(analytics)) : localStorage.removeItem(STORAGE_KEY); }, [analytics]);
  return <AppLayout page={page} onNavigate={setPage} onClear={() => setAnalytics(null)}>
    {page === 'upload' ? <Upload onComplete={(data) => { setAnalytics(data); setPage('dashboard'); }} /> : <Dashboard analytics={analytics} onUpload={() => setPage('upload')} />}
  </AppLayout>;
}

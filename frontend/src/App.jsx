import { useEffect, useState } from 'react';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import AppLayout from './layouts/AppLayout';

const STORAGE_KEY = 'vista-analytics-data';
const STORAGE_VERSION = 1;

function isValidSavedData(value) {
  const analytics = value?.analytics;
  return value?.version === STORAGE_VERSION
    && analytics?.summary
    && Array.isArray(analytics.monthlyRevenue)
    && Array.isArray(analytics.revenueByCategory)
    && Array.isArray(analytics.topProducts)
    && Array.isArray(analytics.topCustomers)
    && Array.isArray(analytics.latestTransactions)
    && value.dataQuality?.reasons;
}

function loadSavedData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return isValidSavedData(saved) ? saved : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(loadSavedData);

  useEffect(() => {
    if (dashboardData) localStorage.setItem(STORAGE_KEY, JSON.stringify(dashboardData));
    else localStorage.removeItem(STORAGE_KEY);
  }, [dashboardData]);

  const handleUploadComplete = (result) => {
    setDashboardData({
      version: STORAGE_VERSION,
      analytics: result.analytics,
      dataQuality: result.dataQuality,
    });
    setPage('dashboard');
  };

  return <AppLayout page={page} onNavigate={setPage} onClear={() => setDashboardData(null)}>
    {page === 'upload'
      ? <Upload onComplete={handleUploadComplete} />
      : <Dashboard analytics={dashboardData?.analytics} dataQuality={dashboardData?.dataQuality} onUpload={() => setPage('upload')} />}
  </AppLayout>;
}

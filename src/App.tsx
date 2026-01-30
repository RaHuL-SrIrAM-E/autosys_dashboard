import { useState, useEffect, useCallback } from 'react';
import { Job, Alert } from './types';
import { api } from './services/api';
import { generateTrendData } from './services/mockData';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import JobTable from './components/JobTable';
import JobTimeline from './components/JobTimeline';
import StatusDistribution from './components/StatusDistribution';
import ActivityFeed from './components/ActivityFeed';
import AlertsPanel from './components/AlertsPanel';
import JobDetailModal from './components/JobDetailModal';
import { ToastContainer, Toast } from './components/Toast';

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [jobsData, activitiesData, alertsData] = await Promise.all([
        api.getJobs(),
        api.getActivities(),
        api.getAlerts(),
      ]);
      setJobs(jobsData);
      setActivities(activitiesData);
      setAlerts(alertsData);
      setLastRefresh(new Date());
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      addToast('error', 'Failed to fetch data. Please try again.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchData();
      }, 30000); // 30 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh, fetchData]);

  const addToast = (type: Toast['type'], message: string) => {
    const toast: Toast = {
      id: Date.now().toString(),
      type,
      message,
    };
    setToasts((prev) => [...prev, toast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleJobClick = (job: Job) => {
    setSelectedJobId(job.id);
  };

  const handleRetry = async (jobId: string) => {
    try {
      await api.retryJob(jobId);
      addToast('success', 'Job retry initiated successfully');
      fetchData();
    } catch (error) {
      addToast('error', 'Failed to retry job. Please try again.');
    }
  };

  const handleAlertClick = (alert: Alert) => {
    const job = jobs.find((j) => j.id === alert.jobId);
    if (job) {
      setSelectedJobId(job.id);
    }
  };

  const trends = {
    total: generateTrendData(),
    running: generateTrendData(),
    success: generateTrendData(),
    failed: generateTrendData(),
    error: generateTrendData(),
  };

  if (loading && jobs.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header
          onRefresh={fetchData}
        />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-pulse text-center">
            <div className="w-16 h-16 border-4 border-wf-red border-t-transparent rounded-full mx-auto mb-4 animate-spin"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        onRefresh={fetchData}
      />

      <div className="bg-white">
        <SummaryCards jobs={jobs} trends={trends} />
      </div>

      <div className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
          {/* Left Column - 70% */}
          <div className="lg:col-span-7 space-y-6">
            <JobTable jobs={jobs} onJobClick={handleJobClick} onRetry={handleRetry} />
            <JobTimeline jobs={jobs} />
          </div>

          {/* Right Column - 30% */}
          <div className="lg:col-span-3 space-y-6">
            <StatusDistribution jobs={jobs} />
            <ActivityFeed activities={activities} />
            <AlertsPanel alerts={alerts} onAlertClick={handleAlertClick} />
          </div>
        </div>
      </div>

      {selectedJobId && (
        <JobDetailModal
          jobId={selectedJobId}
          onClose={() => setSelectedJobId(null)}
          onRetry={handleRetry}
        />
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;


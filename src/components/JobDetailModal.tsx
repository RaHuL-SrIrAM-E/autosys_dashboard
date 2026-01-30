import { useState, useEffect } from 'react';
import { FiX, FiPlay, FiSquare, FiFileText, FiRefreshCw } from 'react-icons/fi';
import { format } from 'date-fns';
import { JobDetail } from '../types';
import { api } from '../services/api';
import clsx from 'clsx';

interface JobDetailModalProps {
  jobId: string | null;
  onClose: () => void;
  onRetry: (jobId: string) => void;
}

export default function JobDetailModal({ jobId, onClose, onRetry }: JobDetailModalProps) {
  const [jobDetail, setJobDetail] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'history' | 'dependencies'>('overview');
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (jobId) {
      setLoading(true);
      api.getJobDetail(jobId).then(detail => {
        setJobDetail(detail);
        setLoading(false);
      });
      api.getJobLogs(jobId).then(logs => {
        setLogs(logs);
      });
    }
  }, [jobId]);

  if (!jobId) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Running':
        return 'bg-wf-gold text-yellow-900';
      case 'Success':
        return 'bg-wf-green text-white';
      case 'Failed':
        return 'bg-wf-red text-white';
      case 'Error':
        return 'bg-red-700 text-white';
      case 'Warning':
        return 'bg-orange-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const highlightLogLine = (line: string) => {
    const lowerLine = line.toLowerCase();
    if (lowerLine.includes('error')) {
      return 'bg-red-50 text-red-900 border-l-4 border-red-500';
    }
    if (lowerLine.includes('warning')) {
      return 'bg-yellow-50 text-yellow-900 border-l-4 border-yellow-500';
    }
    return '';
  };

  if (loading || !jobDetail) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{jobDetail.name}</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className={clsx('px-3 py-1 rounded text-sm font-medium', getStatusColor(jobDetail.status))}>
                {jobDetail.status}
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
                {jobDetail.type}
              </span>
              <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded text-sm font-medium">
                {jobDetail.environment}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiX className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-6">
          <div className="flex gap-4">
            {(['overview', 'logs', 'history', 'dependencies'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={clsx(
                  'px-4 py-3 font-medium text-sm border-b-2 transition-colors capitalize',
                  activeTab === tab
                    ? 'border-wf-red text-wf-red'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Execution Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Start Time:</span>
                      <span className="font-medium">{format(jobDetail.startTime, 'MMM dd, yyyy HH:mm:ss')}</span>
                    </div>
                    {jobDetail.endTime && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">End Time:</span>
                        <span className="font-medium">{format(jobDetail.endTime, 'MMM dd, yyyy HH:mm:ss')}</span>
                      </div>
                    )}
                    {jobDetail.duration && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">{jobDetail.duration} minutes</span>
                      </div>
                    )}
                    {jobDetail.progress !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Progress:</span>
                        <span className="font-medium">{jobDetail.progress}%</span>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Metadata</h3>
                  <div className="space-y-2 text-sm">
                    {jobDetail.metadata.scheduledTime && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Scheduled Time:</span>
                        <span className="font-medium">
                          {format(jobDetail.metadata.scheduledTime, 'MMM dd, yyyy HH:mm:ss')}
                        </span>
                      </div>
                    )}
                    {jobDetail.metadata.sla && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">SLA:</span>
                        <span className="font-medium">{jobDetail.metadata.sla} minutes</span>
                      </div>
                    )}
                    {jobDetail.metadata.retryCount !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Retry Count:</span>
                        <span className="font-medium">{jobDetail.metadata.retryCount}</span>
                      </div>
                    )}
                    {jobDetail.metadata.lastSuccessTime && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Success:</span>
                        <span className="font-medium">
                          {format(jobDetail.metadata.lastSuccessTime, 'MMM dd, yyyy HH:mm:ss')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {(jobDetail.errorCount || jobDetail.warningCount) && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Issues</h3>
                  <div className="flex gap-4">
                    {jobDetail.errorCount && (
                      <div className="px-4 py-2 bg-red-50 rounded-lg">
                        <span className="text-red-800 font-medium">{jobDetail.errorCount} Errors</span>
                      </div>
                    )}
                    {jobDetail.warningCount && (
                      <div className="px-4 py-2 bg-yellow-50 rounded-lg">
                        <span className="text-yellow-800 font-medium">{jobDetail.warningCount} Warnings</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm max-h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <div className="text-gray-500">No logs available</div>
              ) : (
                logs.map((log, index) => (
                  <div
                    key={index}
                    className={clsx('py-1 px-2 rounded mb-1', highlightLogLine(log))}
                  >
                    <pre className="whitespace-pre-wrap text-gray-100">{log}</pre>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Start Time</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">End Time</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {jobDetail.history.map((execution) => (
                    <tr key={execution.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <span className={clsx('px-2 py-1 rounded text-xs font-medium', getStatusColor(execution.status))}>
                          {execution.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {format(execution.startTime, 'MMM dd, yyyy HH:mm:ss')}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {execution.endTime ? format(execution.endTime, 'MMM dd, yyyy HH:mm:ss') : 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {execution.duration ? `${execution.duration} min` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'dependencies' && (
            <div className="space-y-6">
              {jobDetail.dependencies.upstream.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Upstream Dependencies</h3>
                  <div className="flex flex-wrap gap-2">
                    {jobDetail.dependencies.upstream.map((dep, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm font-medium"
                      >
                        {dep}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {jobDetail.dependencies.downstream.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Downstream Dependencies</h3>
                  <div className="flex flex-wrap gap-2">
                    {jobDetail.dependencies.downstream.map((dep, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 bg-green-100 text-green-800 rounded-lg text-sm font-medium"
                      >
                        {dep}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {jobDetail.dependencies.upstream.length === 0 && jobDetail.dependencies.downstream.length === 0 && (
                <div className="text-center py-8 text-gray-500">No dependencies</div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6 flex items-center justify-between">
          <div className="flex gap-2">
            {jobDetail.status === 'Failed' && (
              <button
                onClick={() => {
                  onRetry(jobDetail.id);
                  onClose();
                }}
                className="px-4 py-2 bg-wf-red text-white rounded-lg hover:bg-wf-dark-red flex items-center gap-2 transition-colors"
              >
                <FiRefreshCw className="w-4 h-4" />
                Retry Job
              </button>
            )}
            {jobDetail.status === 'Running' && (
              <button
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2 transition-colors"
              >
                <FiSquare className="w-4 h-4" />
                Stop Job
              </button>
            )}
            <button
              onClick={() => {
                const blob = new Blob([logs.join('\n')], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${jobDetail.name}_logs.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors"
            >
              <FiFileText className="w-4 h-4" />
              Export Logs
            </button>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}


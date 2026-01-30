import { Alert as AlertType } from '../types';
import { format } from 'date-fns';
import { FiAlertCircle, FiClock, FiXCircle } from 'react-icons/fi';
import clsx from 'clsx';

interface AlertsPanelProps {
  alerts: AlertType[];
  onAlertClick: (alert: AlertType) => void;
}

export default function AlertsPanel({ alerts, onAlertClick }: AlertsPanelProps) {
  const getAlertIcon = (type: AlertType['type']) => {
    switch (type) {
      case 'sla':
        return <FiClock className="w-5 h-5" />;
      case 'repeated-failure':
        return <FiXCircle className="w-5 h-5" />;
      case 'critical-error':
        return <FiAlertCircle className="w-5 h-5" />;
      default:
        return <FiAlertCircle className="w-5 h-5" />;
    }
  };

  const getAlertColor = (severity: AlertType['severity']) => {
    switch (severity) {
      case 'high':
        return 'border-wf-red bg-red-50';
      case 'medium':
        return 'border-orange-500 bg-orange-50';
      case 'low':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6 border-2 border-wf-red">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <FiAlertCircle className="w-5 h-5 text-wf-red" />
        Alerts & Notifications
      </h3>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FiAlertCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            No active alerts
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              onClick={() => onAlertClick(alert)}
              className={clsx(
                'border-l-4 p-4 rounded-lg cursor-pointer hover:shadow-md transition-all',
                getAlertColor(alert.severity)
              )}
            >
              <div className="flex items-start gap-3">
                <div className="text-wf-red mt-0.5">{getAlertIcon(alert.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-sm text-gray-900">{alert.jobName}</span>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {format(alert.timestamp, 'HH:mm')}
                    </span>
                  </div>
                  <div className="text-xs text-gray-700">{alert.message}</div>
                  <div className="mt-2">
                    <span
                      className={clsx(
                        'px-2 py-1 rounded text-xs font-medium',
                        alert.severity === 'high'
                          ? 'bg-red-200 text-red-800'
                          : alert.severity === 'medium'
                          ? 'bg-orange-200 text-orange-800'
                          : 'bg-yellow-200 text-yellow-800'
                      )}
                    >
                      {alert.severity.toUpperCase()} PRIORITY
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


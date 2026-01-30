import { useEffect, useRef } from 'react';
import { ActivityEvent } from '../types';
import { format } from 'date-fns';
import { FiCheckCircle, FiXCircle, FiAlertTriangle, FiActivity, FiClock } from 'react-icons/fi';
import clsx from 'clsx';

interface ActivityFeedProps {
  activities: ActivityEvent[];
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [activities]);

  const getStatusIcon = (status: ActivityEvent['status']) => {
    switch (status) {
      case 'Success':
        return <FiCheckCircle className="w-4 h-4 text-wf-green" />;
      case 'Failed':
        return <FiXCircle className="w-4 h-4 text-wf-red" />;
      case 'Error':
        return <FiXCircle className="w-4 h-4 text-red-700" />;
      case 'Warning':
        return <FiAlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'Running':
        return <FiActivity className="w-4 h-4 text-wf-gold animate-pulse" />;
      default:
        return <FiClock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: ActivityEvent['status']) => {
    switch (status) {
      case 'Success':
        return 'border-l-wf-green';
      case 'Failed':
        return 'border-l-wf-red';
      case 'Error':
        return 'border-l-red-700';
      case 'Warning':
        return 'border-l-orange-500';
      case 'Running':
        return 'border-l-wf-gold';
      default:
        return 'border-l-gray-400';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity Feed</h3>
      
      <div ref={feedRef} className="space-y-3 max-h-96 overflow-y-auto scrollbar-hide">
        {activities.slice(0, 10).map((activity) => (
          <div
            key={activity.id}
            className={clsx(
              'border-l-4 pl-4 py-2 bg-gray-50 rounded-r-lg hover:bg-gray-100 transition-colors',
              getStatusColor(activity.status)
            )}
          >
            <div className="flex items-start gap-2">
              <div className="mt-0.5">{getStatusIcon(activity.status)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-gray-900 truncate">{activity.jobName}</span>
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {format(activity.timestamp, 'HH:mm:ss')}
                  </span>
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  {activity.previousStatus && (
                    <span className="inline-block mr-1">
                      {activity.previousStatus} →
                    </span>
                  )}
                  <span className="font-medium">{activity.status}</span>
                </div>
                <div className="text-xs text-gray-500 mt-1 truncate">{activity.message}</div>
              </div>
            </div>
          </div>
        ))}
        
        {activities.length === 0 && (
          <div className="text-center py-8 text-gray-500">No recent activity</div>
        )}
      </div>
    </div>
  );
}


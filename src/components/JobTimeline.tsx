import { useMemo } from 'react';
import { Job } from '../types';
import { format } from 'date-fns';
import clsx from 'clsx';

interface JobTimelineProps {
  jobs: Job[];
}

export default function JobTimeline({ jobs }: JobTimelineProps) {
  const now = new Date();
  const startOfDay = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const timelineJobs = useMemo(() => {
    return jobs
      .filter(job => job.startTime >= startOfDay)
      .slice(0, 20) // Limit to 20 jobs for readability
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }, [jobs, startOfDay]);

  const getStatusColor = (status: Job['status']) => {
    switch (status) {
      case 'Running':
        return 'bg-wf-gold';
      case 'Success':
        return 'bg-wf-green';
      case 'Failed':
        return 'bg-wf-red';
      case 'Error':
        return 'bg-red-700';
      case 'Warning':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPosition = (startTime: Date) => {
    const hoursSinceStart = (startTime.getTime() - startOfDay.getTime()) / (1000 * 60 * 60);
    return (hoursSinceStart / 24) * 100;
  };

  const getWidth = (job: Job) => {
    if (job.status === 'Running') {
      const runningDuration = (now.getTime() - job.startTime.getTime()) / (1000 * 60);
      return Math.min((runningDuration / (24 * 60)) * 100, 10); // Max 10% width
    }
    if (job.duration) {
      return Math.min((job.duration / (24 * 60)) * 100, 15); // Max 15% width
    }
    return 2; // Default width
  };

  const timeMarkers = Array.from({ length: 25 }, (_, i) => {
    const time = new Date(startOfDay.getTime() + i * 60 * 60 * 1000);
    return time;
  });

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Job Execution Timeline (Last 24 Hours)</h3>
      
      <div className="relative overflow-x-auto">
        {/* Time markers */}
        <div className="flex mb-2 border-b border-gray-200 pb-2" style={{ minWidth: '1200px' }}>
          {timeMarkers.map((time, index) => (
            <div
              key={index}
              className="flex-1 text-xs text-gray-500 text-center"
              style={{ minWidth: '48px' }}
            >
              {index % 6 === 0 ? format(time, 'HH:mm') : ''}
            </div>
          ))}
        </div>

        {/* Timeline bars */}
        <div className="space-y-2" style={{ minWidth: '1200px' }}>
          {timelineJobs.map((job) => {
            const left = getPosition(job.startTime);
            const width = getWidth(job);

            return (
              <div key={job.id} className="relative h-8 flex items-center group">
                <div className="absolute left-0 w-32 text-xs text-gray-600 truncate pr-2">
                  {job.name}
                </div>
                <div className="ml-32 relative h-full flex-1">
                  <div
                    className={clsx(
                      'absolute h-6 rounded transition-all hover:h-8 cursor-pointer',
                      getStatusColor(job.status),
                      'shadow-sm hover:shadow-md'
                    )}
                    style={{
                      left: `${left}%`,
                      width: `${width}%`,
                      minWidth: '20px',
                    }}
                    title={`${job.name} - ${job.status} - Started: ${format(job.startTime, 'HH:mm')} - Duration: ${job.duration || 'Running'} min`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {timelineJobs.length === 0 && (
        <div className="text-center py-8 text-gray-500">No jobs executed in the last 24 hours</div>
      )}
    </div>
  );
}


import { useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Job } from '../types';
import { format, subDays } from 'date-fns';

interface ChartsSectionProps {
  jobs: Job[];
}

export default function ChartsSection({ jobs }: ChartsSectionProps) {
  // Generate success rate trend for last 30 days
  const successRateTrend = useMemo(() => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const date = subDays(new Date(), 29 - i);
      // Mock data - in real app, calculate from historical data
      const successRate = 75 + Math.random() * 20;
      return {
        date: format(date, 'MMM dd'),
        successRate: Math.round(successRate * 10) / 10,
      };
    });
    return days;
  }, []);

  // Jobs by type breakdown
  const jobsByType = useMemo(() => {
    const autosysCount = jobs.filter(j => j.type === 'AutoSys').length;
    const idmcCount = jobs.filter(j => j.type === 'IDMC').length;
    return [
      { name: 'AutoSys', count: autosysCount, color: '#3B82F6' },
      { name: 'IDMC', count: idmcCount, color: '#8B5CF6' },
    ];
  }, [jobs]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 py-6">
      {/* Success Rate Trend */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Success Rate Trend (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={successRateTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 12 }}
              domain={[0, 100]}
              label={{ value: 'Success Rate (%)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="successRate"
              stroke="#008C15"
              strokeWidth={2}
              dot={{ fill: '#008C15', r: 4 }}
              name="Success Rate (%)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Jobs by Type */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Jobs by Type</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={jobsByType}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 12 }} />
            <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} label={{ value: 'Job Count', angle: -90, position: 'insideLeft' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Bar dataKey="count" fill="#3B82F6" name="Job Count" radius={[8, 8, 0, 0]}>
              {jobsByType.map((entry, index) => (
                <Bar key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 flex justify-center gap-6">
          {jobsByType.map((type) => (
            <div key={type.name} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: type.color }} />
              <span className="text-sm text-gray-600">{type.name}: {type.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Job } from '../types';

interface StatusDistributionProps {
  jobs: Job[];
}

export default function StatusDistribution({ jobs }: StatusDistributionProps) {
  const statusCounts = {
    Running: jobs.filter(j => j.status === 'Running').length,
    Success: jobs.filter(j => j.status === 'Success').length,
    Failed: jobs.filter(j => j.status === 'Failed').length,
    Error: jobs.filter(j => j.status === 'Error').length,
    Warning: jobs.filter(j => j.status === 'Warning').length,
  };

  const data = [
    { name: 'Success', value: statusCounts.Success, color: '#008C15' },
    { name: 'Running', value: statusCounts.Running, color: '#FFCD41' },
    { name: 'Failed', value: statusCounts.Failed, color: '#D71E28' },
    { name: 'Error', value: statusCounts.Error, color: '#B01E26' },
    { name: 'Warning', value: statusCounts.Warning, color: '#F97316' },
  ].filter(item => item.value > 0);

  const total = jobs.length;
  const successRate = total > 0 ? ((statusCounts.Success / total) * 100).toFixed(1) : '0';

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Status Distribution</h3>
      
      <div className="relative">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value: string, entry: any) => {
                const count = entry.payload.value;
                const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
                return `${value}: ${count} (${percentage}%)`;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-3xl font-bold text-gray-800">{total}</div>
          <div className="text-sm text-gray-600">Total Jobs</div>
          <div className="text-xs text-wf-green font-medium mt-1">{successRate}% Success</div>
        </div>
      </div>
    </div>
  );
}


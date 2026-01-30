import { FiActivity, FiCheckCircle, FiXCircle, FiAlertTriangle, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { Job } from '../types';

interface SummaryCardsProps {
  jobs: Job[];
  trends: {
    total: number[];
    running: number[];
    success: number[];
    failed: number[];
    error: number[];
  };
}

export default function SummaryCards({ jobs, trends }: SummaryCardsProps) {
  const totalJobs = jobs.length;
  const runningJobs = jobs.filter(j => j.status === 'Running').length;
  const successJobs = jobs.filter(j => j.status === 'Success').length;
  const failedJobs = jobs.filter(j => j.status === 'Failed').length;
  const errorJobs = jobs.filter(j => j.status === 'Error' || j.status === 'Warning').length;

  // Calculate percentage changes (mock data - in real app, compare with yesterday)
  const changes = {
    total: 2.5,
    running: -5.2,
    success: 8.1,
    failed: -12.3,
    error: 15.7,
  };

  const cards = [
    {
      title: 'Total Jobs',
      value: totalJobs,
      change: changes.total,
      trend: trends.total,
      icon: FiActivity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    },
    {
      title: 'Running Jobs',
      value: runningJobs,
      change: changes.running,
      trend: trends.running,
      icon: FiActivity,
      color: 'text-wf-gold',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
    },
    {
      title: 'Successful Jobs',
      value: successJobs,
      change: changes.success,
      trend: trends.success,
      icon: FiCheckCircle,
      color: 'text-wf-green',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
    },
    {
      title: 'Failed Jobs',
      value: failedJobs,
      change: changes.failed,
      trend: trends.failed,
      icon: FiXCircle,
      color: 'text-wf-red',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
    },
    {
      title: 'Error/Warning Jobs',
      value: errorJobs,
      change: changes.error,
      trend: trends.error,
      icon: FiAlertTriangle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
    },
  ];

  const formatTrendData = (data: number[]) => {
    return data.map((value, index) => ({ name: `Day ${index + 1}`, value }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 px-6 py-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isPositive = card.change >= 0;
        const trendData = formatTrendData(card.trend);

        return (
          <div
            key={index}
            className={`${card.bgColor} ${card.borderColor} border-2 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`${card.color} p-2 rounded-lg bg-white`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1 text-xs">
                {isPositive ? (
                  <FiTrendingUp className="text-green-600" />
                ) : (
                  <FiTrendingDown className="text-red-600" />
                )}
                <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
                  {Math.abs(card.change).toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="mb-2">
              <div className="text-3xl font-bold text-gray-800">{card.value}</div>
              <div className="text-sm text-gray-600">{card.title}</div>
            </div>

            <div className="h-12 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={card.color.replace('text-', '').replace('-600', '')}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}
    </div>
  );
}


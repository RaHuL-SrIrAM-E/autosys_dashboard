import { FiRefreshCw } from 'react-icons/fi';

interface HeaderProps {
  onRefresh: () => void;
}

export default function Header({ onRefresh }: HeaderProps) {
  return (
    <header className="bg-wf-red text-white px-6 py-4 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Wells Fargo Logo Placeholder */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <span className="text-wf-red font-bold text-xl">WF</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">ETL Job Monitoring Dashboard</h1>
              <p className="text-sm text-red-100">Real-time job execution monitoring</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Refresh Control */}
          <button
            onClick={onRefresh}
            className="p-2 hover:bg-wf-dark-red rounded-lg transition-colors"
            title="Manual Refresh"
          >
            <FiRefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}


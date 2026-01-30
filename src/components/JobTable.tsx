import { useState, useMemo } from 'react';
import { FiPlay, FiFileText, FiChevronUp, FiChevronDown, FiSearch, FiFilter } from 'react-icons/fi';
import { format } from 'date-fns';
import { Job, JobStatus, JobType, Environment } from '../types';
import clsx from 'clsx';

interface JobTableProps {
  jobs: Job[];
  onJobClick: (job: Job) => void;
  onRetry: (jobId: string) => void;
}

type SortField = 'name' | 'status' | 'startTime' | 'duration' | 'type' | 'environment';
type SortDirection = 'asc' | 'desc';

export default function JobTable({ jobs, onJobClick, onRetry }: JobTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('startTime');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<JobType | 'All'>('All');
  const [envFilter, setEnvFilter] = useState<Environment | 'All'>('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedJobs = useMemo(() => {
    let filtered = jobs.filter(job => {
      const matchesSearch = job.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const matchesType = typeFilter === 'All' || job.type === typeFilter;
      const matchesEnv = envFilter === 'All' || job.environment === envFilter;
      return matchesSearch && matchesStatus && matchesType && matchesEnv;
    });

    filtered.sort((a, b) => {
      let aVal: string | number | Date | undefined = a[sortField as keyof Job];
      let bVal: string | number | Date | undefined = b[sortField as keyof Job];

      if (sortField === 'startTime') {
        aVal = a.startTime.getTime();
        bVal = b.startTime.getTime();
      } else if (sortField === 'duration') {
        aVal = a.duration || 0;
        bVal = b.duration || 0;
      } else if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [jobs, searchTerm, statusFilter, typeFilter, envFilter, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredAndSortedJobs.length / pageSize);
  const paginatedJobs = filteredAndSortedJobs.slice((page - 1) * pageSize, page * pageSize);

  const getStatusColor = (status: JobStatus) => {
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

  const getStatusDot = (status: JobStatus) => {
    const baseClasses = 'w-3 h-3 rounded-full';
    switch (status) {
      case 'Running':
        return `${baseClasses} bg-wf-gold animate-pulse`;
      case 'Success':
        return `${baseClasses} bg-wf-green`;
      case 'Failed':
        return `${baseClasses} bg-wf-red`;
      case 'Error':
        return `${baseClasses} bg-red-700`;
      case 'Warning':
        return `${baseClasses} bg-orange-500`;
      default:
        return `${baseClasses} bg-gray-500`;
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Search and Filters */}
      <div className="mb-4 space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wf-red focus:border-transparent"
            />
          </div>
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
            <FiFilter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              setStatusFilter(e.target.value as JobStatus | 'All');
              setPage(1);
            }}
            className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-wf-red"
          >
            <option value="All">All Statuses</option>
            <option value="Running">Running</option>
            <option value="Success">Success</option>
            <option value="Failed">Failed</option>
            <option value="Error">Error</option>
            <option value="Warning">Warning</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              setTypeFilter(e.target.value as JobType | 'All');
              setPage(1);
            }}
            className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-wf-red"
          >
            <option value="All">All Types</option>
            <option value="AutoSys">AutoSys</option>
            <option value="IDMC">IDMC</option>
          </select>

          <select
            value={envFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              setEnvFilter(e.target.value as Environment | 'All');
              setPage(1);
            }}
            className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-wf-red"
          >
            <option value="All">All Environments</option>
            <option value="DEV">DEV</option>
            <option value="QA">QA</option>
            <option value="PROD">PROD</option>
          </select>

          {(statusFilter !== 'All' || typeFilter !== 'All' || envFilter !== 'All') && (
            <button
              onClick={() => {
                setStatusFilter('All');
                setTypeFilter('All');
                setEnvFilter('All');
                setPage(1);
              }}
              className="px-3 py-1 bg-gray-200 rounded-lg text-sm hover:bg-gray-300"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th
                className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-2">
                  Job Name
                  <SortIcon field="name" />
                </div>
              </th>
              <th
                className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort('type')}
              >
                <div className="flex items-center gap-2">
                  Type
                  <SortIcon field="type" />
                </div>
              </th>
              <th
                className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort('environment')}
              >
                <div className="flex items-center gap-2">
                  Environment
                  <SortIcon field="environment" />
                </div>
              </th>
              <th
                className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center gap-2">
                  Status
                  <SortIcon field="status" />
                </div>
              </th>
              <th
                className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort('startTime')}
              >
                <div className="flex items-center gap-2">
                  Start Time
                  <SortIcon field="startTime" />
                </div>
              </th>
              <th
                className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort('duration')}
              >
                <div className="flex items-center gap-2">
                  Duration
                  <SortIcon field="duration" />
                </div>
              </th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedJobs.map((job, index) => (
              <tr
                key={job.id}
                className={clsx(
                  'border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors',
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                )}
                onClick={() => onJobClick(job)}
              >
                <td className="py-3 px-4">
                  <div className={getStatusDot(job.status)} />
                </td>
                <td className="py-3 px-4 font-medium text-gray-900">{job.name}</td>
                <td className="py-3 px-4">
                  <span
                    className={clsx(
                      'px-2 py-1 rounded text-xs font-medium',
                      job.type === 'AutoSys' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                    )}
                  >
                    {job.type}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={clsx(
                      'px-2 py-1 rounded text-xs font-medium',
                      job.environment === 'PROD'
                        ? 'bg-red-100 text-red-800'
                        : job.environment === 'QA'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    )}
                  >
                    {job.environment}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={clsx('px-2 py-1 rounded text-xs font-medium', getStatusColor(job.status))}>
                    {job.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">
                  {format(job.startTime, 'MMM dd, yyyy HH:mm:ss')}
                </td>
                <td className="py-3 px-4">
                  {job.status === 'Running' ? (
                    <div className="space-y-1">
                      <div className="text-sm font-medium">{job.progress || 0}%</div>
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-wf-gold transition-all duration-300"
                          style={{ width: `${job.progress || 0}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-600">
                      {job.duration ? `${job.duration} min` : 'N/A'}
                    </span>
                  )}
                </td>
                <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-2">
                    <button
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  onJobClick(job);
                }}
                className="p-1.5 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-900"
                title="View Logs"
              >
                <FiFileText className="w-4 h-4" />
              </button>
              {job.status === 'Failed' && (
                <button
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    onRetry(job.id);
                  }}
                  className="p-1.5 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-900"
                  title="Retry Job"
                >
                  <FiPlay className="w-4 h-4" />
                </button>
              )}
            </div>
          </td>
        </tr>
      ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Show</span>
          <select
            value={pageSize}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="px-2 py-1 border border-gray-300 rounded text-sm"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm text-gray-600">
            entries (Total: {filteredAndSortedJobs.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages || 1}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}


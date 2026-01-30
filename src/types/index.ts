export type JobStatus = 'Running' | 'Success' | 'Failed' | 'Error' | 'Warning';
export type JobType = 'AutoSys' | 'IDMC';
export type Environment = 'DEV' | 'QA' | 'PROD';

export interface Job {
  id: string;
  name: string;
  type: JobType;
  environment: Environment;
  status: JobStatus;
  startTime: Date;
  endTime?: Date;
  duration?: number; // in minutes
  progress?: number; // 0-100 for running jobs
  errorCount?: number;
  warningCount?: number;
}

export interface JobDetail extends Job {
  logs: string[];
  history: JobExecution[];
  dependencies: {
    upstream: string[];
    downstream: string[];
  };
  metadata: {
    scheduledTime?: Date;
    sla?: number; // in minutes
    retryCount?: number;
    lastSuccessTime?: Date;
  };
}

export interface JobExecution {
  id: string;
  jobId: string;
  status: JobStatus;
  startTime: Date;
  endTime?: Date;
  duration?: number;
}

export interface ActivityEvent {
  id: string;
  timestamp: Date;
  jobName: string;
  status: JobStatus;
  previousStatus?: JobStatus;
  message: string;
}

export interface MetricCard {
  title: string;
  value: number;
  change: number; // percentage change vs yesterday
  trend: number[]; // last 7 days data
  icon: string;
  color: string;
}

export interface Alert {
  id: string;
  type: 'sla' | 'repeated-failure' | 'critical-error';
  jobId: string;
  jobName: string;
  message: string;
  severity: 'high' | 'medium' | 'low';
  timestamp: Date;
}


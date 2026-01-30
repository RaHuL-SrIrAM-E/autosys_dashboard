import { Job, JobDetail, ActivityEvent, Alert, JobStatus, JobType, Environment } from '../types';

const JOB_NAMES = [
  'DAILY_CUSTOMER_ETL',
  'ACCT_RECONCILIATION',
  'RISK_DATA_LOAD',
  'TRANSACTION_PROCESSING',
  'BALANCE_AGGREGATION',
  'FRAUD_DETECTION_LOAD',
  'CREDIT_SCORE_UPDATE',
  'LOAN_PORTFOLIO_SYNC',
  'DEPOSIT_RECONCILIATION',
  'INTEREST_CALCULATION',
  'STATEMENT_GENERATION',
  'PAYMENT_PROCESSING',
  'CARD_TRANSACTION_LOAD',
  'CUSTOMER_PROFILE_UPDATE',
  'ACCOUNT_HIERARCHY_BUILD',
  'REGULATORY_REPORTING',
  'AUDIT_TRAIL_GENERATION',
  'DATA_QUALITY_CHECK',
  'REFERENCE_DATA_SYNC',
  'EXTERNAL_FEED_IMPORT',
  'BATCH_PAYMENT_PROCESSING',
  'MONTHLY_CLOSING_PROCESS',
  'QUARTERLY_REPORTING',
  'ANNUAL_RECONCILIATION',
  'BACKUP_VERIFICATION',
  'DISASTER_RECOVERY_TEST',
  'PERFORMANCE_MONITORING',
  'SECURITY_SCAN',
  'COMPLIANCE_CHECK',
  'DATA_ARCHIVAL',
];

const STATUSES: JobStatus[] = ['Running', 'Success', 'Failed', 'Error', 'Warning'];
const TYPES: JobType[] = ['AutoSys', 'IDMC'];
const ENVIRONMENTS: Environment[] = ['DEV', 'QA', 'PROD'];

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function generateLogs(jobName: string, status: JobStatus): string[] {
  const logs: string[] = [];
  const lines = randomInt(50, 200);
  
  for (let i = 0; i < lines; i++) {
    const timestamp = new Date(Date.now() - (lines - i) * 60000).toISOString();
    const level = randomElement(['INFO', 'DEBUG', 'WARN', 'ERROR']);
    
    if (status === 'Failed' && i > lines * 0.8 && Math.random() > 0.5) {
      logs.push(`[${timestamp}] ERROR: Failed to process batch ${i}: Connection timeout`);
    } else if (status === 'Error' && i > lines * 0.7 && Math.random() > 0.6) {
      logs.push(`[${timestamp}] ERROR: Critical error in ${jobName}: Database connection lost`);
    } else if (status === 'Warning' && i > lines * 0.6 && Math.random() > 0.7) {
      logs.push(`[${timestamp}] WARNING: Performance degradation detected in ${jobName}`);
    } else {
      logs.push(`[${timestamp}] ${level}: Processing record ${i} of ${lines}...`);
    }
  }
  
  return logs;
}

export function generateMockJobs(count: number = 50): Job[] {
  const jobs: Job[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const status = randomElement(STATUSES);
    const startTime = randomDate(new Date(now.getTime() - 24 * 60 * 60 * 1000), now);
    const duration = status === 'Running' ? undefined : randomInt(5, 180);
    const endTime = status === 'Running' ? undefined : new Date(startTime.getTime() + (duration || 0) * 60000);
    const progress = status === 'Running' ? randomInt(10, 95) : undefined;
    
    jobs.push({
      id: `job-${i + 1}`,
      name: randomElement(JOB_NAMES) + (i > JOB_NAMES.length ? `_${Math.floor(i / JOB_NAMES.length)}` : ''),
      type: randomElement(TYPES),
      environment: randomElement(ENVIRONMENTS),
      status,
      startTime,
      endTime,
      duration,
      progress,
      errorCount: status === 'Failed' || status === 'Error' ? randomInt(1, 10) : 0,
      warningCount: status === 'Warning' ? randomInt(1, 5) : (Math.random() > 0.7 ? randomInt(1, 3) : 0),
    });
  }
  
  return jobs.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
}

export function generateMockJobDetail(job: Job): JobDetail {
  const history: JobDetail['history'] = [];
  const now = new Date();
  
  for (let i = 0; i < 20; i++) {
    const execStatus = randomElement(STATUSES);
    const execStart = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
    const execDuration = execStatus === 'Running' ? undefined : randomInt(5, 180);
    
    history.push({
      id: `exec-${job.id}-${i}`,
      jobId: job.id,
      status: execStatus,
      startTime: execStart,
      endTime: execStatus === 'Running' ? undefined : new Date(execStart.getTime() + (execDuration || 0) * 60000),
      duration: execDuration,
    });
  }
  
  const upstreamCount = randomInt(0, 5);
  const downstreamCount = randomInt(0, 5);
  
  return {
    ...job,
    logs: generateLogs(job.name, job.status),
    history,
    dependencies: {
      upstream: Array.from({ length: upstreamCount }, (_, i) => `UPSTREAM_JOB_${i + 1}`),
      downstream: Array.from({ length: downstreamCount }, (_, i) => `DOWNSTREAM_JOB_${i + 1}`),
    },
    metadata: {
      scheduledTime: new Date(job.startTime.getTime() - randomInt(0, 60) * 60000),
      sla: randomInt(60, 240),
      retryCount: job.status === 'Failed' ? randomInt(1, 3) : 0,
      lastSuccessTime: job.status === 'Success' ? job.startTime : randomDate(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), now),
    },
  };
}

export function generateMockActivities(jobs: Job[]): ActivityEvent[] {
  const activities: ActivityEvent[] = [];
  const now = new Date();
  
  for (let i = 0; i < 20; i++) {
    const job = randomElement(jobs);
    const timestamp = new Date(now.getTime() - i * randomInt(5, 30) * 60000);
    const status = randomElement(STATUSES);
    const previousStatus = randomElement(STATUSES.filter(s => s !== status));
    
    activities.push({
      id: `activity-${i}`,
      timestamp,
      jobName: job.name,
      status,
      previousStatus,
      message: `Job ${job.name} changed from ${previousStatus} to ${status}`,
    });
  }
  
  return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export function generateMockAlerts(jobs: Job[]): Alert[] {
  const alerts: Alert[] = [];
  const now = new Date();
  
  // SLA violations
  const slaJobs = jobs.filter(j => j.status === 'Running' && j.duration && j.duration > 120);
  slaJobs.slice(0, 3).forEach(job => {
    alerts.push({
      id: `alert-sla-${job.id}`,
      type: 'sla',
      jobId: job.id,
      jobName: job.name,
      message: `Job ${job.name} has been running for ${job.duration} minutes, exceeding SLA of 120 minutes`,
      severity: 'high',
      timestamp: now,
    });
  });
  
  // Repeated failures
  const failedJobs = jobs.filter(j => j.status === 'Failed');
  failedJobs.slice(0, 2).forEach(job => {
    alerts.push({
      id: `alert-fail-${job.id}`,
      type: 'repeated-failure',
      jobId: job.id,
      jobName: job.name,
      message: `Job ${job.name} has failed 3+ times today`,
      severity: 'high',
      timestamp: now,
    });
  });
  
  // Critical errors
  const errorJobs = jobs.filter(j => j.status === 'Error');
  errorJobs.slice(0, 2).forEach(job => {
    alerts.push({
      id: `alert-error-${job.id}`,
      type: 'critical-error',
      jobId: job.id,
      jobName: job.name,
      message: `Critical error detected in ${job.name}: Database connection failure`,
      severity: 'high',
      timestamp: now,
    });
  });
  
  return alerts;
}

export function generateTrendData(days: number = 7): number[] {
  return Array.from({ length: days }, () => randomInt(40, 100));
}


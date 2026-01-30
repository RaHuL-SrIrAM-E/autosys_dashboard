import { Job, JobDetail } from '../types';
import { generateMockJobs, generateMockJobDetail, generateMockActivities, generateMockAlerts } from './mockData';

// Placeholder API endpoints (commented in code):
// const API_BASE = '/api/v1';
// GET /jobs - Fetch all jobs
// GET /jobs/:id - Fetch job details
// GET /jobs/:id/logs - Fetch job logs
// POST /jobs/:id/retry - Retry failed job

let mockJobs: Job[] = generateMockJobs(55);

export const api = {
  async getJobs(): Promise<Job[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    // Simulate some status changes for running jobs
    mockJobs = mockJobs.map(job => {
      if (job.status === 'Running' && Math.random() > 0.9) {
        const newProgress = (job.progress || 0) + randomInt(1, 10);
        return {
          ...job,
          progress: newProgress >= 100 ? 100 : newProgress,
          status: newProgress >= 100 ? 'Success' : job.status,
        };
      }
      return job;
    });
    return [...mockJobs];
  },

  async getJobDetail(id: string): Promise<JobDetail> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const job = mockJobs.find(j => j.id === id);
    if (!job) throw new Error('Job not found');
    return generateMockJobDetail(job);
  },

  async getJobLogs(id: string): Promise<string[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const job = mockJobs.find(j => j.id === id);
    if (!job) throw new Error('Job not found');
    return generateMockJobDetail(job).logs;
  },

  async retryJob(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const job = mockJobs.find(j => j.id === id);
    if (job) {
      job.status = 'Running';
      job.progress = 0;
      job.startTime = new Date();
    }
    // In real implementation: POST /jobs/:id/retry
  },

  async getActivities() {
    await new Promise(resolve => setTimeout(resolve, 200));
    return generateMockActivities(mockJobs);
  },

  async getAlerts() {
    await new Promise(resolve => setTimeout(resolve, 200));
    return generateMockAlerts(mockJobs);
  },
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}


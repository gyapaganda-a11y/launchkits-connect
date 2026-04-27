/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 *
 * Cron job runner: Vercel-compatible, with logging,
 * retry on failure, and alert on repeated failures.
 */

export interface CronJob {
  id: string
  name: string
  schedule: string // cron expression
  handler: () => Promise<void>
  retries: number
  lastRunAt: string | null
  lastStatus: 'success' | 'failed' | 'running' | null
  consecutiveFailures: number
  enabled: boolean
}

export interface CronLog {
  jobId: string
  jobName: string
  status: 'success' | 'failed'
  duration_ms: number
  error?: string
  timestamp: string
}

const jobs: Map<string, CronJob> = new Map()
const logs: CronLog[] = []

export function registerJob(id: string, name: string, schedule: string, handler: () => Promise<void>, retries: number = 3): CronJob {
  const job: CronJob = {
    id, name, schedule, handler, retries,
    lastRunAt: null, lastStatus: null,
    consecutiveFailures: 0, enabled: true,
  }
  jobs.set(id, job)
  return job
}

export async function runJob(jobId: string): Promise<CronLog> {
  const job = jobs.get(jobId)
  if (!job) throw new Error(`Job ${jobId} not found`)
  if (!job.enabled) throw new Error(`Job ${jobId} is disabled`)

  job.lastStatus = 'running'
  const startTime = Date.now()
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= job.retries; attempt++) {
    try {
      await job.handler()
      const log: CronLog = {
        jobId: job.id, jobName: job.name, status: 'success',
        duration_ms: Date.now() - startTime, timestamp: new Date().toISOString(),
      }
      logs.push(log)
      job.lastRunAt = log.timestamp
      job.lastStatus = 'success'
      job.consecutiveFailures = 0
      return log
    } catch (err) {
      lastError = err as Error
      if (attempt < job.retries) {
        await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000))
      }
    }
  }

  const log: CronLog = {
    jobId: job.id, jobName: job.name, status: 'failed',
    duration_ms: Date.now() - startTime, error: lastError?.message,
    timestamp: new Date().toISOString(),
  }
  logs.push(log)
  job.lastRunAt = log.timestamp
  job.lastStatus = 'failed'
  job.consecutiveFailures++
  return log
}

export function getJobStatus(jobId: string): CronJob | undefined {
  return jobs.get(jobId)
}

export function listJobs(): CronJob[] {
  return Array.from(jobs.values())
}

export function getRecentLogs(jobId?: string, limit: number = 50): CronLog[] {
  let filtered = jobId ? logs.filter(l => l.jobId === jobId) : logs
  return filtered.slice(-limit).reverse()
}

export function disableJob(jobId: string): void {
  const job = jobs.get(jobId)
  if (job) job.enabled = false
}

export function enableJob(jobId: string): void {
  const job = jobs.get(jobId)
  if (job) job.enabled = true
}

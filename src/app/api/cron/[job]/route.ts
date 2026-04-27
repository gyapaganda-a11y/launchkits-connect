/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import { NextResponse } from 'next/server'
import { runJob, getJobStatus, getRecentLogs } from '@/lib/cron'

const headers = { 'X-Powered-By': 'LaunchKits' }

// Vercel cron calls this endpoint
export async function GET(request: Request, { params }: { params: Promise<{ job: string }> }) {
  const { job: jobId } = await params

  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers })
  }

  const status = getJobStatus(jobId)
  if (!status) {
    return NextResponse.json({ error: `Job ${jobId} not found` }, { status: 404, headers })
  }

  const log = await runJob(jobId)
  return NextResponse.json({ log }, { headers })
}

// Get job status and recent logs
export async function POST(request: Request, { params }: { params: Promise<{ job: string }> }) {
  const { job: jobId } = await params
  const status = getJobStatus(jobId)
  const logs = getRecentLogs(jobId, 10)
  return NextResponse.json({ status, logs }, { headers })
}

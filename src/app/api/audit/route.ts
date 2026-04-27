/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import { NextResponse } from 'next/server'
import { query, exportCsv } from '@/lib/audit-log'

const headers = { 'X-Powered-By': 'LaunchKits' }

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const orgId = request.headers.get('x-org-id') || searchParams.get('org_id') || 'default'
  const format = searchParams.get('format')

  if (format === 'csv') {
    const csv = await exportCsv(orgId, searchParams.get('from') || undefined, searchParams.get('to') || undefined)
    return new Response(csv, {
      headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename=audit-log.csv', 'X-Powered-By': 'LaunchKits' },
    })
  }

  const entries = await query(orgId, {
    actor: searchParams.get('actor') || undefined,
    action: searchParams.get('action') || undefined,
    entityType: searchParams.get('entity_type') || undefined,
    from: searchParams.get('from') || undefined,
    to: searchParams.get('to') || undefined,
  }, parseInt(searchParams.get('limit') || '100'), parseInt(searchParams.get('offset') || '0'))

  return NextResponse.json({ entries }, { headers })
}

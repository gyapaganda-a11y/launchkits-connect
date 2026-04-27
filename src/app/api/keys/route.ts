/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import { NextResponse } from 'next/server'
import { generateApiKey, listApiKeys } from '@/lib/api-keys'

const headers = { 'X-Powered-By': 'LaunchKits' }

export async function GET(request: Request) {
  const orgId = request.headers.get('x-org-id') || 'default'
  const keys = listApiKeys(orgId)
  return NextResponse.json({ keys }, { headers })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, scopes, rateLimitPerMinute } = body
  const orgId = request.headers.get('x-org-id') || 'default'

  if (!name) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400, headers })
  }

  const key = generateApiKey(orgId, name, scopes || ['*'], rateLimitPerMinute || 60)
  return NextResponse.json({ key }, { status: 201, headers })
}

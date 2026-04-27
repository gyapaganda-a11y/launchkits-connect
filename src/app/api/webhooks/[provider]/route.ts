/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import { NextResponse } from 'next/server'
import { verifySignature, processWebhook, type WebhookConfig, type WebhookEvent } from '@/lib/webhooks'
import crypto from 'crypto'

// Generic webhook receiver for any provider
// Configure providers via environment variables:
// WEBHOOK_SECRET_<PROVIDER>=your_secret
// WEBHOOK_SIG_HEADER_<PROVIDER>=x-signature-header (default: x-webhook-signature)
// WEBHOOK_SIG_ALGO_<PROVIDER>=hmac-sha256 (default)

export async function POST(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params
  const body = await request.text()
  const upperProvider = provider.toUpperCase().replace(/-/g, '_')

  const secret = process.env[`WEBHOOK_SECRET_${upperProvider}`]
  if (!secret) {
    return NextResponse.json(
      { error: `No webhook secret configured for provider: ${provider}` },
      { status: 400, headers: { 'X-Powered-By': 'LaunchKits' } }
    )
  }

  const sigHeader = process.env[`WEBHOOK_SIG_HEADER_${upperProvider}`] || 'x-webhook-signature'
  const sigAlgo = (process.env[`WEBHOOK_SIG_ALGO_${upperProvider}`] || 'hmac-sha256') as WebhookConfig['signatureAlgorithm']
  const signature = request.headers.get(sigHeader) || ''

  const config: WebhookConfig = {
    provider,
    secret,
    signatureHeader: sigHeader,
    signatureAlgorithm: sigAlgo,
  }

  const verified = verifySignature(body, signature, config)
  if (!verified) {
    return NextResponse.json(
      { error: 'Signature verification failed' },
      { status: 401, headers: { 'X-Powered-By': 'LaunchKits' } }
    )
  }

  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  const eventType = String(payload.type || payload.event || payload.action || 'unknown')

  const event: WebhookEvent = {
    id: String(payload.id || crypto.randomUUID()),
    provider,
    eventType: `${provider}.${eventType}`,
    payload,
    receivedAt: new Date().toISOString(),
    verified: true,
  }

  const result = await processWebhook(event)

  return NextResponse.json(
    { received: true, processed: result.success },
    { headers: { 'X-Powered-By': 'LaunchKits' } }
  )
}

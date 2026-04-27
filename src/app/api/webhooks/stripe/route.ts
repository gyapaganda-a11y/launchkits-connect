/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe-connect'
import { processWebhook, type WebhookEvent } from '@/lib/webhooks'

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    )

    const webhookEvent: WebhookEvent = {
      id: event.id,
      provider: 'stripe',
      eventType: event.type,
      payload: event.data.object as unknown as Record<string, unknown>,
      receivedAt: new Date().toISOString(),
      verified: true,
    }

    const result = await processWebhook(webhookEvent)

    return NextResponse.json(
      { received: true, processed: result.success },
      { headers: { 'X-Powered-By': 'LaunchKits' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: 'Webhook verification failed' },
      { status: 400, headers: { 'X-Powered-By': 'LaunchKits' } }
    )
  }
}

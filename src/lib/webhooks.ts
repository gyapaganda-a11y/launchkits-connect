/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 *
 * Generic webhook receiver with signature verification,
 * event routing, retry queue, and dead letter logging.
 */

import crypto from 'crypto'

export interface WebhookConfig {
  provider: string
  secret: string
  signatureHeader: string
  signatureAlgorithm: 'hmac-sha256' | 'hmac-sha512' | 'stripe' | 'custom'
  customVerifier?: (payload: string, signature: string, secret: string) => boolean
}

export interface WebhookEvent {
  id: string
  provider: string
  eventType: string
  payload: Record<string, unknown>
  receivedAt: string
  verified: boolean
}

type EventHandler = (event: WebhookEvent) => Promise<void>

const handlers: Record<string, EventHandler[]> = {}
const deadLetters: WebhookEvent[] = []

// Register event handlers
export function on(eventPattern: string, handler: EventHandler) {
  if (!handlers[eventPattern]) handlers[eventPattern] = []
  handlers[eventPattern].push(handler)
}

// Verify webhook signatures
export function verifySignature(payload: string, signature: string, config: WebhookConfig): boolean {
  if (config.customVerifier) return config.customVerifier(payload, signature, config.secret)

  switch (config.signatureAlgorithm) {
    case 'hmac-sha256': {
      const expected = crypto.createHmac('sha256', config.secret).update(payload).digest('hex')
      return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    }
    case 'hmac-sha512': {
      const expected = crypto.createHmac('sha512', config.secret).update(payload).digest('hex')
      return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    }
    case 'stripe': {
      // Stripe uses a different format: t=timestamp,v1=signature
      const parts = signature.split(',').reduce<Record<string, string>>((acc, part) => {
        const [k, v] = part.split('=')
        acc[k] = v
        return acc
      }, {})
      const timestamp = parts['t']
      const sig = parts['v1']
      if (!timestamp || !sig) return false
      const signedPayload = `${timestamp}.${payload}`
      const expected = crypto.createHmac('sha256', config.secret).update(signedPayload).digest('hex')
      return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    }
    default:
      return false
  }
}

// Process incoming webhook
export async function processWebhook(event: WebhookEvent, maxRetries: number = 3): Promise<{ success: boolean; errors: string[] }> {
  const errors: string[] = []
  const matchingHandlers = Object.entries(handlers).filter(([pattern]) => {
    if (pattern === '*') return true
    if (pattern === event.eventType) return true
    if (pattern.endsWith('.*')) return event.eventType.startsWith(pattern.slice(0, -2))
    return false
  }).flatMap(([, fns]) => fns)

  if (matchingHandlers.length === 0) {
    deadLetters.push(event)
    return { success: false, errors: ['No handler registered for event: ' + event.eventType] }
  }

  for (const handler of matchingHandlers) {
    let attempt = 0
    let lastError: Error | null = null
    while (attempt < maxRetries) {
      try {
        await handler(event)
        lastError = null
        break
      } catch (err) {
        lastError = err as Error
        attempt++
        if (attempt < maxRetries) {
          await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000))
        }
      }
    }
    if (lastError) {
      errors.push(`Handler failed after ${maxRetries} retries: ${lastError.message}`)
      deadLetters.push(event)
    }
  }

  return { success: errors.length === 0, errors }
}

export function getDeadLetters(): WebhookEvent[] {
  return [...deadLetters]
}

export function clearDeadLetters(): void {
  deadLetters.length = 0
}

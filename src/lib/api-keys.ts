/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 *
 * API key system: generate, validate, revoke, rate limit,
 * usage tracking, and key rotation.
 */

import crypto from 'crypto'

export interface ApiKey {
  id: string
  key: string
  keyPrefix: string
  name: string
  orgId: string
  scopes: string[]
  rateLimitPerMinute: number
  usageCount: number
  lastUsedAt: string | null
  expiresAt: string | null
  active: boolean
  createdAt: string
}

// In production, these would be Supabase queries
const keys: Map<string, ApiKey> = new Map()
const usageWindows: Map<string, number[]> = new Map()

export function generateApiKey(orgId: string, name: string, scopes: string[] = ['*'], rateLimitPerMinute: number = 60): ApiKey {
  const rawKey = `lk_${crypto.randomBytes(32).toString('hex')}`
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex')
  const keyPrefix = rawKey.slice(0, 10)

  const apiKey: ApiKey = {
    id: crypto.randomUUID(),
    key: keyHash,
    keyPrefix,
    name,
    orgId,
    scopes,
    rateLimitPerMinute,
    usageCount: 0,
    lastUsedAt: null,
    expiresAt: null,
    active: true,
    createdAt: new Date().toISOString(),
  }

  keys.set(keyHash, apiKey)

  // Return the raw key only once (on creation)
  return { ...apiKey, key: rawKey }
}

export function validateApiKey(rawKey: string): { valid: boolean; key?: ApiKey; error?: string } {
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex')
  const apiKey = keys.get(keyHash)

  if (!apiKey) return { valid: false, error: 'Invalid API key' }
  if (!apiKey.active) return { valid: false, error: 'API key has been revoked' }
  if (apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date()) return { valid: false, error: 'API key has expired' }

  // Rate limiting (sliding window)
  const now = Date.now()
  const windowKey = keyHash
  const timestamps = usageWindows.get(windowKey) || []
  const recentTimestamps = timestamps.filter(t => now - t < 60000)

  if (recentTimestamps.length >= apiKey.rateLimitPerMinute) {
    return { valid: false, error: 'Rate limit exceeded' }
  }

  recentTimestamps.push(now)
  usageWindows.set(windowKey, recentTimestamps)

  // Update usage
  apiKey.usageCount++
  apiKey.lastUsedAt = new Date().toISOString()

  return { valid: true, key: apiKey }
}

export function hasScope(key: ApiKey, requiredScope: string): boolean {
  if (key.scopes.includes('*')) return true
  return key.scopes.includes(requiredScope)
}

export function revokeApiKey(keyId: string): boolean {
  for (const [hash, key] of keys.entries()) {
    if (key.id === keyId) {
      key.active = false
      return true
    }
  }
  return false
}

export function rotateApiKey(keyId: string): ApiKey | null {
  for (const [hash, oldKey] of keys.entries()) {
    if (oldKey.id === keyId) {
      oldKey.active = false
      return generateApiKey(oldKey.orgId, oldKey.name, oldKey.scopes, oldKey.rateLimitPerMinute)
    }
  }
  return null
}

export function listApiKeys(orgId: string): Omit<ApiKey, 'key'>[] {
  const result: Omit<ApiKey, 'key'>[] = []
  for (const key of keys.values()) {
    if (key.orgId === orgId) {
      const { key: _, ...rest } = key
      result.push(rest)
    }
  }
  return result
}

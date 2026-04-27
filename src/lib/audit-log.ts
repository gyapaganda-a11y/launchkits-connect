/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 *
 * Audit log middleware: logs every API call with actor,
 * action, entity, and metadata. Queryable and exportable.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let _supabase: SupabaseClient | null = null
function getSupabase(): SupabaseClient {
  if (!_supabase) {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set')
    }
    _supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    )
  }
  return _supabase
}
const supabase = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    return (getSupabase() as unknown as Record<string | symbol, unknown>)[prop]
  },
})

export interface AuditEntry {
  id?: string
  org_id: string
  actor: string
  actor_type: 'user' | 'api_key' | 'system' | 'webhook'
  action: string
  entity_type?: string
  entity_id?: string
  metadata?: Record<string, unknown>
  ip_address?: string
  user_agent?: string
  created_at?: string
}

export async function log(entry: AuditEntry): Promise<void> {
  await supabase.from('audit_log').insert({
    org_id: entry.org_id,
    actor: entry.actor,
    actor_type: entry.actor_type,
    action: entry.action,
    entity_type: entry.entity_type,
    entity_id: entry.entity_id,
    metadata: entry.metadata || {},
    ip_address: entry.ip_address,
    user_agent: entry.user_agent,
  })
}

export async function query(
  orgId: string,
  filters?: {
    actor?: string
    action?: string
    entityType?: string
    entityId?: string
    from?: string
    to?: string
  },
  limit: number = 100,
  offset: number = 0
): Promise<AuditEntry[]> {
  let q = supabase.from('audit_log').select('*').eq('org_id', orgId).order('created_at', { ascending: false }).range(offset, offset + limit - 1)

  if (filters?.actor) q = q.eq('actor', filters.actor)
  if (filters?.action) q = q.eq('action', filters.action)
  if (filters?.entityType) q = q.eq('entity_type', filters.entityType)
  if (filters?.entityId) q = q.eq('entity_id', filters.entityId)
  if (filters?.from) q = q.gte('created_at', filters.from)
  if (filters?.to) q = q.lte('created_at', filters.to)

  const { data } = await q
  return (data as AuditEntry[]) || []
}

export async function exportCsv(orgId: string, from?: string, to?: string): Promise<string> {
  const entries = await query(orgId, { from, to }, 10000, 0)
  const headers = ['timestamp', 'actor', 'actor_type', 'action', 'entity_type', 'entity_id', 'ip_address']
  const rows = entries.map(e => [
    e.created_at, e.actor, e.actor_type, e.action,
    e.entity_type || '', e.entity_id || '', e.ip_address || '',
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
  return [headers.join(','), ...rows].join('\n')
}

// Middleware helper for Next.js API routes
export function withAuditLog(
  orgId: string,
  actor: string,
  action: string,
  entityType?: string,
  entityId?: string
) {
  return async (request: Request) => {
    await log({
      org_id: orgId,
      actor,
      actor_type: 'user',
      action,
      entity_type: entityType,
      entity_id: entityId,
      ip_address: request.headers.get('x-forwarded-for') || undefined,
      user_agent: request.headers.get('user-agent') || undefined,
    })
  }
}

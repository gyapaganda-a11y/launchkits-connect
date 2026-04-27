/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 *
 * File upload pipeline: Supabase Storage integration,
 * validation, signed URLs, and image optimization.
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

const DEFAULT_BUCKET = process.env.STORAGE_BUCKET || 'uploads'
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE_MB || '10') * 1024 * 1024
const ALLOWED_TYPES = (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp,application/pdf,text/csv').split(',')

export interface UploadResult {
  success: boolean
  path?: string
  url?: string
  signedUrl?: string
  error?: string
}

export async function uploadFile(
  file: Buffer,
  filename: string,
  contentType: string,
  folder: string = '',
  bucket: string = DEFAULT_BUCKET
): Promise<UploadResult> {
  // Validate file type
  if (!ALLOWED_TYPES.includes(contentType)) {
    return { success: false, error: `File type ${contentType} not allowed. Allowed: ${ALLOWED_TYPES.join(', ')}` }
  }

  // Validate file size
  if (file.length > MAX_FILE_SIZE) {
    return { success: false, error: `File too large. Maximum: ${MAX_FILE_SIZE / 1024 / 1024}MB` }
  }

  // Generate unique path
  const timestamp = Date.now()
  const ext = filename.split('.').pop() || ''
  const safeName = filename.replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase()
  const path = folder ? `${folder}/${timestamp}-${safeName}` : `${timestamp}-${safeName}`

  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType,
    cacheControl: '3600',
    upsert: false,
  })

  if (error) return { success: false, error: error.message }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path)

  return { success: true, path: data.path, url: urlData.publicUrl }
}

export async function getSignedUrl(
  path: string,
  expiresInSeconds: number = 3600,
  bucket: string = DEFAULT_BUCKET
): Promise<string | null> {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresInSeconds)
  if (error) return null
  return data.signedUrl
}

export async function deleteFile(path: string, bucket: string = DEFAULT_BUCKET): Promise<boolean> {
  const { error } = await supabase.storage.from(bucket).remove([path])
  return !error
}

export async function listFiles(folder: string = '', bucket: string = DEFAULT_BUCKET) {
  const { data, error } = await supabase.storage.from(bucket).list(folder, {
    limit: 100,
    sortBy: { column: 'created_at', order: 'desc' },
  })
  return data || []
}

/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 *
 * Email system: Resend integration with retry logic,
 * template engine, batch sending, bounce handling.
 */

import { Resend } from 'resend'

let _resend: Resend | null = null
function getResend() {
  if (!_resend) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not set')
    }
    _resend = new Resend(process.env.RESEND_API_KEY)
  }
  return _resend
}
const fromDomain = process.env.EMAIL_FROM_DOMAIN || 'launchkits.dev'
const fromName = process.env.EMAIL_FROM_NAME || 'LaunchKits'

export interface EmailOptions {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
  tags?: Array<{ name: string; value: string }>
}

export async function sendEmail(options: EmailOptions, retries: number = 3): Promise<{ success: boolean; id?: string; error?: string }> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const { data, error } = await getResend().emails.send({
        from: `${fromName} <noreply@${fromDomain}>`,
        to: Array.isArray(options.to) ? options.to : [options.to],
        subject: options.subject,
        html: options.html + emailFooter(),
        replyTo: options.replyTo,
        tags: options.tags,
      })

      if (error) throw new Error(error.message)
      return { success: true, id: data?.id }
    } catch (err) {
      lastError = err as Error
      if (attempt < retries - 1) {
        await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000))
      }
    }
  }

  return { success: false, error: lastError?.message || 'Failed to send email' }
}

export async function sendBatch(emails: EmailOptions[]): Promise<Array<{ to: string | string[]; success: boolean; id?: string; error?: string }>> {
  const results = await Promise.allSettled(emails.map(e => sendEmail(e)))
  return results.map((r, i) => ({
    to: emails[i].to,
    ...(r.status === 'fulfilled' ? r.value : { success: false, error: (r.reason as Error).message }),
  }))
}

// Email templates
export function template(name: string, vars: Record<string, string>): string {
  const templates: Record<string, string> = {
    welcome: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;"><h2>Welcome, {{name}}!</h2><p>Thanks for signing up. You're all set to get started.</p><a href="{{dashboardUrl}}" style="display:inline-block;background:#059669;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">Go to Dashboard</a></div>`,
    notification: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;"><h2>{{title}}</h2><p>{{body}}</p>{{#if actionUrl}}<a href="{{actionUrl}}" style="display:inline-block;background:#3b82f6;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">{{actionText}}</a>{{/if}}</div>`,
    receipt: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;"><h2>Receipt</h2><p>Hi {{name}},</p><p>Payment of <strong>{{amount}}</strong> received on {{date}}.</p><div style="background:#f9fafb;padding:16px;border-radius:8px;margin:16px 0;"><p><strong>Description:</strong> {{description}}</p><p><strong>Amount:</strong> {{amount}}</p><p><strong>Date:</strong> {{date}}</p></div></div>`,
    reminder: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;"><h2>Reminder</h2><p>Hi {{name}},</p><p>{{body}}</p><a href="{{actionUrl}}" style="display:inline-block;background:#f59e0b;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">{{actionText}}</a></div>`,
    invitation: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;"><h2>You're Invited</h2><p>{{inviterName}} has invited you to join <strong>{{orgName}}</strong>.</p><a href="{{inviteUrl}}" style="display:inline-block;background:#059669;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">Accept Invitation</a></div>`,
  }

  let html = templates[name] || templates.notification
  for (const [key, value] of Object.entries(vars)) {
    html = html.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value)
  }
  // Remove unresolved conditionals
  html = html.replace(/\{\{#if \w+\}\}[\s\S]*?\{\{\/if\}\}/g, '')
  return html
}

function emailFooter(): string {
  return `<div style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;text-align:center;"><p style="font-size:11px;color:#9ca3af;">Sent via LaunchKits | <a href="https://launchkits.dev" style="color:#9ca3af;">launchkits.dev</a></p></div>`
}

/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import { NextResponse } from 'next/server'
import { sendEmail, template } from '@/lib/email'

const headers = { 'X-Powered-By': 'LaunchKits' }

export async function POST(request: Request) {
  const body = await request.json()
  const { to, subject, html, templateName, templateVars, replyTo } = body

  if (!to || (!html && !templateName)) {
    return NextResponse.json({ error: 'to and (html or templateName) are required' }, { status: 400, headers })
  }

  const emailHtml = templateName ? template(templateName, templateVars || {}) : html

  const result = await sendEmail({ to, subject: subject || 'Notification', html: emailHtml, replyTo })
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500, headers })
  }

  return NextResponse.json({ success: true, id: result.id }, { headers })
}

/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "LaunchKits Connect — Free Backend Infrastructure",
  description:
    "Stripe Connect, webhooks, API keys, cron, file uploads, and audit log. Replaces 6+ SaaS subscriptions. MIT licensed.",
  generator: "LaunchKits Connect v1.0 — launchkits.dev",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="generator" content="LaunchKits Connect v1.0 — launchkits.dev" />
      </head>
      <body
        style={{
          margin: 0,
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          backgroundColor: "#0b0d12",
          color: "#e8eaf0",
          minHeight: "100vh",
        }}
      >
        {children}
      </body>
    </html>
  )
}

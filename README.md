# LaunchKits Connect

[![Built with LaunchKits](https://img.shields.io/badge/Built%20with-LaunchKits-10b981)](https://launchkits.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Live Preview](https://img.shields.io/badge/Live%20Preview-launchkits.dev-5b5bd6)](https://launchkits.dev/cores/connect)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fgyapaganda-a11y%2Flaunchkits-connect)

**Free backend infrastructure for any project.** Stripe Connect, webhooks, API keys, email, cron, file uploads, audit logs. Replaces 6+ SaaS subscriptions and 2 weeks of setup.

## What's Included

| System | What It Does | Replaces |
|--------|-------------|----------|
| **Stripe Connect** | Merchant onboarding, payment processing, split payouts, refunds | Custom Stripe integration |
| **Webhook Engine** | Generic receiver, signature verification, event routing, retry queue, dead letters | Svix ($60/mo) |
| **API Key System** | Generate, validate, revoke, rate limit, usage tracking, key rotation | Unkey ($25/mo) |
| **Email** | Resend integration, template engine, batch sending, retry logic | Postmark ($10/mo) |
| **Cron Runner** | Vercel-compatible, logging, retry on failure, alerts | Cronitor ($20/mo) |
| **File Uploads** | Supabase Storage, validation, signed URLs | S3 setup (hours) |
| **Audit Log** | Every API call logged, queryable, CSV export | Custom build (days) |

## Quick Start

```bash
git clone https://github.com/gyapaganda-a11y/launchkits-connect.git my-backend
cd my-backend
npm install
cp .env.example .env.local
# Add your Stripe, Supabase, and Resend keys
npm run dev
```

## API Endpoints

```
POST /api/webhooks/stripe          Stripe webhook receiver
POST /api/webhooks/[provider]      Generic webhook receiver (any provider)
GET  /api/keys                     List API keys
POST /api/keys                     Generate new API key
POST /api/email/send               Send email (direct or template)
GET  /api/cron/[job]               Run cron job (Vercel-compatible)
GET  /api/audit                    Query audit log
GET  /api/audit?format=csv         Export audit log as CSV
```

## Webhook Configuration

Configure any provider via environment variables:

```env
# Stripe (built-in)
STRIPE_WEBHOOK_SECRET=whsec_...

# Any other provider
WEBHOOK_SECRET_GITHUB=your_github_webhook_secret
WEBHOOK_SIG_HEADER_GITHUB=x-hub-signature-256
WEBHOOK_SIG_ALGO_GITHUB=hmac-sha256

WEBHOOK_SECRET_LEMON_SQUEEZY=your_ls_secret
WEBHOOK_SIG_HEADER_LEMON_SQUEEZY=x-signature
```

## Adding Modules

Connect uses the same module architecture as [LaunchKits](https://launchkits.dev). Drop in operational modules (CRM, Invoicing, Booking) with one command:

```bash
npm run add-module
```

Your existing API infrastructure (webhooks, keys, email, cron) integrates automatically with any LaunchKits module.

## Environment Variables

```env
# Stripe (required for payments)
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase (required for database + storage)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Email (required for sending)
RESEND_API_KEY=re_...
EMAIL_FROM_DOMAIN=yourdomain.com
EMAIL_FROM_NAME=Your App

# Cron (optional)
CRON_SECRET=your-cron-secret

# Storage (optional)
STORAGE_BUCKET=uploads
MAX_FILE_SIZE_MB=10
```

## License

MIT. Use it for anything. Build your next project on it.

---

**[LaunchKits](https://launchkits.dev)** -- Composable business operations. Own your stack.

/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

const SYSTEMS = [
  { name: "Stripe Connect", endpoint: "POST /api/webhooks/stripe", desc: "Merchant onboarding, payment processing, split payouts, refunds" },
  { name: "Webhook Engine", endpoint: "POST /api/webhooks/[provider]", desc: "Generic receiver, signature verification, retries, dead letters" },
  { name: "API Keys", endpoint: "POST /api/keys", desc: "Generate, validate, revoke, rate limit, usage tracking" },
  { name: "Email", endpoint: "POST /api/email/send", desc: "Resend integration, template engine, batch sending, retries" },
  { name: "Cron Runner", endpoint: "GET /api/cron/[job]", desc: "Vercel-compatible, logging, retry, alerts" },
  { name: "Audit Log", endpoint: "GET /api/audit", desc: "Every API call logged, queryable, CSV export" },
]

export default function ConnectHome() {
  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE === "1"

  return (
    <main style={{ maxWidth: 920, margin: "0 auto", padding: "48px 24px 96px" }}>
      {isDemo && (
        <div
          style={{
            background: "linear-gradient(90deg, #5b5bd6, #7c3aed, #10b981)",
            color: "white",
            fontSize: 13,
            fontWeight: 500,
            padding: "8px 16px",
            borderRadius: 999,
            textAlign: "center",
            marginBottom: 32,
          }}
        >
          <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: 999, background: "#a7f3d0", marginRight: 8 }} />
          Live Demo · API endpoints respond, request bodies not persisted
        </div>
      )}

      <header style={{ marginBottom: 48 }}>
        <div
          style={{
            display: "inline-block",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#818cf8",
            background: "rgba(99,102,241,0.12)",
            padding: "6px 12px",
            borderRadius: 999,
            marginBottom: 20,
          }}
        >
          Free Forever · MIT Licensed
        </div>
        <h1 style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.05, margin: "0 0 16px", letterSpacing: "-0.02em" }}>
          LaunchKits Connect
        </h1>
        <p style={{ fontSize: 20, color: "#a8aec0", margin: "0 0 12px", lineHeight: 1.5 }}>
          Free backend infrastructure. Stripe Connect, webhooks, API keys, cron, file uploads, audit log.
        </p>
        <p style={{ fontSize: 15, color: "#737a8c", margin: 0, lineHeight: 1.65 }}>
          API-only Next.js project. No UI. Mount the routes, set env vars, ship. Replaces 6+ SaaS subscriptions and ~2 weeks of integration work.
        </p>
      </header>

      <section style={{ marginBottom: 48 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "#818cf8", margin: "0 0 16px" }}>
          What's Inside
        </h2>
        <div style={{ display: "grid", gap: 12 }}>
          {SYSTEMS.map((s) => (
            <div
              key={s.name}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12,
                padding: "18px 20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 16, fontWeight: 600, color: "#e8eaf0" }}>{s.name}</span>
                <code style={{ fontSize: 12, fontFamily: "ui-monospace, 'SF Mono', monospace", color: "#a7f3d0", background: "rgba(16,185,129,0.08)", padding: "3px 8px", borderRadius: 6 }}>
                  {s.endpoint}
                </code>
              </div>
              <p style={{ fontSize: 13.5, color: "#a8aec0", margin: 0, lineHeight: 1.55 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 48 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "#818cf8", margin: "0 0 16px" }}>
          Get Started
        </h2>
        <pre
          style={{
            background: "#050608",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 12,
            padding: "18px 20px",
            margin: 0,
            fontFamily: "ui-monospace, 'SF Mono', monospace",
            fontSize: 13,
            color: "#a7f3d0",
            overflow: "auto",
          }}
        >
{`git clone https://github.com/gyapaganda-a11y/launchkits-connect.git
cd launchkits-connect
npm install
cp .env.example .env.local   # add Stripe, Supabase, Resend keys
npm run dev`}
        </pre>
      </section>

      <footer
        style={{
          paddingTop: 32,
          borderTop: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          color: "#737a8c",
          fontSize: 13,
        }}
      >
        <span>
          Built with <a href="https://launchkits.dev" style={{ color: "#818cf8", textDecoration: "none" }}>LaunchKits</a> · MIT
        </span>
        <span style={{ display: "flex", gap: 16 }}>
          <a href="https://launchkits.dev/cores/connect" style={{ color: "#a8aec0", textDecoration: "none" }}>Hub page →</a>
          <a href="https://github.com/gyapaganda-a11y/launchkits-connect" style={{ color: "#a8aec0", textDecoration: "none" }}>GitHub →</a>
        </span>
      </footer>
    </main>
  )
}

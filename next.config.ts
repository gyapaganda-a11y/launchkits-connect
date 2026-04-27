/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 */

import type { NextConfig } from "next";

if (process.env.NODE_ENV === 'development') {
  console.log(`
  \x1b[32m╔══════════════════════════════════════════╗
  ║  \x1b[1mLaunchKits Connect\x1b[22m v1.0                 ║
  ║  \x1b[4mhttps://launchkits.dev\x1b[24m                  ║
  ║                                          ║
  ║  Stripe: \x1b[33m${process.env.STRIPE_SECRET_KEY ? 'configured' : 'not set'}\x1b[32m                       ║
  ║  Email:  \x1b[33m${process.env.RESEND_API_KEY ? 'configured' : 'not set'}\x1b[32m                       ║
  ║  Add modules: \x1b[33mlaunchkits.dev/tools\x1b[32m      ║
  ╚══════════════════════════════════════════╝\x1b[0m
  `)
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://launchkits.dev https://*.launchkits.dev https://*.vercel.app",
          },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Powered-By', value: 'LaunchKits' },
        ],
      },
    ]
  },
};

export default nextConfig;

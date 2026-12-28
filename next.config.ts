import type { NextConfig } from 'next';

const prod = process.env.NODE_ENV === 'production';
// All user text is escaped by React; links/colours are validated server-side.
const CSP = [
  "default-src 'self'",
  "img-src 'self' https: data: blob:",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline' https://connect.facebook.net${prod ? '' : " 'unsafe-eval'"}`,
  "font-src 'self'",
  "connect-src 'self' https://www.facebook.com https://connect.facebook.net properties:",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const config: NextConfig = {
  output: 'standalone',
  // Built into .next-build, then swapped into .next-live by scripts/release.mjs (no downtime while building)
  distDir: '.next-build',
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  images: { unoptimized: true },
  // Short / common policy addresses lead to the real pages
  async redirects() {
    const r = (from: string, to: string) => ({ source: from, destination: to, permanent: true });
    return [
      r('/privacy', '/privacy-policy'), r('/privacy_policy', '/privacy-policy'), r('/privacypolicy', '/privacy-policy'),
      r('/terms', '/terms-and-conditions'), r('/terms-of-service', '/terms-and-conditions'), r('/tos', '/terms-and-conditions'),
      r('/refund', '/refund-policy'), r('/refunds', '/refund-policy'), r('/cancellation-policy', '/refund-policy'), r('/return-policy', '/refund-policy'),
      r('/contact', '/contact-us'), r('/about', '/about-us'),
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: CSP },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(prod ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
      { source: '/admin', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
    ];
  },
};

export default config;

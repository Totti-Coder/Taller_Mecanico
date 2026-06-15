import type { NextConfig } from "next"

const isDev = process.env.NODE_ENV === "development"

/**
 * HTTP Security Headers — ISO 27001 A.13.1 (Network security)
 *
 * Applied to every response via the headers() hook.
 * Each header is documented with its threat mitigation.
 */
const securityHeaders = [
  // Prevent MIME-type sniffing → mitigates drive-by-download attacks
  { key: "X-Content-Type-Options", value: "nosniff" },

  // Block page from being embedded in iframes → mitigates clickjacking
  { key: "X-Frame-Options", value: "DENY" },

  // Legacy XSS filter (defence-in-depth for old browsers)
  { key: "X-XSS-Protection", value: "1; mode=block" },

  // Control referrer info sent to external sites
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },

  // Disable access to sensitive browser APIs not needed by the app
  {
    key: "Permissions-Policy",
    value: [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
      "magnetometer=()",
      "accelerometer=()",
      "gyroscope=()",
    ].join(", "),
  },

  // Force HTTPS for 2 years + include subdomains (production only)
  // Note: Browser ignores HSTS over HTTP — only active on HTTPS
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },

  // DNS prefetch control
  { key: "X-DNS-Prefetch-Control", value: "on" },

  /**
   * Content Security Policy — primary XSS defence.
   *
   * 'unsafe-inline' is required for Next.js hydration scripts and
   * Tailwind inline styles. In a future iteration, replace with nonces.
   * 'unsafe-eval' only in development (Turbopack hot reload).
   *
   * ISO 27001 A.14.2.1 — Secure development policy
   */
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      isDev
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-src https://maps.google.com https://www.google.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "media-src 'none'",
      !isDev && "upgrade-insecure-requests",
    ]
      .filter(Boolean)
      .join("; "),
  },
]

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Apply security headers to every route
        source: "/(.*)",
        headers: securityHeaders,
      },
    ]
  },

  // Prevent source maps from leaking code in production
  productionBrowserSourceMaps: false,

  // Remove the X-Powered-By header (information disclosure)
  poweredByHeader: false,

  // Strict mode for React — catches unsafe patterns
  reactStrictMode: true,

  // Allow local-network devices (phones, tablets) to access the dev server.
  // Only active in development — ignored in production builds.
  // Add your machine’s LAN IP here if it changes (check `ipconfig`).
  ...(process.env.NODE_ENV === "development" && {
    allowedDevOrigins: [
      "192.168.1.137",   // dev machine LAN IP
      "192.168.1.133",   // second device (phone/tablet)
      "localhost",
      "127.0.0.1",
      "fraying-tint-botanical.ngrok-free.dev",
    ],
  }),
}

export default nextConfig

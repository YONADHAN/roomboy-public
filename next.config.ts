import type { NextConfig } from "next";
import { resolvePublicEnv } from "./src/lib/public-env";

// Fail `next build` / `next start` immediately when NEXT_PUBLIC_BASE_URL or
// NEXT_PUBLIC_API_URL is missing or unsafe for production (never fall back to localhost).
resolvePublicEnv({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

/**
 * Static security headers for every response. The Content-Security-Policy itself
 * needs a fresh nonce per request and is therefore set in src/proxy.ts.
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

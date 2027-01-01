import type { NextConfig } from "next";
import { MAIN_SERVICE_PAGES } from "./lib/service-paths";
import { OLD_SITE_HOST, SITE_ADDRESS } from "./lib/site-address";

const isDevelopment = process.env.NODE_ENV === "development";
const supabaseUrl = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ienwbrrzsutbispaiymi.supabase.co",
);
const supabaseProtocol = supabaseUrl.protocol === "http:" ? "http" : "https";
const supabaseOrigin = `${supabaseProtocol}://${supabaseUrl.host}`;
const supabaseRealtimeOrigin = `${supabaseProtocol === "http" ? "ws" : "wss"}://${supabaseUrl.host}`;
const scriptSources = ["'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : [])].join(" ");

const contentSecurityPolicy = [
  "default-src 'self'",
  "frame-src 'self' https://www.google.com",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  `img-src 'self' data: blob: ${supabaseOrigin} https://images.unsplash.com https://www.googletagmanager.com https://*.google-analytics.com`,
  `media-src 'self' ${supabaseOrigin}`,
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  `script-src ${scriptSources} https://www.googletagmanager.com`,
  `connect-src 'self' ${supabaseOrigin} ${supabaseRealtimeOrigin} https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_DEPLOYMENT_ENV: process.env.VERCEL_ENV || "",
  },
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  poweredByHeader: false,
  // The styles travel inside the page. As files of their own, one that came late on a weak
  // connection showed customers a page without its design.
  experimental: { inlineCss: true },
  images: {
    remotePatterns: [
      {
        protocol: supabaseProtocol,
        hostname: supabaseUrl.hostname,
        ...(supabaseUrl.port ? { port: supabaseUrl.port } : {}),
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      // Old links, bookmarks and Google results carry on to the same page on our own domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: OLD_SITE_HOST.replaceAll(".", "\\.") }],
        destination: `${SITE_ADDRESS}/:path*`,
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.yaqoobent\\.com" }],
        destination: `${SITE_ADDRESS}/:path*`,
        permanent: true,
      },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/opengraph-image", destination: "/opengraph-image.jpg", permanent: true },
      {
        source: "/services/printing-photos/photocopy-scanning",
        destination: "/photocopying",
        permanent: true,
      },
      // One page for each service, so that two of ours never compete in Google.
      ...Object.entries(MAIN_SERVICE_PAGES).map(([slug, destination]) => ({
        source: `/services/printing-photos/${slug}`,
        destination,
        permanent: true,
      })),
      {
        source: "/services/typing-online/cv-preparation",
        destination: "/services/typing-online/urdu-english-typing",
        permanent: true,
      },
      {
        source: "/services/biometric/:path*",
        destination: "/nadra-esahulat",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      // Search engines should only ever list the shop's own address, never a test copy.
      {
        source: "/:path*",
        missing: [{ type: "host", value: new URL(SITE_ADDRESS).host.replaceAll(".", "\\.") }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          // Browsers never try this address, or one under it, without https. "preload" lets Chrome ship
          // that rule with the browser (hstspreload.org). Keep this line: leaving the list takes months.
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;

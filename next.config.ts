import type { NextConfig } from "next";
import { PUBLIC_SLUGS } from "./lib/public-slug";

const nextConfig: NextConfig = {
  // Without this, Next resolves @keystatic/core/ui's "./ui" export using
  // Node's plain "node" > "default" condition instead of its "react-server"
  // condition, which serves a server-only stub that always renders null —
  // the admin UI at /keystatic ends up completely blank.
  transpilePackages: ["@keystatic/core", "@keystatic/next"],
  // Keystatic's reader always reads content/ straight off disk, regardless
  // of storage.kind. Static pages get the full repo for free at build time,
  // but dynamic routes (app/(site)/experiences/[slug], .../insiders-guide/
  // [slug]) run as real serverless functions on Vercel — their bundle only
  // includes files Next can statically trace, and a runtime-computed file
  // path like `content/experiences/${slug}/index.mdoc` isn't traceable.
  // Without this, those functions ship with no content/ files at all, so
  // every entry 404s in production despite working locally.
  // The property search (lib/dev-property-load.ts) reads its listing JSON the
  // same way, by a runtime path, so those files are included too.
  outputFileTracingIncludes: {
    "/*": ["./content/**", "./lib/dev-property-*.json"],
  },
  // Next 16 only serves quality values declared here; hero photos use 90 for
  // crisp full-bleed rendering, everything else stays on the default 75.
  // deviceSizes adds the in-between widths common screens actually need
  // (1280/1440/1680 and the 2560/2880 of Retina laptops), so a full-width
  // photo is sent at the width it is shown instead of jumping to the next
  // default step (2048 → 3840) and being shrunk in the browser.
  images: {
    qualities: [75, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1440, 1680, 1920, 2048, 2560, 2880, 3840],
  },
  // The property section moved from its local prototype path to /property.
  // Experiences with a public slug (lib/public-slug.ts) send their old address
  // to the new one for good. Redirects only match the incoming request, never a
  // rewritten path, so the rewrite below cannot loop back into them.
  async redirects() {
    return [
      { source: "/dev/property", destination: "/property", permanent: true },
      { source: "/dev/property/:path*", destination: "/property/:path*", permanent: true },
      { source: "/knowledge/timeline-of-christ", destination: "/knowledge/timeline-of-now", permanent: true },
      { source: "/knowledge/timeline-of-christ/:path*", destination: "/knowledge/timeline-of-now/:path*", permanent: true },
      ...Object.entries(PUBLIC_SLUGS).map(([slug, pub]) => ({
        source: `/experiences/${slug}`,
        destination: `/experiences/${pub}`,
        permanent: true,
      })),
    ];
  },
  // The public address serves the existing /experiences/[slug] page under its
  // data key, so bookings, saved days, feeds and Stripe keep the same slug.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: Object.entries(PUBLIC_SLUGS).map(([slug, pub]) => ({
        source: `/experiences/${pub}`,
        destination: `/experiences/${slug}`,
      })),
      fallback: [],
    };
  },
  async headers() {
    const dev = process.env.NODE_ENV === "development";
    // CSP scoped to what the site actually loads: Google Fonts, GA/GTM, Meta
    // Pixel, and GitHub (Keystatic admin). Stripe is a full redirect to
    // checkout.stripe.com, so no Stripe origins are needed here. Inline scripts
    // (the consent-mode bootstrap, GA config) require 'unsafe-inline'; 'unsafe-
    // eval' + ws: are added in dev only, for React Fast Refresh.
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
      "form-action 'self' https://github.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' https://fonts.gstatic.com data:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://connect.facebook.net`,
      // GA4 analytics hits go to google-analytics.com; Google Signals / Google
      // Ads linking + remarketing also ping doubleclick.net, www.google.com and
      // googleadservices — those MUST be allowed or the ad-attribution hits are
      // blocked (and your Ads clicks won't reconcile with GA4).
      `connect-src 'self'${dev ? " ws:" : ""} https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.g.doubleclick.net https://*.doubleclick.net https://www.google.com https://www.googleadservices.com https://pagead2.googlesyndication.com https://connect.facebook.net https://*.facebook.com https://api.github.com https://github.com https://raw.githubusercontent.com`,
      "frame-src 'self' https://www.googletagmanager.com https://*.doubleclick.net https://*.facebook.com https://www.google.com https://maps.google.com", // Google Maps embeds on /property listing pages
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      "upgrade-insecure-requests",
    ].join("; ");

    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;

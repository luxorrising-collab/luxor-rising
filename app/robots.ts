import type { MetadataRoute } from "next";

const BASE = "https://www.luxorrising.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // The share images (/api/og), catalogue cards (/api/feed-card) and the
      // Timeline of Now postcards (/api/knowledge/card) stay
      // crawlable, so Google and social previews can fetch them.
      allow: ["/", "/api/og/", "/api/feed-card/", "/api/feed-card-home/", "/api/knowledge/card/"],
      // Admin, API and the post-payment page shouldn't be indexed.
      disallow: ["/keystatic", "/api/", "/booking-confirmed"],
    },
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}

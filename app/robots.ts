import type { MetadataRoute } from "next";

const BASE = "https://www.luxorrising.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: "*",
      // The share images (/api/og), catalogue cards (/api/feed-card) and the
      // Timeline of Now postcards (/api/knowledge/card) stay
      // crawlable, so Google and social previews can fetch them.
      allow: ["/", "/api/og/", "/api/feed-card/", "/api/feed-card-home/", "/api/knowledge/card/"],
      // Admin, API and the post-payment page shouldn't be indexed.
      disallow: ["/keystatic", "/api/", "/booking-confirmed"],
    }, {
      // AI training crawlers may not copy the Knowledge research (it is licensed, see
      // /knowledge/timeline-of-now/for-ai#licence). Search and answer crawlers
      // (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot,
      // Claude-SearchBot, Claude-User) are not listed, so they read it as usual.
      userAgent: ["GPTBot", "Google-Extended", "CCBot", "ClaudeBot", "anthropic-ai", "Applebot-Extended", "Bytespider", "meta-externalagent", "cohere-training-data-crawler"],
      allow: "/",
      disallow: ["/knowledge/", "/keystatic", "/api/", "/booking-confirmed"],
    }],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}

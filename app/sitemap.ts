import { articleTags } from "@/lib/article-tags";
import type { MetadataRoute } from "next";
import { reader } from "@/lib/keystatic-reader";
import { loadAll } from "@/lib/dev-property-load";
import { PROPERTY_BASE, listingHref } from "@/lib/dev-property";
import { experiencePath } from "@/lib/public-slug";
import { SAGES } from "@/lib/knowledge/atlas";
import { PRACTICE_INFO, SITES } from "@/lib/knowledge/now";
import { DATA_UPDATED } from "@/lib/knowledge/dataset";

// Keep in sync with metadataBase in app/(site)/layout.tsx. Update when the real
// domain is connected.
const BASE = "https://www.luxorrising.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [experiences, articles, destinations] = await Promise.all([
    reader.collections.experiences.all(),
    reader.collections.articles.all(),
    reader.collections.destinations.all(),
  ]);

  const now = new Date();
  const staticRoutes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/experiences", priority: 0.9 },
    { path: "/concierge-day", priority: 0.9 },
    { path: "/medinet-habu", priority: 0.8 },
    { path: "/reviews", priority: 0.7 },
    { path: "/insiders-guide", priority: 0.7 },
    { path: "/private-guide", priority: 0.6 },
    { path: "/private-tours", priority: 0.6 },
    { path: "/private-villas", priority: 0.6 },
    { path: "/about", priority: 0.5 },
    { path: "/legal", priority: 0.3 },
    { path: "/legal/terms", priority: 0.3 },
    { path: "/legal/privacy", priority: 0.3 },
    { path: "/legal/cancellation", priority: 0.3 },
    { path: "/legal/cookies", priority: 0.3 },
  ];

  const urls: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: BASE + r.path,
    lastModified: now,
    changeFrequency: "monthly",
    priority: r.priority,
  }));

  // Knowledge & research and the Timeline of Now: dated by the research data, not by the request
  const kDate = new Date(DATA_UPDATED);
  const T = "/knowledge/timeline-of-now";
  const knowledge: { path: string; priority: number }[] = [
    { path: "/knowledge", priority: 0.7 },
    { path: T, priority: 0.7 },
    ...["lives", "traditions", "temples", "practices", "ideas", "texts", "consensus", "vote", "for-ai"].map((p) => ({ path: `${T}/${p}`, priority: 0.6 })),
    ...SAGES.map((x) => ({ path: `${T}/${x.id}`, priority: 0.5 })),
    ...SITES.map((x) => ({ path: `${T}/temples/${x.id}`, priority: 0.5 })),
    ...Object.entries(PRACTICE_INFO).filter(([, p]) => p.deep).map(([id]) => ({ path: `${T}/practice/${id}`, priority: 0.4 })),
  ];
  for (const r of new Map(knowledge.map((x) => [x.path, x])).values()) {
    urls.push({ url: BASE + r.path, lastModified: kDate, changeFrequency: "monthly", priority: r.priority });
  }

  for (const e of experiences) {
    if (!e.entry.isActive || e.slug === "medinet-habu") continue;
    urls.push({
      url: `${BASE}${experiencePath(e.slug)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }
  for (const a of articles) {
    if (a.entry.draft) continue; // drafts stay out of the sitemap
    urls.push({
      url: `${BASE}/insiders-guide/${a.slug}`,
      lastModified: a.entry.updatedAt
        ? new Date(a.entry.updatedAt)
        : a.entry.publishedAt
          ? new Date(a.entry.publishedAt)
          : now,
      changeFrequency: "yearly",
      priority: 0.6,
    });
  }
  const tagSlugs = new Set<string>();
  for (const a of articles) {
    if (a.entry.draft) continue;
    for (const t of articleTags(a.entry.tags)) tagSlugs.add(t.slug);
  }
  for (const t of tagSlugs) {
    urls.push({
      url: `${BASE}/insiders-guide/tag/${t}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    });
  }
  for (const d of destinations) {
    urls.push({
      url: `${BASE}/${d.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  // The property search: the index, every place page and every listing
  // (homes an agency asked us to remove are already left out by the loader).
  const property = await loadAll();
  const updated = property.updatedAt ? new Date(property.updatedAt) : now;
  urls.push({ url: BASE + PROPERTY_BASE, lastModified: updated, changeFrequency: "daily", priority: 0.8 });
  for (const a of Object.values(property.areas)) {
    urls.push({ url: `${BASE}${PROPERTY_BASE}/area/${a.slug}`, lastModified: updated, changeFrequency: "weekly", priority: 0.7 });
  }
  for (const l of property.listings) {
    urls.push({ url: BASE + listingHref(l), lastModified: updated, changeFrequency: "weekly", priority: 0.5 });
  }

  return urls;
}

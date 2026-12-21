// Public URLs for experiences whose page address differs from their data key.
//
// The slug stays the internal key everywhere (bookings, saved-day links, the
// Meta catalogue IDs, Stripe metadata, the CMS folder). Only the address a
// visitor sees changes: next.config.ts rewrites the public path to the existing
// /experiences/[slug] route and permanently redirects the old path to it, and
// every link, canonical, sitemap entry and feed URL is built through here.
// Isomorphic and dependency-free (next.config.ts imports it too).

/** Data key → public slug, for the experiences that have one. */
export const PUBLIC_SLUGS: Record<string, string> = {
  "valley-of-the-kings": "valley-of-the-kings-and-rest-there",
  "deir-el-shelwit": "hidden-temple-of-the-divine-feminine",
};

/** The slug shown in the address bar for an experience. */
export const publicSlug = (slug: string): string => PUBLIC_SLUGS[slug] ?? slug;

/** The canonical /experiences/... path of an experience (no special cases). */
export const experiencePath = (slug: string): string => `/experiences/${publicSlug(slug)}`;

/** Where a link to an experience should go. Medinet Habu has its own
 *  top-level page; the rest live under /experiences. */
export const experienceHref = (slug: string): string =>
  slug === "medinet-habu" ? "/medinet-habu" : experiencePath(slug);

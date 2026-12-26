import type { Metadata } from "next";

// One place for the Knowledge section's search and share metadata, so every page
// keeps the same rules: a title that fits a results line once " | Luxor Rising"
// is added, a description of about 150 characters, a canonical URL, and a share
// image (the postcard of the entity, or a photograph of ours for list pages).

/** shortest whole-word cut at or under max; adds an ellipsis only if it had to cut */
function cut(s: string, max: number) {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const w = t.slice(0, max - 1).replace(/[\s,;:·–-]+\S*$/, "");
  return `${w.replace(/[\s,;:·–-]+$/, "")}…`;
}

/** a title that, with the " | Luxor Rising" suffix, stays near 60 characters */
export const fitTitle = (s: string, max = 52) => {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  // prefer the part before a colon if it reads on its own
  const head = t.split(/: | — /)[0];
  return head.length >= 18 && head.length <= max ? head : cut(t, max);
};

/** a description of 120–160 characters: whole sentences when they fit, else a clean cut */
export const fitDesc = (s: string, max = 158) => {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const sentences = t.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = "";
  for (const x of sentences) { if ((out + x).trim().length > max) break; out += x; }
  out = out.trim();
  return out.length >= 110 ? out : cut(t, max);
};

/** our own photograph for list pages: the star ceiling of Esna temple */
export const KNOWLEDGE_OG = { url: "/images/cards/esna-temple-ceiling.jpg", width: 1080, height: 1440, alt: "The painted star ceiling of the temple of Esna, Egypt" };

export function knowledgeMeta(o: {
  title: string; description: string; path: string;
  /** the full share title (defaults to the fitted title) */
  ogTitle?: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  type?: "website" | "article" | "profile";
  noindex?: boolean;
}): Metadata {
  const title = fitTitle(o.title), description = fitDesc(o.description), img = o.image ?? KNOWLEDGE_OG;
  const ogTitle = o.ogTitle ?? title;
  return {
    title, description,
    alternates: { canonical: o.path },
    ...(o.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: o.type ?? "website", siteName: "Luxor Rising", locale: "en_GB", title: ogTitle, description, url: o.path, images: [img] },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [img.url] },
  };
}

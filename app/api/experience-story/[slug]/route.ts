import Markdoc, { Tag, type Node, type Config } from "@markdoc/markdoc";
import { reader } from "@/lib/keystatic-reader";
import { experienceHref } from "@/lib/public-slug";

// The full story of one experience, for the "Read more" fold under a place on
// a Signature day page (components/ExperienceReadMore). Fetched only when a
// guest opens the fold, so the day page stays light and search engines see
// each story once, on its own page (the canonical home of that text).
// Returns trusted HTML rendered from our own CMS content.

export const revalidate = 3600;

// Inside the fold the story sits under the day page's own headings: its h2s
// become h3s, so the page keeps one outline. Banners and itinerary blocks
// belong to their own page and are left out here.
const FOLD_MARKDOC: Config = {
  nodes: {
    heading: {
      children: ["inline"],
      attributes: { level: { type: Number, required: true } },
      transform(node: Node, config: Config) {
        const level = Math.min(Number(node.attributes.level ?? 2) + 1, 4);
        return new Tag(`h${level}`, {}, node.transformChildren(config));
      },
    },
  },
  tags: {
    moment: { render: "", transform: () => null },
    stop: { render: "", transform: () => null },
  },
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return Response.json({ error: "Not found" }, { status: 404 });
  const entry = await reader.collections.experiences.read(slug, { resolveLinkedFiles: true });
  if (!entry || !entry.isActive) return Response.json({ error: "Not found" }, { status: 404 });

  const tree = Markdoc.transform(entry.content.node, FOLD_MARKDOC);
  const html = Markdoc.renderers.html(tree);
  return Response.json(
    { name: entry.name, href: experienceHref(slug), html },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}

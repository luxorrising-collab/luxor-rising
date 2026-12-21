import { NextResponse } from "next/server";
import { buildPropertyCsv, getPropertyFeed, MIN_SCORE } from "@/lib/dev-property-feed";
import { homesInFeeds } from "@/lib/feeds";

// The Meta "Home listings" catalogue feed for /property (CSV): READY homes only,
// Value Score 80+ plus every ready home in Luxor and Aswan; ?format=json gives counts.
// Regenerated at most hourly; /api/feeds/refresh forces it sooner.
export const revalidate = 3600;

export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("format") === "json") {
    const items = await getPropertyFeed();
    const count = (k: (x: (typeof items)[0]) => string) => items.reduce<Record<string, number>>((m, x) => ((m[k(x)] = (m[k(x)] ?? 0) + 1), m), {});
    return NextResponse.json({
      rule: `Ready homes only (no off-plan or under construction): Value Score ${MIN_SCORE}+, plus every ready home in Luxor and Aswan`,
      total: items.length,
      paused: !(await homesInFeeds()),
      byPlace: count((x) => x.place),
      byBand: count((x) => x.band),
      bySet: count((x) => x.set),
      sample: items.slice(0, 3),
    });
  }
  return new Response(await buildPropertyCsv(!(await homesInFeeds())), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'inline; filename="luxor-rising-homes-meta.csv"' },
  });
}

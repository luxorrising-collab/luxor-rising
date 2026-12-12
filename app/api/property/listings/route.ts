import { NextResponse } from "next/server";
import { rankAll } from "@/lib/dev-property";
import { loadAll } from "@/lib/dev-property-load";
import { pickIds, slim } from "@/lib/dev-property-explore";

// Every listing for the /property explorer, fetched only when a visitor filters,
// sorts, opens the map, compares or asks to see all homes (the page itself ships
// the Top 100). Rebuilt at most hourly, like the page.
export const revalidate = 3600;

export async function GET() {
  const { listings, media, nearby } = await loadAll();
  const ids = new Set(listings.map((l) => l.id));
  const ranks = Object.fromEntries(rankAll(listings, media, nearby).map((r) => [r.l.id, r.rank]));
  return NextResponse.json(
    { listings: listings.map(slim), media: pickIds(media, ids), nearby: pickIds(nearby, ids), ranks },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
  );
}

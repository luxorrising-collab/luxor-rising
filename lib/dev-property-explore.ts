import { COAST, gradeOf, statsOf, yieldSpread, type Listing, type Media, type Nearby } from "./dev-property";
import { areaNumbers, CHART_SERIES, type AreaNumbers } from "./dev-property-area-insight";

// What the /property explorer needs on first paint, worked out on the server so
// the page ships the Top 100 (plus the Selection) instead of every listing.
// The rest arrives from /api/property/listings only when a visitor filters,
// sorts, opens the map, compares or asks to see all homes.

export type AreaStat = (typeof COAST)[number] & { n: number; med: number | null; lo: number | null; hi: number | null };
export type ExploreAgg = {
  total: number;
  sources: number;
  gradeCount: Record<string, number>;
  counts: Record<string, number>;
  medFlat: number | null;
  avgM2: number | null;
  under50: number;
  spread: ReturnType<typeof yieldSpread>;
  rentYields: Record<string, number>;
  areaStats: AreaStat[];
  areaNums: Record<string, AreaNumbers>;
};

const isFlat = (l: Listing) => !!l.eurM2 && l.type !== "villa" && l.type !== "townhouse";

// Fields the explorer never reads on the client.
export const slim = (l: Listing): Listing => ({ ...l, scoreParts: [] });

export function exploreAggregates(listings: Listing[], media: Record<string, Media>, nearby: Record<string, Nearby>, ranks: Record<string, number>): ExploreAgg {
  const gradeCount: Record<string, number> = {};
  for (const l of listings) {
    const g = gradeOf(statsOf(l, nearby[l.id], !!media[l.id]?.photos?.length));
    gradeCount[g.letter] = (gradeCount[g.letter] ?? 0) + 1;
  }
  const counts: Record<string, number> = {};
  for (const l of listings) counts[l.area] = (counts[l.area] ?? 0) + 1;

  const flatM2 = listings.filter(isFlat).map((l) => l.eurM2!).sort((a, b) => a - b);
  // Average asking €/m² over every home with a size, trimmed 5 % at each end so
  // a few mislabelled listings cannot pull it.
  const all = listings.filter((l) => l.eurM2).map((l) => l.eurM2!).sort((a, b) => a - b);
  const cut = Math.floor(all.length * 0.05);
  const mid = all.slice(cut, all.length - cut);

  const ys = listings.map((l) => l.shortLet?.netYield[1]).filter((v): v is number => v != null).sort((a, b) => a - b);
  const allYield = ys.length ? Math.max(0, ys[Math.floor(ys.length / 2)]) : 0.03;
  const rentYields: Record<string, number> = {};
  for (const c of CHART_SERIES) {
    const y = c.area ? areaNumbers(listings, c.area, ranks).medYield : null;
    rentYields[c.id] = y != null && y > 0 ? y : allYield;
  }

  const areaStats = COAST.map((c) => {
    const v = listings.filter((l) => l.area === c.name && isFlat(l)).map((l) => l.eurM2!).sort((a, b) => a - b);
    return { ...c, n: counts[c.name] ?? 0, med: v.length ? v[Math.floor(v.length / 2)] : null, lo: v[0] ?? null, hi: v[v.length - 1] ?? null };
  }).filter((a) => a.n > 0);
  const areaNums = Object.fromEntries(areaStats.map((a) => [a.name, areaNumbers(listings, a.name, ranks)]));

  return {
    total: listings.length,
    sources: new Set(listings.flatMap((l) => l.sources.map((x) => x.name))).size,
    gradeCount,
    counts,
    medFlat: flatM2.length ? flatM2[Math.floor(flatM2.length / 2)] : null,
    avgM2: mid.length ? mid.reduce((a, b) => a + b, 0) / mid.length : null,
    under50: listings.filter((l) => l.priceEur && l.priceEur < 50000).length,
    spread: yieldSpread(listings),
    rentYields,
    areaStats,
    areaNums,
  };
}

// Only the entries whose key is one of the given ids.
export const pickIds = <T,>(o: Record<string, T>, ids: Set<string>) => Object.fromEntries(Object.entries(o).filter(([k]) => ids.has(k)));

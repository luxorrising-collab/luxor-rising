// The impact of a sacred site, by our own method, over its WHOLE history, not only today:
// how long it was held sacred, how far its pilgrims came at its height, how far they come
// today, how many come a year now (est.), how many lives on the timeline it holds, and the
// light it passed on (its tradition's meetings with others, the lives it shaped). A measure
// of reach and memory, never of holiness.
// Data: site-impact.generated.json (today) + site-history.generated.json (its height), both
// research with sources; influence.ts for the connections.
import IMPACT from "./site-impact.generated.json";
import HIST from "./site-history.generated.json";
import { SITES, type Site, type Src } from "./now";
import { influenceOf, downstream, key } from "./influence";
import { SAGES } from "./atlas";

const LIFE_IDS = new Set(SAGES.map((x) => x.id));

export type Pilgrimage = "world" | "national" | "regional" | "local" | "historical";
export type SiteImpact = {
  sacredSince?: number; sacredLabel?: string; living?: boolean; pilgrimage?: Pilgrimage;
  visitors?: { n: number | null; year?: number; label: string; src?: Src };
  scope?: string; lives?: { id: string; how: string; src?: Src; note?: string }[]; src?: Src[];
};
export type SiteHistory = {
  activeFrom?: number; activeUntil?: number | null; heightReach?: Exclude<Pilgrimage, "historical">; heightLabel?: string; heightPeriod?: string;
  historicalVisitors?: { label: string; src?: Src } | null; src?: Src[]; confidence?: "high" | "medium" | "low"; note?: string;
};
const I = IMPACT as unknown as Record<string, SiteImpact>;
const HI = HIST as unknown as Record<string, SiteHistory>;
export const siteImpact = (id: string): SiteImpact | undefined => I[id];
export const siteHistory = (id: string): SiteHistory | undefined => HI[id];

const NOW = 2026;
const TODAY: Record<Pilgrimage, number> = { world: 1, national: 0.72, regional: 0.48, local: 0.28, historical: 0.12 };
const HEIGHT: Record<Pilgrimage, number> = { world: 1, national: 0.78, regional: 0.52, local: 0.3, historical: 0.3 };
export const PILGRIMAGE_LABEL: Record<Pilgrimage, string> = { world: "Pilgrims from the whole world", national: "Pilgrims from across the country", regional: "Pilgrims from the region", local: "A local sacred place", historical: "A place of memory today" };
export const HEIGHT_LABEL: Record<string, string> = { world: "From many lands", national: "From the whole land", regional: "From the region", local: "Local" };

/** The weights, out of 100. Shown on the temples page, so the method is open. */
export const WEIGHTS = { history: 35, height: 15, today: 10, visitors: 12, lives: 13, light: 15 } as const;

export type Ranked = {
  s: Site; im?: SiteImpact; h?: SiteHistory; score: number; years: number; lives: string[];
  /** history: years held sacred × how far pilgrims came at its height (pilgrim-centuries). visitors is null when no figure exists. */
  parts: { history: number; height: number; today: number; visitors: number | null; lives: number; light: number };
};

// the light a site passed on: what it lit directly, plus the traditions its own tradition met and shaped
const lightRaw = (s: Site) => {
  const own = influenceOf(key("site", s.id)).raw;
  const lanes = [...downstream(key("lane", s.lane), 2).keys()].filter((k) => k.startsWith("lane:")).length;
  return own + 2.5 * lanes;
};
const MAX_LIGHT = Math.max(1, ...SITES.map(lightRaw));

export function scoreOf(s: Site): Ranked {
  const im = I[s.id], h = HI[s.id];
  const from = h?.activeFrom ?? im?.sacredSince ?? s.built;
  const until = h?.activeUntil ?? NOW;
  const years = Math.max(1, until - from);
  const pil = im?.pilgrimage ?? (s.active ? "regional" : "historical");
  const height = HEIGHT[h?.heightReach ?? pil];
  const today = TODAY[pil];
  const n = im?.visitors?.n ?? 0;
  const visitors = n > 0 ? Math.min(1, Math.log10(n) / Math.log10(30_000_000)) : null; // 30 million a year = full; unknown is left out, not zero
  const history = Math.min(1, Math.sqrt((years * height) / 5000));                  // 5,000 pilgrim-years at full reach = full
  // only lives on the timeline count (a site may name a life that is not added yet)
  const lives = [...new Set([...s.lives, ...(im?.lives ?? []).map((x) => x.id)])].filter((x) => LIFE_IDS.has(x));
  const lv = Math.min(1, lives.length / 6);
  const light = Math.log10(1 + lightRaw(s)) / Math.log10(1 + MAX_LIGHT);
  const W = WEIGHTS;
  const sum = W.history * history + W.height * height + W.today * today + W.visitors * (visitors ?? 0) + W.lives * lv + W.light * light;
  const score = Math.round(visitors == null ? (sum * 100) / (100 - W.visitors) : sum);
  return { s, im, h, score, parts: { history, height, today, visitors, lives: lv, light }, years, lives };
}

export const RANKED: Ranked[] = SITES.map(scoreOf).sort((a, b) => b.score - a.score || a.s.built - b.s.built);
export const rankOf = (id: string) => RANKED.findIndex((r) => r.s.id === id) + 1;
export const yearsLabel = (y: number) => (y >= 1000 ? `${(Math.round(y / 100) * 100).toLocaleString("en-GB")} years` : `${y} years`);

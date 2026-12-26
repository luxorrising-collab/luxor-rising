// The Timeline of Now: everything on one timeline. Lives (atlas.ts) plus the
// research layers: full profiles with estimated impact, traditions and their
// schools, temples and sacred sites, practices ordered by the problem a person
// comes with, coordinates for the map and Wikidata ids for search engines.
// The *.generated.json files are written by .assets/knowledge/merge-now.mjs
// from fact-checked research; nothing here is hand-typed numbers.

import { LANES, PLACES, PRACTICES } from "./sages";
import { SAGES, type Sage } from "./atlas";
import type { IdeaKey } from "./ideas";
import PROF from "./profiles.generated.json";
import TRAD from "./traditions.generated.json";
import SITE from "./sites.generated.json";
import PRAC from "./practices.generated.json";
import GEO from "./geo.generated.json";
import XREF from "./crossref.generated.json";
import QUOTES from "./quotes.generated.json";
import PMORE from "./practices-more.generated.json";

export const TIMELINE = "/knowledge/timeline-of-now";
export const profileHref = (id: string) => `${TIMELINE}/${id}`;
export const practiceHref = (id: string) => `${TIMELINE}/practice/${id}`;

export type Src = { t: string; u: string };
export type Tier = 1 | 2 | 3 | 4 | 5;
export type Impact = { tier: Tier; reach: string; n: number | null; basis: string; src: Src[] };
export type Profile = {
  bio: string[];
  works: { n: string; y?: string; note?: string }[];
  saying: { t: string; src: string } | null;
  impact?: Impact;
  src: Src[];
};

export const TIERS: { k: Tier; n: string; line: string }[] = [
  { k: 5, n: "World-shaping", line: "Founder or central figure of a faith with more than 100 million people today." },
  { k: 4, n: "Tradition-shaping", line: "Founder or defining figure of a faith, school or order with about 1 to 100 million people today, or whose texts are core scripture." },
  { k: 3, n: "Widely read and followed", line: "Teaching or texts read internationally across centuries; venerated well beyond their own lineage." },
  { k: 2, n: "Lineage and region", line: "Influence mainly within one lineage, order, region or country." },
  { k: 1, n: "Quiet light", line: "Known to few: small circles, remembered by those they touched." },
];

export const PROFILES = PROF as unknown as Record<string, Profile>;
export const impactOf = (id: string) => PROFILES[id]?.impact;

export type Adherents = { n: number; label: string; src: Src } | null;
export type LaneInfo = { start: number; startLabel: string; end: number | null; origin: string; adherents: Adherents; line: string };
export type School = {
  id: string; n: string; lane: string; start: number; end: number | null; startLabel: string; origin: string;
  founders: string[]; lives: string[]; ideas: IdeaKey[]; practices: string[]; line: string; adherents: Adherents; wiki?: string; src: Src[];
};
const T = TRAD as unknown as { lanes: Record<string, LaneInfo>; schools: School[] };
export const LANE_INFO = T.lanes;
const lifeIds = new Set(SAGES.map((s) => s.id));
export const SCHOOLS: School[] = T.schools
  .filter((x) => LANES.some((l) => l.k === x.lane))
  .map((x) => ({ ...x, founders: x.founders.filter((i) => lifeIds.has(i)), lives: x.lives.filter((i) => lifeIds.has(i)), practices: x.practices.filter((p) => PRACTICES[p] || false) }))
  .sort((a, b) => a.start - b.start);

export type Site = {
  id: string; place: string | null; n: string; lane: string; kind: string; built: number; builtLabel: string; country: string;
  lat: number; lng: number; line: string; lives: string[]; active: boolean; unesco?: boolean; wiki?: string; src: Src[];
};
export const SITES: Site[] = (SITE as unknown as { sites: Site[] }).sites
  .filter((x) => LANES.some((l) => l.k === x.lane) && Number.isFinite(x.built))
  .map((x) => ({ ...x, lives: x.lives.filter((i) => lifeIds.has(i)) }))
  .sort((a, b) => a.built - b.built);

export type Problem = { k: string; n: string; q: string; line: string; approaches: { lane: string; practice: string; how: string }[] };
export type PracticeInfo = {
  n: string; l: string; start?: number; startLabel?: string; how?: string; aim?: string; problems: string[];
  teachers: string[]; living: string[]; wiki?: string; src: Src[]; s?: string;
  /** The deep research: the tradition in brief, what the practice is, steps, how it works, time, pitfalls. */
  deep?: { tradition: string; what: string; steps: string[]; mechanism: string; time: string; pitfalls: string[]; src: Src[] };
};
const P2 = PRAC as unknown as { problems: Problem[]; practices: Record<string, Omit<PracticeInfo, "s">> };
/** Every practice: the ones already linked to lives, enriched, plus the new ones from research. */
export const PRACTICE_INFO: Record<string, PracticeInfo> = (() => {
  const out: Record<string, PracticeInfo> = {};
  for (const [k, p] of Object.entries(PRACTICES)) out[k] = { n: p.n, l: p.l, s: p.s, problems: [], teachers: SAGES.filter((x) => x.t?.includes(k)).map((x) => x.id), living: [], src: [] };
  for (const [k, p] of Object.entries(P2.practices)) {
    if (!LANES.some((l) => l.k === p.l)) continue;
    const base = out[k];
    out[k] = { ...base, ...p, teachers: [...new Set([...(base?.teachers ?? []), ...(p.teachers ?? []).filter((i) => lifeIds.has(i))])], living: p.living ?? [], problems: p.problems ?? [], src: p.src ?? [] };
  }
  return out;
})();
export const PROBLEMS: Problem[] = P2.problems.map((pr) => ({ ...pr, approaches: pr.approaches.filter((a) => PRACTICE_INFO[a.practice]) }));

const G = GEO as unknown as { places: Record<string, [number, number]>; qids: Record<string, string> };
export const PLACE_GEO = G.places;
export const QID = G.qids;

/** Map points: every place that holds a life's memory, and every sacred site. */
export type MapPoint = { id: string; n: string; lat: number; lng: number; lives: string[]; site?: Site; place?: string; lane?: string; country: string; exp?: string; near?: { exp: string; label: string } };
export const MAP_POINTS: MapPoint[] = (() => {
  const pts = new Map<string, MapPoint>();
  for (const [k, pl] of Object.entries(PLACES)) {
    const g = PLACE_GEO[k]; if (!g) continue;
    const lives = SAGES.filter((s) => s.at?.includes(k)).map((s) => s.id);
    if (!lives.length) continue;
    pts.set(k, { id: k, n: pl.n, lat: g[0], lng: g[1], lives, place: k, country: pl.country, exp: pl.exp, near: pl.near, lane: SAGES.find((s) => s.id === lives[0])?.l });
  }
  for (const s of SITES) {
    const key = s.place && pts.has(s.place) ? s.place : s.id;
    const cur = pts.get(key);
    if (cur) { cur.site = s; cur.lives = [...new Set([...cur.lives, ...s.lives])]; continue; }
    pts.set(key, { id: key, n: s.n, lat: s.lat, lng: s.lng, lives: s.lives, site: s, lane: s.lane, country: s.country, exp: s.place ? PLACES[s.place]?.exp : undefined });
  }
  return [...pts.values()];
})();

/** Lives grouped by impact tier (5 first); lives without research yet are left out. */
export const BY_IMPACT = TIERS.map((t) => ({ tier: t, lives: SAGES.filter((s) => impactOf(s.id)?.tier === t.k) }));

export const LIVING: Sage[] = SAGES.filter((s) => s.k === 3);

/** A short estimated-reach line for a card. */
export const reachOf = (id: string) => impactOf(id)?.reach ?? "";

/* ---- honoured in more than one tradition, and who recognised whom ---- */
export type Also = { lane: string; as: string; role: string; src?: Src };
export type Recog = { by: string; of: string; how: string; year?: number | null; src?: Src };
const X = XREF as unknown as { also: Record<string, Also[]>; recognised: Recog[] };
export const ALSO: Record<string, Also[]> = Object.fromEntries(
  Object.entries(X.also).filter(([id]) => lifeIds.has(id)).map(([id, a]) => [id, a.filter((x) => LANES.some((l) => l.k === x.lane) && x.lane !== SAGES.find((s) => s.id === id)?.l)]),
);
export const RECOGNISED: Recog[] = X.recognised.filter((r) => lifeIds.has(r.by) && lifeIds.has(r.of) && r.by !== r.of);
export const alsoOf = (id: string) => ALSO[id] ?? [];
export const recognisedBy = (id: string) => RECOGNISED.filter((r) => r.of === id);
export const recognises = (id: string) => RECOGNISED.filter((r) => r.by === id);


/* ---- connections: everything one life is tied to on the timeline ---- */
export type Connections = {
  recognisedBy: Recog[]; recognises: Recog[]; also: Also[];
  sites: Site[]; schools: School[]; practices: string[];
  /** other lives remembered at the same places or temples */
  samePlace: { id: string; place: string }[];
  /** lives who saw creation and life the same way (two or more shared first ideas) */
  kindred: { id: string; ideas: IdeaKey[] }[];
  /** lives of the same tradition who overlapped in time */
  sameTime: string[];
};
const CONN = new Map<string, Connections>();
export function connectionsOf(id: string): Connections {
  const hit = CONN.get(id); if (hit) return hit;
  const out = buildConnections(id); CONN.set(id, out); return out;
}
function buildConnections(id: string): Connections {
  const me = SAGES.find((x) => x.id === id);
  const empty: Connections = { recognisedBy: [], recognises: [], also: [], sites: [], schools: [], practices: [], samePlace: [], kindred: [], sameTime: [] };
  if (!me) return empty;
  const places = new Set([...(me.at ?? []), ...SITES.filter((x) => x.lives.includes(id)).map((x) => x.place).filter(Boolean) as string[]]);
  const samePlace: Connections["samePlace"] = [];
  for (const o of SAGES) {
    if (o.id === id) continue;
    const pl = (o.at ?? []).find((p) => places.has(p));
    if (pl) samePlace.push({ id: o.id, place: pl });
  }
  const kindred = SAGES.filter((o) => o.id !== id)
    .map((o) => ({ id: o.id, ideas: o.ideas.filter((i) => me.ideas.includes(i)), far: o.l !== me.l }))
    .filter((x) => x.ideas.length >= 2)
    .sort((a, b) => b.ideas.length - a.ideas.length || Number(b.far) - Number(a.far))
    .slice(0, 8).map(({ id: i, ideas }) => ({ id: i, ideas }));
  const sameTime = SAGES.filter((o) => o.id !== id && o.l === me.l && o.b < me.d && o.d > me.b).map((o) => o.id).slice(0, 8);
  const practices = [...new Set([...(me.t ?? []), ...Object.entries(PRACTICE_INFO).filter(([, p]) => p.teachers.includes(id)).map(([k]) => k)])].filter((k) => PRACTICE_INFO[k]);
  return {
    recognisedBy: recognisedBy(id), recognises: recognises(id), also: alsoOf(id),
    sites: SITES.filter((x) => x.lives.includes(id) || (x.place && places.has(x.place))),
    schools: SCHOOLS.filter((x) => x.founders.includes(id) || x.lives.includes(id)),
    practices, samePlace: samePlace.slice(0, 12), kindred, sameTime,
  };
}
/** How many threads a life has: every distinct life, place, school and practice it is tied to. */
export function connectionCount(c: Connections) {
  const lives = new Set([...c.recognisedBy.map((r) => r.by), ...c.recognises.map((r) => r.of), ...c.samePlace.map((x) => x.id), ...c.kindred.map((x) => x.id), ...c.sameTime]);
  return { lives: lives.size, sites: c.sites.length, schools: c.schools.length, practices: c.practices.length, traditions: c.also.length };
}

/* ---- the impact score: estimated reach + recognition + resonance now ---- */
const TIER_N: Record<number, number> = { 5: 1e9, 4: 1e7, 3: 1e6, 2: 1e5, 1: 1e3 };
/**
 * Three parts, out of 100:
 * reach (up to 60): people estimated to follow or read them today, on a log scale;
 * recognition (up to 20): recognised by others on the timeline, honoured by other traditions;
 * resonance (up to 20): lamps lit and postcards sent here, on a log scale (a postcard counts 3).
 */
export function scoreParts(id: string, voices = 0, shares = 0) {
  const imp = impactOf(id);
  const n = imp?.n ?? (imp ? TIER_N[imp.tier] : 1e3);
  const reach = Math.max(0, Math.min(60, ((Math.log10(Math.max(n, 100)) - 2) / 7.5) * 60));
  const recognition = Math.min(20, recognisedBy(id).length * 5 + alsoOf(id).length * 4);
  const resonance = Math.min(20, 5 * Math.log10(1 + voices + 3 * shares));
  return { reach, recognition, resonance, total: reach + recognition + resonance };
}

/* ---- verified quotes and key facts per life (merge-quotes.mjs) ---- */
export type Quote = { t: string; src: string; u: string; modern?: boolean };
export type LifeFacts = { quotes: Quote[]; knownFor: string[]; teachings: string[]; src: Src[]; misattributed?: string };
const QF = QUOTES as unknown as Record<string, LifeFacts>;
export const factsOf = (id: string): LifeFacts | undefined => QF[id];

/* ---- the full page for each practice (merge-practices.mjs) ---- */
export type PracticeMore = {
  summary: string;
  facts: { origin?: string; texts?: string[]; where?: string; duration?: string; open?: string; posture?: string };
  history: string[]; variations: { n: string; school?: string; line: string }[]; session: string[];
  terms: { t: string; d: string }[]; quotes: { t: string; by: string; src: string; u: string }[];
  places: { n: string; country?: string; line?: string; site?: string }[]; faq: { q: string; a: string }[];
  image: { page: string; src: string; artist?: string; licence?: string; alt?: string } | null; src: Src[]; fixes: string[];
};
const PM = PMORE as unknown as Record<string, PracticeMore>;
export const practiceMore = (id: string): PracticeMore | undefined => PM[id];

/* ---------- the hero layer: who they were, what they taught, how they saw reality ---------- */
import HEROES from "./heroes.generated.json";
export type Hero = {
  hero: string; teachings: string[];
  questions: { source?: string | null; self?: string | null; way?: string | null; death?: string | null };
  influence: { id: string; dir: string; how: string; src: Src }[];
  sites: { id: string; how: string; line: string; src: Src }[];
  src: Src[];
};
export const heroOf = (id: string): Hero | undefined => (HEROES as unknown as Record<string, Hero>)[id];

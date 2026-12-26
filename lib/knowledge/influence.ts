// The light of influence: one graph of everything on the Timeline of Now.
//
// Lives, traditions, schools, practices, temples and sacred texts are nodes. An edge says
// "this gave light to that", always forward in time, and always from sourced
// data: the hero research (who influenced or taught whom), recognitions, the
// founders of traditions and schools, the meetings of traditions (lane-links),
// who taught or practised a practice, and who is remembered at a temple.
//
// From the graph we read, for any node, everything downstream of it (what it
// lit) and upstream (what lit it). The timeline lights those threads; the impact
// score counts them. A measure of documented connections, never of holiness.

import { LANES } from "./sages";
import { SAGES } from "./atlas";
import { SITES, SCHOOLS, PRACTICE_INFO, LANE_INFO, RECOGNISED, ALSO, heroOf, impactOf } from "./now";
import { LANE_LINKS } from "./lane-links";
import SCHOOL_LINKS_RAW from "./school-links.generated.json";

/** How schools and traditions shaped one another (researched; see the traditions page). */
export type SchoolLink = { from: string; to: string; year: number; kind: "shaped" | "met" | "debated" | "branched"; how: string; src: { t: string; u: string }; confidence: "high" | "medium" };
export const SCHOOL_LINKS = SCHOOL_LINKS_RAW as SchoolLink[];
import SIMP from "./site-impact.generated.json";
import PLINKS from "./practice-links.generated.json";
import { TEXTS, TEXT_LINKS } from "./texts";

export type NodeKind = "life" | "lane" | "school" | "site" | "prac" | "text";
export type EdgeKind = "influenced" | "taught" | "recognised" | "founded" | "tradition" | "school" | "met" | "practice" | "place";
export type Edge = { from: string; to: string; kind: EdgeKind; how?: string };

export const key = (kind: NodeKind, id: string) => `${kind}:${id}`;
export const split = (k: string) => { const i = k.indexOf(":"); return [k.slice(0, i) as NodeKind, k.slice(i + 1)] as const; };

/** Those counted as the first light of a tradition: its founder or founders. */
export const LANE_FOUNDERS: Record<string, string[]> = {
  he: ["moses"], zo: ["zoroaster"], ja: ["parshvanatha", "mahavira"], bu: ["siddhartha-gautama-the-buddha"],
  cn: ["laozi", "confucius"], ch: ["jesus-of-nazareth"], is: ["muhammad"], si: ["guru-nanak"], ba: ["bab", "bahaullah"],
};

/** Practices a life taught, founded or practised (research: practice-links.generated.json). */
export type PracticeLink = { practice: string; how: string; line: string; src?: { t: string; u: string } };
const PLK = PLINKS as unknown as Record<string, { practices: PracticeLink[]; lane_role?: { role: string; of: string } }>;
export const practiceLinksOf = (id: string): PracticeLink[] => (PLK[id]?.practices ?? []).filter((p) => PRACTICE_INFO[p.practice]);

const lifeById = new Map(SAGES.map((s) => [s.id, s]));
const laneStart = (k: string) => LANE_INFO[k]?.start ?? -3000;

/** The year a node enters the timeline. */
export function yearOf(k: string): number {
  const [kind, id] = split(k);
  if (kind === "life") return lifeById.get(id)?.b ?? 0;
  if (kind === "lane") return laneStart(id);
  if (kind === "school") return SCHOOLS.find((s) => s.id === id)?.start ?? 0;
  if (kind === "site") return SITES.find((s) => s.id === id)?.built ?? 0;
  if (kind === "text") return TEXTS.find((t) => t.id === id)?.from ?? 0;
  const p = PRACTICE_INFO[id];
  if (typeof p?.start === "number") return p.start;
  const t = (p?.teachers ?? []).map((x) => lifeById.get(x)?.b).filter((b): b is number => typeof b === "number");
  return t.length ? Math.min(...t) : laneStart(p?.l ?? "");
}

/** Every practice a life is tied to: named on the life, as a teacher, or by research. */
export function practicesOf(id: string): string[] {
  const me = lifeById.get(id);
  return [...new Set([
    ...(me?.t ?? []),
    ...Object.entries(PRACTICE_INFO).filter(([, p]) => p.teachers.includes(id)).map(([k]) => k),
    ...practiceLinksOf(id).map((p) => p.practice),
  ])].filter((k) => PRACTICE_INFO[k]);
}

export const EDGES: Edge[] = (() => {
  const out: Edge[] = [], seen = new Set<string>();
  const add = (from: string, to: string, kind: EdgeKind, how?: string) => {
    if (from === to) return;
    const id = `${from}>${to}`; if (seen.has(id)) return; seen.add(id); out.push({ from, to, kind, how });
  };
  const founders = new Set(Object.values(LANE_FOUNDERS).flat());
  // who influenced or taught whom (hero research)
  for (const s of SAGES) for (const i of heroOf(s.id)?.influence ?? []) {
    if (!lifeById.has(i.id)) continue;
    if (i.dir === "influenced" || i.dir === "taught") add(key("life", s.id), key("life", i.id), i.dir === "taught" ? "taught" : "influenced", i.how);
    else if (i.dir === "was influenced by") add(key("life", i.id), key("life", s.id), "influenced", i.how);
  }
  // recognised: when the research already says who taught or shaped whom, that direction stands and
  // the recognition adds nothing new. Otherwise light runs forward in time, from the elder to the younger:
  // a later life who recognises an earlier one was lit by them; an elder who recognises a younger passed light on.
  for (const r of RECOGNISED) {
    const A = key("life", r.of), B = key("life", r.by);
    if (seen.has(`${A}>${B}`) || seen.has(`${B}>${A}`)) continue;
    const a = lifeById.get(r.of)?.b ?? 0, b = lifeById.get(r.by)?.b ?? 0;
    if (a <= b) add(key("life", r.of), key("life", r.by), "recognised", r.how);
    else add(key("life", r.by), key("life", r.of), "recognised", r.how);
  }
  // founders of traditions, and each tradition shaping the lives that came after
  for (const [lane, ids] of Object.entries(LANE_FOUNDERS)) for (const id of ids) if (lifeById.has(id)) add(key("life", id), key("lane", lane), "founded");
  for (const s of SAGES) if (!founders.has(s.id) && s.b >= laneStart(s.l) - 50) add(key("lane", s.l), key("life", s.id), "tradition");
  // schools: born of their tradition, started by founders, shaping their later lives
  for (const sc of SCHOOLS) {
    add(key("lane", sc.lane), key("school", sc.id), "school");
    for (const f of sc.founders) add(key("life", f), key("school", sc.id), "founded");
    for (const l of sc.lives) { const p = lifeById.get(l); if (p && !sc.founders.includes(l) && p.b >= sc.start - 40) add(key("school", sc.id), key("life", l), "school"); }
  }
  // how the traditions met
  for (const ln of LANE_LINKS) add(key("lane", ln.from), key("lane", ln.to), "met", ln.label);
  // how schools grew from and shaped one another (debated links are not drawn as light)
  for (const ln of SCHOOL_LINKS) if (ln.kind !== "debated") add(ln.from, ln.to, ln.kind === "branched" ? "school" : "met", ln.how);
  // practices: from their first teacher (or their tradition) to everyone who later took them up
  for (const [pid, p] of Object.entries(PRACTICE_INFO)) {
    const teachers = [...new Set([...p.teachers, ...SAGES.filter((s) => practiceLinksOf(s.id).some((x) => x.practice === pid)).map((s) => s.id)])]
      .map((t) => lifeById.get(t)).filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => a.b - b.b);
    const start = typeof p.start === "number" ? p.start : teachers[0]?.b ?? laneStart(p.l);
    const first = teachers[0] && teachers[0].b <= start + 60 ? teachers[0] : null;
    if (first) add(key("life", first.id), key("prac", pid), "founded");
    else if (LANES.some((l) => l.k === p.l)) add(key("lane", p.l), key("prac", pid), "practice");
    // lives born well before the practice took its form fed into it; later lives took it up
    for (const t of teachers) if (t !== first) {
      if (t.b < start - 60) add(key("life", t.id), key("prac", pid), "practice");
      else add(key("prac", pid), key("life", t.id), "practice");
    }
  }
  // temples: a tradition raises its temples; an older temple shapes those who come to it
  const SI = SIMP as unknown as Record<string, { lives?: { id: string; how: string }[] }>;
  for (const st of SITES) {
    if (st.built >= laneStart(st.lane) - 100) add(key("lane", st.lane), key("site", st.id), "place");
    const lives = new Map<string, string>(st.lives.map((l) => [l, "remembered"]));
    for (const l of SI[st.id]?.lives ?? []) if (lifeById.has(l.id)) lives.set(l.id, l.how);
    for (const [l, how] of lives) {
      const p = lifeById.get(l)!; if (!p) continue;
      if (/found|built/i.test(how) || p.b < st.built) add(key("life", l), key("site", st.id), "place", how);
      else add(key("site", st.id), key("life", l), "place", how);
    }
  }
  // sacred texts (texts.ts): composed by lives or born of a tradition, passing light on to schools,
  // practices, places, later texts and the lives who said they were shaped by them
  for (const t of TEXTS) if (!t.by.length && LANES.some((l) => l.k === t.lane) && t.from >= laneStart(t.lane) - 100) add(key("lane", t.lane), key("text", t.id), "tradition");
  // a school or a place older than the text is where the text was born or kept: light runs into the text
  const tYear = new Map(TEXTS.map((t) => [key("text", t.id), t.from]));
  const dated = (k: string) => k.startsWith("school:") || k.startsWith("site:");
  for (const e of TEXT_LINKS) {
    const ty = tYear.get(e.from);
    if (ty !== undefined && dated(e.to) && yearOf(e.to) < ty - 60) add(e.to, e.from, e.kind, e.how);
    else add(e.from, e.to, e.kind, e.how);
  }
  return out;
})();

const OUT = new Map<string, Edge[]>(), IN = new Map<string, Edge[]>();
for (const e of EDGES) {
  (OUT.get(e.from) ?? OUT.set(e.from, []).get(e.from)!).push(e);
  (IN.get(e.to) ?? IN.set(e.to, []).get(e.to)!).push(e);
}
export const edgesOut = (k: string) => OUT.get(k) ?? [];
export const edgesIn = (k: string) => IN.get(k) ?? [];

export type Reach = Map<string, { d: number; via: string; kind: EdgeKind }>;
/** Everything a node lit, up to `depth` steps on: node → depth and the node it came through. */
export function downstream(k: string, depth = 3): Reach {
  const out: Reach = new Map(); let front = [k];
  for (let d = 1; d <= depth && front.length; d++) {
    const next: string[] = [];
    for (const f of front) for (const e of edgesOut(f)) if (e.to !== k && !out.has(e.to)) { out.set(e.to, { d, via: f, kind: e.kind }); next.push(e.to); }
    front = next;
  }
  return out;
}
/** Everything that lit a node, up to `depth` steps back. */
export function upstream(k: string, depth = 2): Reach {
  const out: Reach = new Map(); let front = [k];
  for (let d = 1; d <= depth && front.length; d++) {
    const next: string[] = [];
    for (const f of front) for (const e of edgesIn(f)) if (e.from !== k && !out.has(e.from)) { out.set(e.from, { d, via: f, kind: e.kind }); next.push(e.from); }
    front = next;
  }
  return out;
}

/* ---- the impact of influence ---------------------------------------------------------------- */
const W: Record<NodeKind, number> = { life: 1, lane: 8, school: 3, prac: 1.5, site: 1, text: 2 };
export type InfluenceSummary = { lives: number; lanes: string[]; schools: number; practices: number; sites: number; texts: number; people: number | null; raw: number };
const SUM = new Map<string, InfluenceSummary>();
/** What a node lit, counted: lives, traditions, schools, practices and temples, and the people the
 *  traditions within two steps of it hold today (est.). */
export function influenceOf(k: string): InfluenceSummary {
  const hit = SUM.get(k); if (hit) return hit;
  const down = downstream(k, 3);
  let raw = 0, lives = 0, schools = 0, practices = 0, sites = 0, texts = 0; const lanes: string[] = [], near: string[] = [];
  for (const [n, v] of down) {
    const [kind, id] = split(n);
    raw += W[kind] * 0.55 ** (v.d - 1);
    if (kind === "life") lives++; else if (kind === "lane") { lanes.push(id); if (v.d <= 2) near.push(id); } else if (kind === "school") schools++; else if (kind === "prac") practices++; else if (kind === "text") texts++; else sites++;
  }
  const [kind, id] = split(k);
  const own = kind === "lane" ? [id] : [];
  const ppl = [...new Set([...own, ...near])].reduce((a, l) => a + (LANE_INFO[l]?.adherents?.n ?? 0), 0);
  const out = { lives, lanes, schools, practices, sites, texts, people: ppl || null, raw };
  SUM.set(k, out); return out;
}
let MAX_RAW = 0;
for (const s of SAGES) MAX_RAW = Math.max(MAX_RAW, influenceOf(key("life", s.id)).raw);
/** 0..1: how much a life lit on the timeline, on a log scale against the widest. */
export const influenceShare = (id: string) => {
  const r = influenceOf(key("life", id)).raw;
  return MAX_RAW ? Math.log10(1 + r) / Math.log10(1 + MAX_RAW) : 0;
};

/* ---- lamps: the light each life already carries --------------------------------------------- */
const TIER_N: Record<number, number> = { 5: 1e9, 4: 1e7, 3: 1e6, 2: 1e5, 1: 1e3 };
/** People who follow or read a life today (est.), from the impact research. */
export const peopleOf = (id: string) => { const im = impactOf(id); return im ? im.n ?? TIER_N[im.tier] : null; };
/** One lamp for every 10,000 people who keep a light alive today (est.); at least one. */
export const LAMP_PEOPLE = 10_000;
export const baseLamps = (n: number | null | undefined) => Math.max(1, Math.round((n ?? 0) / LAMP_PEOPLE));
export const lifeLamps = (id: string) => baseLamps(peopleOf(id));

/* ---- the impact score of a life, with the light it passed on -------------------------------- */
/**
 * Four parts, out of 100:
 * reach (up to 45): people estimated to follow or read them today, on a log scale;
 * light passed on (up to 25): the lives, traditions, schools, practices and temples they lit on
 *   this timeline, through every sourced link, on a log scale against the widest;
 * recognition (up to 10): recognised by others on the timeline, honoured by other traditions;
 * resonance (up to 20): lamps lit and postcards sent here, on a log scale (a postcard counts 3).
 */
export function impactScore(id: string, voices = 0, shares = 0) {
  const n = peopleOf(id) ?? 1e3;
  const reach = Math.max(0, Math.min(45, ((Math.log10(Math.max(n, 100)) - 2) / 7.5) * 45));
  const light = 25 * influenceShare(id);
  const recognition = Math.min(10, RECOGNISED.filter((r) => r.of === id).length * 2.5 + (ALSO[id]?.length ?? 0) * 2);
  const resonance = Math.min(20, 5 * Math.log10(1 + voices + 3 * shares));
  return { reach, light, recognition, resonance, total: reach + light + recognition + resonance };
}

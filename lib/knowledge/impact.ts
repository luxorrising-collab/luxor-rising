// One place for the impact score of every kind on the Timeline of Now, so the Impact view,
// the section pages and the frozen snapshot (impact.generated.json, built by
// .assets/knowledge/build-impact.ts) all show the same numbers.
//
// Lives:     impactScore in influence.ts (reach 45, light passed on 25, recognition 10, resonance 20)
// Temples:   RANKED in temples.ts (whole history 35, height 15, today 10, visitors 12, lives 13, light 15)
// Practices: practiceImpact below (light 40, keepers 40, lamps 20)
// Texts:     textImpactFull below (reach 45, light passed on 35, years 20)
// Every score is an estimate of documented reach on this timeline, never of truth or worth.

import { PRACTICE_INFO, SCHOOLS } from "./now";
import { influenceOf, key } from "./influence";
import { TEXTS, type SacredText } from "./texts";
import LAMPS from "./lamps.generated.json";

const lampsBase = (k: string) => (LAMPS as Record<string, number>)[k] ?? 0;
const log = (x: number) => Math.log10(1 + x);

/* ---- practices ------------------------------------------------------------------------------ */
export const PRAC_IDS = Object.keys(PRACTICE_INFO);
const pracLight = (id: string) => influenceOf(key("prac", id)).raw;
const MAX_PRAC_LIGHT = Math.max(1, ...PRAC_IDS.map(pracLight));
export const keepersOf = (id: string) => { const p = PRACTICE_INFO[id]; return [...new Set([...p.teachers, ...p.living])]; };
/**
 * A practice, out of 100: what it lit on the timeline (40, log scale against the widest practice),
 * the lives who taught or kept it (40, log scale, full at 12), and the lamps lit for it here (20, log scale).
 */
export function practiceImpact(id: string, voices = 0) {
  const light = 40 * (log(pracLight(id)) / log(MAX_PRAC_LIGHT));
  const keep = 40 * Math.min(1, Math.log2(1 + keepersOf(id).length) / Math.log2(1 + 12));
  const lamps = Math.min(20, 5 * Math.log10(1 + lampsBase(`practice:${id}`) + voices));
  return { light, keep, lamps, total: light + keep + lamps };
}

/* ---- sacred texts --------------------------------------------------------------------------- */
const NOW = 2026;
const REACH_MAX = Math.log10(2.5e9), REACH_MIN = Math.log10(1e4);
const textLight = (id: string) => influenceOf(key("text", id)).raw;
const MAX_TEXT_LIGHT = Math.max(1, ...TEXTS.map((t) => textLight(t.id)));
export type TextImpactFull = { score: number; reach: number; light: number; continuity: number };
/**
 * A text, out of 100:
 *   reach       45  log10 of people who keep it today, from 10,000 (0) to 2.5 billion (45); 0 if read in study only
 *   light       35  everything it lit on this timeline through sourced links (lives, schools, practices,
 *                   places, later texts, up to three steps on), log scale against the widest text
 *   continuity  20  years since it was first composed, log scale to 4,500 years; half when no community keeps it
 */
export function textImpactFull(t: SacredText): TextImpactFull {
  const reach = t.reach ? Math.max(0, Math.min(1, (Math.log10(t.reach) - REACH_MIN) / (REACH_MAX - REACH_MIN))) * 45 : 0;
  const light = 35 * (log(textLight(t.id)) / log(MAX_TEXT_LIGHT));
  const continuity = Math.min(1, Math.log10(Math.max(1, NOW - t.from)) / Math.log10(4500)) * 20 * (t.reach ? 1 : 0.5);
  const r = (x: number) => Math.round(x * 10) / 10;
  return { score: Math.round(reach + light + continuity), reach: r(reach), light: r(light), continuity: r(continuity) };
}
export const TEXTS_RANKED = TEXTS.map((t) => ({ t, im: textImpactFull(t) })).sort((a, b) => b.im.score - a.im.score || a.t.from - b.t.from);

/* ---- schools ------------------------------------------------------------------------------- */
const schoolLight = (id: string) => influenceOf(key("school", id)).raw;
const MAX_SCHOOL_LIGHT = Math.max(1, ...SCHOOLS.map((x) => schoolLight(x.id)));
/**
 * A school, out of 100: light passed on (75, through sourced links, log scale against the widest school)
 * and years it has been kept (25, log scale to 4,500 years; half if it has ended). Member counts are known
 * for only a few schools, so they are shown as a fact (est.) and not scored.
 */
export function schoolImpact(id: string) {
  const sc = SCHOOLS.find((x) => x.id === id); if (!sc) return null;
  const ended = typeof sc.end === "number" && sc.end < NOW;
  const light = 75 * (log(schoolLight(id)) / log(MAX_SCHOOL_LIGHT));
  const continuity = Math.min(1, Math.log10(Math.max(1, (ended ? sc.end! : NOW) - sc.start)) / Math.log10(4500)) * 25 * (ended ? 0.5 : 1);
  return { score: Math.round(light + continuity), light: Math.round(light * 10) / 10, continuity: Math.round(continuity * 10) / 10, members: sc.adherents?.n ?? null };
}

export const METHOD = {
  schools: "Light passed on 75 (through sourced links) + years kept 25 (half if it has ended). Members (est.) are known for few schools, so shown, not scored.",
  lives: "Reach 45 (people who follow or read them today, est., log scale) + light passed on 25 (lives, traditions, schools, practices, temples and texts lit through sourced links) + recognition 10 + resonance 20 (lamps and postcards here; 0 in the snapshot).",
  temples: "Whole history 35 + height 15 + today 10 + visitors a year 12 (est.) + lives remembered 13 + light passed on 15.",
  practices: "Light passed on 40 + lives who taught or kept it 40 + lamps lit here 20 (0 in the snapshot).",
  texts: "Reach 45 (people who keep it today, est.) + light passed on 35 (through sourced links) + years since composed 20 (half if read in study only).",
};

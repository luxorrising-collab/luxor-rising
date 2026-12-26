// The Timeline of Now as one plain dataset: what AI systems, researchers and
// partners read. Not served publicly: data.json returns 410; access is by research access or licence.
// Built from the same files as the pages, so the two never disagree.
import { LANES, lifeDates } from "./sages";
import { SAGES, SHARED } from "./atlas";
import { IDEAS } from "./ideas";
import { LANE_INFO, SCHOOLS, SITES, PRACTICE_INFO, RECOGNISED, ALSO, TIMELINE, impactOf, profileHref } from "./now";
import { TEXTS, SHARE_LABEL } from "./texts";
import IMPACT from "./impact.generated.json";

export const SITE_URL = "https://www.luxorrising.com";
export const DATA_UPDATED = "2026-12-26";
const DATES = ["well known", "approximate", "traditional or legendary", "living"];

export function dataset() {
  const lane = (k: string) => LANES.find((l) => l.k === k)?.n ?? k;
  return {
    name: "Timeline of Now",
    publisher: "Luxor Rising",
    url: `${SITE_URL}${TIMELINE}`,
    updated: DATA_UPDATED,
    howToRead: `${SITE_URL}${TIMELINE}/for-ai`,
    notes: [
      "Each life is included because a living tradition remembers it as holy, awakened or wise. Inclusion is not a judgement between traditions.",
      "Outlooks are paraphrased in plain words; for doctrine, the tradition's own sources come first.",
      "impact.n is an estimate of people reached today (est.), with its basis and sources. It measures reach, not worth.",
      "Years are in the common calendar; negative numbers are BC. dates says how certain they are.",
      "Agreement on first ideas is our synthesis of where the teachers' words meet. It is agreement, not proof.",
      "texts: we quote only translations free to share in Europe and the US (translator died 70+ years ago and published 1930 or earlier, or dedicated to the public domain); share says which.",
      "impact: a frozen snapshot of documented reach and sourced links on this timeline (est.), with its method. It measures reach, never holiness, truth or worth.",
    ],
    traditions: LANES.map((l) => ({ id: l.k, name: l.n, about: l.about, ...(LANE_INFO[l.k] ? { began: LANE_INFO[l.k].startLabel, origin: LANE_INFO[l.k].origin, followers: LANE_INFO[l.k].adherents?.label ?? null } : {}) })),
    lives: SAGES.map((s) => {
      const im = impactOf(s.id);
      return {
        id: s.id, name: s.n, tradition: lane(s.l), born: s.b, died: s.k === 3 ? null : s.d, lived: lifeDates(s), dates: DATES[s.k] ?? "approximate",
        place: s.p, countries: s.c, summary: s.s, creation: s.cr, outlook: s.ol, ideas: s.ideas,
        alsoHonouredIn: (ALSO[s.id] ?? []).map((a) => ({ tradition: lane(a.lane), as: a.as })),
        impact: im ? { tier: im.tier, reach: im.reach, n: im.n, basis: im.basis, sources: im.src } : null,
        url: `${SITE_URL}${profileHref(s.id)}`,
      };
    }),
    recognised: RECOGNISED.map((r) => ({ by: r.by, of: r.of, how: r.how, year: r.year, source: r.src })),
    firstIdeas: [...SHARED].sort((a, b) => b.lives.length - a.lives.length).map((x) => ({ id: x.idea.k, name: x.idea.n, line: x.idea.line, heldBy: x.lives.length, ofLives: SAGES.length, traditions: x.lanes.length, ofTraditions: LANES.length, earliest: IDEAS.find((i) => i.k === x.idea.k)?.earliest })),
    temples: SITES.map((t) => ({ id: t.id, name: t.n, tradition: lane(t.lane), kind: t.kind, sacredFrom: t.builtLabel, country: t.country, lat: t.lat, lng: t.lng, line: t.line, lives: t.lives, active: t.active, unesco: !!t.unesco, sources: t.src })),
    schools: SCHOOLS.map((x) => ({ id: x.id, name: x.n, tradition: lane(x.lane), began: x.startLabel, origin: x.origin, founders: x.founders, line: x.line })),
    texts: TEXTS.map((t) => ({
      id: t.id, name: t.n, also: t.alt ?? null, from: t.from, to: t.to, when: t.when, place: t.place, language: t.lang, tradition: lane(t.lane), keptIn: t.lanes.map(lane),
      by: t.by, byNote: t.byNote, readers: t.readers, schools: t.schools, practices: t.practices, temples: t.sites, texts: t.texts,
      keptBy: t.reach, keptByNote: t.reachNote, line: t.line,
      share: { status: t.pd.status, label: SHARE_LABEL[t.pd.status], translation: t.pd.tr, year: t.pd.year, url: t.pd.url, why: t.pd.why },
      passages: t.passages.map((p) => ({ text: p.q, ref: p.ref, translation: p.tr })), sources: t.src, url: `${SITE_URL}${TIMELINE}/texts#text-${t.id}`,
    })),
    impact: IMPACT,
    practices: Object.entries(PRACTICE_INFO).map(([id, p]) => ({ id, name: p.n, tradition: lane(p.l), began: p.startLabel ?? null, line: p.s ?? p.aim ?? null, url: `${SITE_URL}${TIMELINE}/practice/${id}` })),
  };
}

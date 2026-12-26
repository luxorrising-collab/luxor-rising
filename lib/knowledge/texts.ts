/**
 * Sacred and wisdom texts on the Timeline of Now.
 *
 * Data lives in texts.generated.json (hand-researched, checked by .assets/knowledge/texts-check.ts).
 * Here: types, id filtering against the live atlas, the text links in the influence-graph edge shape
 * (TEXT_LINKS). The impact score is in impact.ts (textImpactFull), counted through the influence graph.
 *
 * What we share: the original texts are ancient and free everywhere. Copyright sits on translations.
 * We quote only translations that are free in both Europe (translator died 70+ years ago) and the US
 * (published 1930 or earlier, as of 2026), or that are dedicated to the public domain (World English Bible).
 */
import RAW from "./texts.generated.json";
import type { Edge } from "./influence";
import { SAGES } from "./atlas";
import { SCHOOLS, PRACTICE_INFO, SITES } from "./now";

/** pd: a free translation we quote · partial: free only in part, or a retelling · permission: shared by its owner on terms, we link · link: no free English, we link and summarise */
export type ShareStatus = "pd" | "partial" | "permission" | "link";
export type Passage = { q: string; ref: string; tr: string };
export type Translation = { tr: string; year: number; status: ShareStatus; url: string; why?: string };
export type SacredText = {
  id: string; n: string; alt?: string;
  /** years, negative = BC */
  from: number; to: number; when: string;
  place: string; lang: string;
  /** main tradition lane, and every lane that keeps or reads it */
  lane: string; lanes: string[];
  /** lives who composed, compiled or whose words it keeps */
  by: string[]; byNote: string;
  /** later lives it shaped (commentators, readers who said so) */
  readers: string[];
  schools: string[]; practices: string[]; sites: string[];
  texts: { to: string; how: string }[];
  /** est. people in communities that keep it today; null = read in study only */
  reach: number | null; reachNote: string;
  line: string;
  pd: Translation & { why: string };
  more: Translation[];
  passages: Passage[];
  src: { t: string; u: string }[];
};

const lifeIds = new Set(SAGES.map((s) => s.id));
const schoolIds = new Set(SCHOOLS.map((s) => s.id));
const siteIds = new Set(SITES.map((s) => s.id));
const textIds = new Set((RAW.texts as SacredText[]).map((t) => t.id));

/** oldest first; ids that are not (yet) on the timeline are dropped, so a pending life never breaks a link */
export const TEXTS: SacredText[] = (RAW.texts as SacredText[])
  .map((t) => ({
    ...t,
    by: t.by.filter((i) => lifeIds.has(i)),
    readers: t.readers.filter((i) => lifeIds.has(i) && !t.by.includes(i)),
    schools: t.schools.filter((i) => schoolIds.has(i)),
    practices: t.practices.filter((i) => PRACTICE_INFO[i]),
    sites: t.sites.filter((i) => siteIds.has(i)),
    texts: t.texts.filter((x) => textIds.has(x.to)),
    more: t.more ?? [],
  }))
  .sort((a, b) => a.from - b.from || a.n.localeCompare(b.n));

export const textById = (id: string) => TEXTS.find((t) => t.id === id);
/** texts that point to this one (text → text, reversed) */
export const textsInto = (id: string) => TEXTS.filter((t) => t.texts.some((x) => x.to === id)).map((t) => ({ from: t, how: t.texts.find((x) => x.to === id)!.how }));
/** the texts a life composed or was shaped by */
export const textsOfLife = (lifeId: string) => ({
  by: TEXTS.filter((t) => t.by.includes(lifeId)),
  read: TEXTS.filter((t) => t.readers.includes(lifeId)),
});

export const SHARE_LABEL: Record<ShareStatus, string> = {
  pd: "Free to share: public-domain translation",
  partial: "Partly free: only part, or a retelling",
  permission: "Shared by its owner on terms: we link",
  link: "No free English translation: we link",
};

/**
 * TEXT_LINKS: the texts in the influence-graph Edge shape, ready to append to EDGES in influence.ts.
 * Node key for a text: `text:<id>`.
 *   life:X  → text:T   founded   (composed, compiled, or its words)
 *   text:T  → school:S school    (a school that grew from it or keeps it)
 *   text:T  → prac:P   practice  (a practice it teaches or that recites it)
 *   text:T  → site:S   place     (where it was written, kept or recited)
 *   text:T  → text:U   influenced
 *   text:T  → life:R   influenced (a later life it shaped)
 */
export const TEXT_LINKS: Edge[] = TEXTS.flatMap((t) => {
  const k = `text:${t.id}`;
  return [
    ...t.by.map((id) => ({ from: `life:${id}`, to: k, kind: "founded" as const, how: t.byNote })),
    ...t.schools.map((id) => ({ from: k, to: `school:${id}`, kind: "school" as const })),
    ...t.practices.map((id) => ({ from: k, to: `prac:${id}`, kind: "practice" as const })),
    ...t.sites.map((id) => ({ from: k, to: `site:${id}`, kind: "place" as const })),
    ...t.texts.map((x) => ({ from: k, to: `text:${x.to}`, kind: "influenced" as const, how: x.how })),
    ...t.readers.map((id) => ({ from: k, to: `life:${id}`, kind: "influenced" as const })),
  ];
});

// same rule as influence.ts baseLamps (kept local: influence.ts imports this file)
const baseLamps = (n: number | null | undefined) => Math.max(1, Math.round((n ?? 0) / 10_000));
/** lamps: the same rule as lives, 1 per 10,000 people who keep it today (min 1) */
export const textLamps = (t: SacredText) => baseLamps(t.reach);

// The impact score of a text (reach, light passed on through the graph, years) lives in impact.ts.

// Data for "Journey", the game view of the Timeline of Now: walk through five
// thousand years, meet the lives in order, receive a quality and a gift from
// each tradition, and meet the inner adversaries the traditions themselves
// name. Nothing is killed: each adversary is met with the tradition's own
// remedy and becomes an ally ("No part of me is your enemy").
// The researched content lives in game.generated.json (merge-now.mjs).

import GAME from "./game.generated.json";
import { SAGES, type Sage } from "./atlas";
import { LANES } from "./sages";
import { PROFILES, PRACTICE_INFO, impactOf, type Src } from "./now";

export type Quality = "stillness" | "compassion" | "insight" | "courage" | "devotion" | "wonder";
export const QUALITIES: { k: Quality; n: string; c: string }[] = [
  { k: "stillness", n: "Stillness", c: "#9fc3c9" },
  { k: "compassion", n: "Compassion", c: "#e8b49a" },
  { k: "insight", n: "Insight", c: "#e5c98a" },
  { k: "courage", n: "Courage", c: "#d98b6a" },
  { k: "devotion", n: "Devotion", c: "#c9a0c9" },
  { k: "wonder", n: "Wonder", c: "#a9c98a" },
];
export type Adversary = { k: string; n: string; native?: string; line: string; remedy: { practice?: string; n: string; how: string }; ally: string; src?: Src[] | Src };
type GameData = {
  lanes: Record<string, { adversaries?: Adversary[]; gift?: { item: string; line: string; src?: Src[] | Src } }>;
  lives: Record<string, { gift?: string; quality?: Quality }>;
};
const G = GAME as unknown as GameData;

const IDEA_Q: Record<string, Quality> = {
  silence: "stillness", mind: "insight", empty: "insight", within: "stillness", love: "compassion", justice: "compassion", peace: "compassion",
  one: "devotion", word: "devotion", feminine: "devotion", spirits: "wonder", order: "wonder", cycle: "wonder", eternal: "courage", unity: "insight",
};
const qualityOf = (s: Sage): Quality => G.lives[s.id]?.quality ?? IDEA_Q[s.ideas[0]] ?? "insight";
const firstSentence = (t?: string) => (t ? (t.match(/^.*?[.!?](\s|$)/)?.[0] ?? t).trim() : "");

export type Station = { id: string; n: string; l: string; b: number; d: number; dates: string; gift: string; quality: Quality };
/** The lives you meet: everyone with an estimated impact of level 3 or more, or with researched game lines, in order of birth. */
export const STATIONS: Station[] = SAGES
  .filter((s) => (impactOf(s.id)?.tier ?? 0) >= 3 || G.lives[s.id]?.gift)
  .sort((a, b) => a.b - b.b)
  .map((s) => ({
    id: s.id, n: s.n, l: s.l, b: s.b, d: s.d,
    dates: s.b < 0 ? `c. ${-s.b} BC` : `AD ${s.b}`,
    gift: G.lives[s.id]?.gift || PROFILES[s.id]?.saying?.t && `“${PROFILES[s.id]!.saying!.t}”` || firstSentence(s.ol || s.s),
    quality: qualityOf(s),
  }));

export const LANE_GIFT = (lane: string) => G.lanes[lane]?.gift ?? null;
export const ADVERSARIES = (lane: string): Adversary[] => (G.lanes[lane]?.adversaries ?? []).filter((a) => a.remedy?.n);
export const practiceName = (id?: string) => (id && PRACTICE_INFO[id]?.n) || "";
export const laneName = (k: string) => LANES.find((l) => l.k === k)?.n ?? "";
export const laneColour = (k: string) => LANES.find((l) => l.k === k)?.c ?? "#C9A063";
export const srcList = (s?: Src[] | Src) => (Array.isArray(s) ? s : s ? [s] : []);
/** The ally's short name for labels ("one-pointedness"); the full line is shown when it is met. */
export const allyShort = (a: string) => a.replace(/\s*\(our reading[^)]*\)/i, "").split(/[;,(]/)[0].trim();
/** "our reading" marks an ally that is our framing, not the tradition's own word. */
export const allyIsOurs = (a: string) => /our (reading|pairing)/i.test(a);

// The connected atlas: every life with its outlook (creation, life), its first
// ideas and its countries, plus the derived views the pages and the timeline
// share (countries, idea timelines, common ground between traditions).

import { LANES, LIVES, PLACES, lifeId, type Life } from "./sages";
import { IDEAS, EXTRA_TAGS, type IdeaKey } from "./ideas";
import OUT from "./outlooks.generated.json";

export type Outlook = { cr?: string; ol?: string; ideas?: IdeaKey[]; c?: string[] };
import EXTRA from "./lives-extra.generated.json";
const O = { ...(OUT as Record<string, Outlook>), ...(EXTRA.outlooks as unknown as Record<string, Outlook>) };

export type Sage = Life & { id: string; cr: string; ol: string; ideas: IdeaKey[]; c: string[] };

const countriesOf = (l: Life, o: Outlook) => {
  if (o.c?.length) return o.c;
  const s = new Set<string>();
  for (const a of l.at ?? []) if (PLACES[a]) s.add(PLACES[a].country);
  return [...s];
};

export const SAGES: Sage[] = LIVES.map((l) => {
  const id = lifeId(l), o = O[id] ?? {};
  return { ...l, id, cr: o.cr ?? "", ol: o.ol ?? "", ideas: [...new Set([...(o.ideas ?? []), ...(EXTRA_TAGS[id] ?? [])])].filter((k) => IDEAS.some((i) => i.k === k)), c: countriesOf(l, o) };
});

export const sageById = (id: string) => SAGES.find((s) => s.id === id);
export const byBirth = [...SAGES].sort((a, b) => a.b - b.b || a.d - b.d);

/** Countries with how many lives lived and taught there, most first. */
export const COUNTRIES: { n: string; count: number }[] = (() => {
  const m = new Map<string, number>();
  for (const s of SAGES) for (const c of s.c) m.set(c, (m.get(c) ?? 0) + 1);
  return [...m].map(([n, count]) => ({ n, count })).sort((a, b) => b.count - a.count || a.n.localeCompare(b.n));
})();

/** For each idea: the lives that held it, in time order, and the traditions it reached. */
export const IDEA_LIVES = IDEAS.map((idea) => {
  const lives = byBirth.filter((s) => s.ideas.includes(idea.k));
  const lanes = LANES.filter((ln) => lives.some((s) => s.l === ln.k));
  return { idea, lives, lanes, first: lives[0] };
});

/** Common ground: how many lives in each tradition held each idea. */
export const MATRIX = IDEAS.map((idea) => ({
  idea,
  cells: LANES.map((ln) => SAGES.filter((s) => s.l === ln.k && s.ideas.includes(idea.k)).length),
}));

/** Ideas ranked by how many traditions share them: the common denominators. */
export const SHARED = [...IDEA_LIVES].sort((a, b) => b.lanes.length - a.lanes.length || b.lives.length - a.lives.length);

/** Lives sharing the most ideas with this one (for "kindred outlooks"). */
export function kindred(s: Sage, n = 6) {
  return SAGES.filter((o) => o !== s)
    .map((o) => ({ o, k: o.ideas.filter((i) => s.ideas.includes(i)).length + (o.l !== s.l ? 0.2 : 0) }))
    .filter((x) => x.k >= 1.2)
    .sort((a, b) => b.k - a.k || Math.abs(a.o.b - s.b) - Math.abs(b.o.b - s.b))
    .slice(0, n)
    .map((x) => x.o);
}

export const contemporariesOf = (s: Sage) => byBirth.filter((o) => o !== s && o.b <= s.d && o.d >= s.b);

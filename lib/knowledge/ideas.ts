// The first ideas: what these lives saw about creation and about life, in plain
// words, so that people from different traditions can be read side by side.
// Every life in sages.ts carries 2–4 of these keys (outlooks.generated.json).
// `story` and `earliest` are researched and hedged; see Method and sources.
// Four more first principles (presence, surrender, self-knowledge, freedom) and
// their conservative life tags live in ideas-extra.generated.json.

export type IdeaKey =
  | "one" | "mind" | "within" | "spirits" | "order" | "word" | "love" | "empty"
  | "silence" | "cycle" | "eternal" | "justice" | "peace" | "feminine" | "unity"
  | "presence" | "surrender" | "self" | "freedom";

export type Idea = { k: IdeaKey; n: string; line: string; story: string; earliest: string; src: string[] };

export const IDEAS: Idea[] = [
  { k: "one", n: "One source", line: "All that exists comes from a single source.", story: "", earliest: "", src: [] },
  { k: "mind", n: "Consciousness first", line: "Awareness is the ground; the world appears within it.", story: "", earliest: "", src: [] },
  { k: "within", n: "The divine within", line: "The sacred is found inside the human being.", story: "", earliest: "", src: [] },
  { k: "spirits", n: "A living, ensouled world", line: "The world is alive with presences: spirits, energy beings, angels, ancestors.", story: "", earliest: "", src: [] },
  { k: "order", n: "Cosmic order", line: "The universe has an order of truth and balance to live in harmony with.", story: "", earliest: "", src: [] },
  { k: "word", n: "Word, sound and light", line: "Creation comes through word, sound, vibration or light.", story: "", earliest: "", src: [] },
  { k: "love", n: "Love as the way", line: "Love is both the path and the nature of the divine.", story: "", earliest: "", src: [] },
  { k: "empty", n: "Impermanence and no-self", line: "Everything changes; freedom comes from letting go of the self.", story: "", earliest: "", src: [] },
  { k: "silence", n: "Stillness and silence", line: "Truth is known in inner silence.", story: "", earliest: "", src: [] },
  { k: "cycle", n: "Rebirth and cycles", line: "Souls return; time moves in great cycles.", story: "", earliest: "", src: [] },
  { k: "eternal", n: "Life beyond death", line: "The soul lives on beyond this life.", story: "", earliest: "", src: [] },
  { k: "justice", n: "Justice and compassion", line: "Holiness is shown in mercy and in care for others.", story: "", earliest: "", src: [] },
  { k: "peace", n: "Non-violence", line: "Harm no living being.", story: "", earliest: "", src: [] },
  { k: "feminine", n: "The sacred feminine", line: "The divine as mother and feminine power.", story: "", earliest: "", src: [] },
  { k: "unity", n: "Many paths, one truth", line: "Different religions are ways to one truth.", story: "", earliest: "", src: [] },
];

import HISTORY from "./idea-history.generated.json";
import EXTRA from "./ideas-extra.generated.json";
for (const x of EXTRA.ideas) IDEAS.push(x as Idea);
/** Extra idea tags per life id, merged into each life's own ideas in atlas.ts. */
export const EXTRA_TAGS = EXTRA.tags as Record<string, IdeaKey[]>;
const H = HISTORY as Record<string, { story: string; earliest: string; src: string[] }>;
for (const i of IDEAS) if (H[i.k]) Object.assign(i, H[i.k]);

/** How many first ideas there are, in words, for headings. */
export const IDEA_COUNT_WORD = (["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"][IDEAS.length] ?? String(IDEAS.length));

export const ideaOf = (k: string) => IDEAS.find((i) => i.k === k)!;

import MILES from "./idea-milestones.generated.json";
import PIDEAS from "./practice-ideas.generated.json";
export type Milestone = { y: number; when: string; where: string; what: string; line: string; u: string };
const M = MILES.milestones as Record<string, Milestone[]>;
/** When each first idea appears in the record, earliest first (idea-milestones.generated.json). */
export const milestonesOf = (k: string): Milestone[] => [...(M[k] ?? [])].sort((a, b) => a.y - b.y);
/** The first ideas each practice keeps, 2–4 each (practice-ideas.generated.json). */
export const PRACTICE_IDEAS = PIDEAS.ideas as Record<string, IdeaKey[]>;
export const ideasOfPractice = (id: string): Idea[] => (PRACTICE_IDEAS[id] ?? []).map((k) => IDEAS.find((i) => i.k === k)).filter((i): i is Idea => !!i);
/** Practice ids that keep an idea, in the order they appear in the data. */
export const practicesKeeping = (k: IdeaKey): string[] => Object.entries(PRACTICE_IDEAS).filter(([, ks]) => ks.includes(k)).map(([id]) => id);

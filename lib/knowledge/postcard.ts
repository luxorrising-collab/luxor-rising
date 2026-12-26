// What a Timeline of Now postcard says, for any card on the page: a life, a
// nominee, a practice, a temple, a school, a first idea or a sacred text. Used by the image
// route (the card itself), the share page and the postcard dialog.

import { LANES, lifeDates } from "./sages";
import { SAGES } from "./atlas";
import { ideaOf, type IdeaKey } from "./ideas";
import { NOMINEES } from "./nominations";
import { PROFILES, PRACTICE_INFO, SITES, SCHOOLS, TIMELINE, profileHref, factsOf, practiceMore } from "./now";
import IMAGES from "./images.generated.json";
import LINES from "./postcard-lines.generated.json";
import { textById } from "./texts";
const PORTRAIT = (IMAGES as { lives: Record<string, { src?: string }> }).lives;
import type { CardKind } from "./postcard-links";
export * from "./postcard-links";


export type CardText = {
  kind: CardKind; id: string;
  kicker: string; title: string; sub: string;
  wisdom: string; cite: string; accent: string; href: string;
  /** a Commons photograph or portrait for the card, when there is one */
  photo?: string;
};


const LANE = Object.fromEntries(LANES.map((l) => [l.k, l]));
const firstSentences = (t: string, max = 190) => {
  const parts = t.match(/[^.;!?]+[.;!?]+/g) ?? [t];
  let out = "";
  for (const p of parts) { if ((out + p).length > max && out) break; out += p; }
  return out.trim().replace(/;$/, ".");
};

// No life, place or practice belongs to one religion, so a card never names one:
// it says where (countries, places) and when, so anyone can send anyone's card.
const where = (c: string[], p?: string) => p || c.slice(0, 2).join(" · ");

// Neutral postcard lines for cards whose own text names a religion or community
// (postcard-lines.generated.json, checked by .assets/knowledge/postcard-neutral-check.ts).
const NEUTRAL = LINES as unknown as Record<string, Partial<Pick<CardText, "wisdom" | "sub" | "cite" | "kicker">>>;

export function cardText(kind: string, id: string): CardText | null {
  const c = buildCard(kind, id); if (!c) return null;
  const o = NEUTRAL[kind === "life" || kind === "nominee" ? id : `${kind}:${id}`];
  return o ? { ...c, ...o } : c;
}

function buildCard(kind: string, id: string): CardText | null {
  if (kind === "life") {
    const s = SAGES.find((x) => x.id === id); if (!s) return null;
    const pr = PROFILES[id], lane = LANE[s.l];
    // a verified quote that fits a card (shortest under 200 characters), else the profile saying
    const vq = [...(factsOf(id)?.quotes ?? [])].filter((q) => q.t.length <= 200).sort((a, b) => a.t.length - b.t.length)[0];
    const q = vq ?? pr?.saying;
    return {
      kind, id, kicker: where(s.c, s.p), title: s.n, sub: lifeDates(s),
      wisdom: q ? `“${firstSentences(q.t, 200)}”` : firstSentences(s.ol || s.s),
      cite: q ? q.src : "In their spirit, in our words",
      accent: lane?.c ?? "#E5C98A", href: profileHref(id), photo: PORTRAIT[id]?.src,
    };
  }
  if (kind === "nominee") {
    const n = NOMINEES.find((x) => x.id === id); if (!n) return null;
    return { kind, id, kicker: "Timeline of Now", title: n.n, sub: n.d ? `${n.b}–${n.d}` : n.bLabel ? "living" : `born ${n.b}`, wisdom: firstSentences(n.ol), cite: "In their spirit, in our words", accent: LANE[n.l]?.c ?? "#E5C98A", href: `${TIMELINE}/vote#nomination-${id}` };
  }
  if (kind === "practice") {
    const p = PRACTICE_INFO[id]; if (!p) return null;
    const m = practiceMore(id), vq = [...(m?.quotes ?? [])].filter((q) => q.t.length <= 200).sort((a, b) => a.t.length - b.t.length)[0];
    return { kind, id, kicker: "", title: p.n, sub: p.startLabel ?? "", wisdom: vq ? `“${vq.t}”` : firstSentences(p.aim || p.s || p.how || ""), cite: vq ? `${vq.by}, ${vq.src}` : "What it is kept for", photo: m?.image?.src, accent: LANE[p.l]?.c ?? "#E5C98A", href: PRACTICE_INFO[id]?.deep ? `${TIMELINE}/practice/${id}` : `${TIMELINE}/practices#practice-${id}` };
  }
  if (kind === "site") {
    const st = SITES.find((x) => x.id === id); if (!st) return null;
    return { kind, id, kicker: st.country, title: st.n, sub: st.builtLabel, wisdom: firstSentences(st.line), cite: "", accent: LANE[st.lane]?.c ?? "#E5C98A", href: `${TIMELINE}/temples#site-${id}` };
  }
  if (kind === "school") {
    const sc = SCHOOLS.find((x) => x.id === id); if (!sc) return null;
    return { kind, id, kicker: sc.origin ?? "", title: sc.n, sub: sc.startLabel, wisdom: firstSentences(sc.line), cite: "", accent: LANE[sc.lane]?.c ?? "#E5C98A", href: `${TIMELINE}/traditions#school-${id}` };
  }
  if (kind === "idea") {
    const i = ideaOf(id as IdeaKey); if (!i) return null;
    return { kind, id, kicker: "", title: i.n, sub: "seen across the ages", wisdom: i.line, cite: "The Timeline of Now", accent: "#E5C98A", href: `${TIMELINE}/ideas#idea-${id}` };
  }
  if (kind === "text") {
    // the text's own words, in a free (public-domain) translation, with the translator named
    const t = textById(id); if (!t) return null;
    const p = [...t.passages].filter((x) => x.q.length <= 210 && !/for comparison/i.test(x.ref)).sort((a, b) => a.q.length - b.q.length)[0];
    return { kind, id, kicker: t.place, title: t.n, sub: t.when, wisdom: p ? `“${p.q}”` : firstSentences(t.line), cite: p ? `${p.ref}, tr. ${p.tr}` : "", accent: LANE[t.lane]?.c ?? "#E5C98A", href: `${TIMELINE}/texts#text-${id}` };
  }
  return null;
}


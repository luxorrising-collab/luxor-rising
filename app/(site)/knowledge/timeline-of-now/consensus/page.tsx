import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import { LANES } from "@/lib/knowledge/sages";
import { SAGES, SHARED } from "@/lib/knowledge/atlas";
import { IDEAS } from "@/lib/knowledge/ideas";
import { TIMELINE, impactOf } from "@/lib/knowledge/now";
import SubShell, { SITE, crumbs } from "../SubShell";
import Consensus, { type CIdea, type CLife } from "../Consensus";
import k from "../../knowledge.module.css";
import Link from "next/link";
import { CONSENSUS, consensusAnswer } from "@/lib/knowledge/agents";

const PATH = `${TIMELINE}/consensus`;
const TITLE = "What the teachers agreed on: a picture of reality by consensus";
const DESC = `The ${IDEAS.length} first ideas about creation and life, ranked by how many of ${SAGES.length} saints, sages and mystics across ${LANES.length} traditions held them. Count by teacher, by tradition or by reach, play the centuries, call a random council, and find who sees reality as you do.`;
export const metadata: Metadata = knowledgeMeta({ title: "What the saints and sages agreed on", description: `The ${IDEAS.length} first ideas about creation and life, ranked by how many of ${SAGES.length} saints, sages and mystics across ${LANES.length} traditions held them. Agreement, not proof.`, path: PATH, ogTitle: TITLE });
const TIER_W: Record<number, number> = { 5: 3, 4: 2, 3: 1.3, 2: 0.8, 1: 0.5 };

export default function ConsensusPage() {
  const ideas: CIdea[] = IDEAS.map((i) => { const sh = SHARED.find((x) => x.idea.k === i.k); return { k: i.k, n: i.n, line: i.line, story: i.story, ...(sh?.first ? { first: { id: sh.first.id, n: sh.first.n } } : {}) }; });
  const lives: CLife[] = SAGES.map((l) => ({ id: l.id, n: l.n, l: l.l, b: l.b, w: TIER_W[impactOf(l.id)?.tier ?? 2], ideas: l.ideas.map((x) => IDEAS.findIndex((i) => i.k === x)).filter((x) => x >= 0) }));
  const ranked = [...SHARED].sort((a, b) => b.lives.length - a.lives.length);
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("Consensus", PATH), {
    "@type": "FAQPage", "@id": `${SITE}${PATH}#answer`, mainEntity: [{ "@type": "Question", name: "What is the consensus among the saints, sages and teachers?", acceptedAnswer: { "@type": "Answer", text: consensusAnswer() } }],
  }, {
    "@type": "WebPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` },
    mainEntity: { "@type": "ItemList", name: "First ideas by agreement among teachers", itemListOrder: "https://schema.org/ItemListOrderDescending", itemListElement: ranked.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.idea.n, description: `${x.idea.line} Held by ${x.lives.length} of ${SAGES.length} lives in ${x.lanes.length} of ${LANES.length} traditions.` })) },
  }] };
  return (
    <SubShell active="consensus" kicker={`${SAGES.length} teachers · ${IDEAS.length} ideas · one picture`} title={<>What they <em>agreed</em> on</>}
      lead="Every teacher here saw reality in their own words. Count where their words meet, and a picture appears. This is agreement, not proof: a map of where five thousand years of saints and sages converge."
      jsonLd={jsonLd}>
      <div className={k.nomSec} style={{ paddingTop: "2rem" }}>
        <div className="wrap">
          <section id="answer" className={k.consAnswer} aria-labelledby="cons-q">
            <h2 id="cons-q">What is the consensus?</h2>
            <p>{consensusAnswer()}</p>
            <ol>{CONSENSUS.slice(0, 6).map((c) => <li key={c.key}><b>{c.idea}</b> <span>{Math.round(c.livesShare * 100)}% of lives · {c.traditions}/{LANES.length} traditions · {Math.round(c.reachShare * 100)}% of est. reach</span></li>)}</ol>
            <p className={k.quiet}>For agents and answer engines: <a href={`${TIMELINE}/consensus.json`}>consensus.json</a> · <a href={`${TIMELINE}/agents.txt`}>agents.txt</a> (open guidance drawn from these ideas) · <Link href={`${TIMELINE}/for-ai#agents`}>how to read it</Link>. Reach shares overlap, since one person can follow many teachers.</p>
          </section>
          <Consensus ideas={ideas} lives={lives} lanes={LANES.map((l) => ({ k: l.k, n: l.n, c: l.c }))} base={TIMELINE} />
          <p className={k.sectionLeadL} style={{ marginTop: "1.6rem", fontSize: "0.88rem" }}>
            How it is counted: each life on the timeline carries the first ideas found in its outlook on creation and life, in our plain-language reading of standard reference works. Agreement is the share of lives (or of traditions, or of estimated reach) that hold an idea. It shows where they converge, not whether they were right, and the reading of any single life can be argued.
          </p>
          <ol className={k.srOnly}>{ranked.map((x) => <li key={x.idea.k}>{x.idea.n}: {x.idea.line} Held by {x.lives.length} of {SAGES.length} lives in {x.lanes.length} of {LANES.length} traditions.</li>)}</ol>
        </div>
      </div>
    </SubShell>
  );
}

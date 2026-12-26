import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import Link from "next/link";
import { LANES, lifeDates } from "@/lib/knowledge/sages";
import { SAGES } from "@/lib/knowledge/atlas";
import { NOMINEES, RULES } from "@/lib/knowledge/nominations";
import { TIERS, BY_IMPACT, TIMELINE, profileHref } from "@/lib/knowledge/now";
import SubShell, { SITE, crumbs } from "../SubShell";
import Nominations from "../Nominations";
import Suggest from "../Suggest";
import { VotePill } from "../votes";
import { LAMP_PEOPLE } from "@/lib/knowledge/influence";
import k from "../../knowledge.module.css";
import v from "./vote.module.css";

const PATH = `${TIMELINE}/vote`;
const TITLE = "Impact, votes and nominations: who moves people now?";
const DESC = "Light a lamp for the lives that move you, send them on as postcards, and nominate who else belongs on the Timeline of Now. How impact is estimated, how votes count, and the rules for joining the timeline.";
export const metadata: Metadata = knowledgeMeta({ title: "Impact, votes and nominations", description: "Light a lamp for a life that moves you, send it on as a postcard, or nominate who belongs on the Timeline of Now. How impact is estimated and how votes count.", path: PATH, ogTitle: TITLE });

export default async function VotePage({ searchParams }: { searchParams: Promise<{ nominate?: string }> }) {
  const { nominate } = await searchParams;
  const living = SAGES.filter((s) => s.k === 3);
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("Impact and vote", PATH), { "@type": "WebPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` } }] };
  return (
    <SubShell active="vote" kicker="Impact, votes and nominations" title={<>Who moves people <em>now?</em></>}
      lead="Three ways to take part: light a lamp for a life, send it on as a postcard, or nominate someone new. Here is what each one does."
      jsonLd={jsonLd} index={[{ href: "#how", n: "How it works" }, { href: "#counting", n: "How it is counted" }, { href: "#nominate", n: "Nominate" }, { href: "#nominees", n: "Under review", count: NOMINEES.length }, { href: "#living", n: "Living teachers", count: living.length }, { href: "#impact", n: "Impact levels" }, { href: "#rules", n: "Rules" }]}>
      <div className={k.nomSec}><div className="wrap">
        <section id="how" className={k.howGrid} aria-label="How voting works">
          <article><span className={k.howIcon} aria-hidden="true">✦</span><h2>Light a lamp</h2><p>A vote for a life&apos;s impact today. One lamp per person per life per day, on any life or nomination. Lamps add to the life&apos;s resonance, the part of its impact that shows who moves people now.</p></article>
          <article><span className={k.howIcon} aria-hidden="true">✉</span><h2>Send a postcard</h2><p>Share a life as a card with a line of their wisdom and a greeting of your choice. Each postcard sent from our buttons counts as three lamps, once a day, because it carries their light to someone new.</p></article>
          <article><span className={k.howIcon} aria-hidden="true">✧</span><h2>Nominate</h2><p>Write the name of someone you think belongs here. The names written most often glow brightest in the net below; we review them against the published rules.</p></article>
        </section>

        <section id="counting" className={v.sec} aria-labelledby="counting-h">
          <div className={v.head}>
            <h2 id="counting-h">How it is <em>counted</em>, in plain words</h2>
            <p>Lamps, postcards and nominations are small signs of what moves people. They are counted openly, they are hard to game, and they never decide what is true.</p>
          </div>
          <div className={v.grid}>
            <article className={v.card}>
              <h3><i aria-hidden="true" />What a lamp is</h3>
              <ul>
                <li>A lamp is a quiet vote: &ldquo;this life, place, practice or idea moves me&rdquo;.</li>
                <li>You can light one for any life, temple, school, practice, first idea or nomination.</li>
                <li>Every entry starts with <b>base lamps</b>: one for every {LAMP_PEOPLE.toLocaleString("en-GB")} people estimated to follow or visit it today (est.), and at least one. Your lamps are added on top.</li>
              </ul>
            </article>
            <article className={v.card}>
              <h3><i aria-hidden="true" />How votes are counted</h3>
              <ul>
                <li><b>One lamp per person, per entry, per day.</b> Lighting it again the same day changes nothing.</li>
                <li><b>A postcard counts as three lamps</b>, once a day per channel, because it carries the light to someone new.</li>
                <li>Lamps add to impact on a <b>log scale</b> and are capped at a fifth of the score: a few lamps can lift a quiet life, but no number of lamps can buy a place.</li>
              </ul>
            </article>
            <article className={v.card}>
              <h3><i aria-hidden="true" />What a nomination is</h3>
              <ul>
                <li>A name you think belongs on the timeline: someone a living tradition or community remembers as holy, awakened or wise.</li>
                <li>A name appears in the net only when <b>at least 3 different people</b> have written it; until then it stays private.</li>
                <li>Names written most often glow brightest and are reviewed first.</li>
              </ul>
            </article>
            <article className={v.card}>
              <h3><i aria-hidden="true" />Your privacy</h3>
              <ul>
                <li><b>No account, no sign-in.</b> We never ask for your name to light a lamp.</li>
                <li>To count one lamp per person a day, the server keeps only a <b>one-way fingerprint</b>: a salted hash of your connection and browser. It cannot be turned back into your address.</li>
                <li>Your own browser remembers which lamps you lit today. Clear it and nothing about you remains here.</li>
              </ul>
            </article>
          </div>

          <div className={v.head} style={{ marginTop: "2.4rem" }}>
            <h2>How a nominee <em>joins the timeline</em></h2>
            <p>From a written name to a life on the timeline, in four steps. Lamps only change the order of the queue.</p>
          </div>
          <ol className={v.steps}>
            <li><b>Written</b>Anyone writes a name below. Three different people make it visible.</li>
            <li><b>Researched</b>We look for the teaching on record and at least two independent, reliable sources.</li>
            <li><b>Checked against the rules</b>The eight rules below, including the facts in full: documented controversies are stated plainly.</li>
            <li><b>Published, with reasons</b>The decision and its reasons are published, whichever way it goes. Living teachers are reviewed every year.</li>
          </ol>
          <p className={v.never}><b>What it never decides:</b> lamps and nominations show what moves people now. They never decide whether a teaching is true, whose path is right, or who is holier than whom.</p>
        </section>

        <section id="nominate" className={k.nightPanel}>
          <Suggest initial={nominate} />
        </section>

        <section id="nominees" className={k.subSec}>
          <h2 className={k.subH}>Nominated, <em>under review</em></h2>
          <p className={k.sectionLeadL}>Light a lamp for a nomination to move it up the review queue. The rules decide; lamps show who people want reviewed first.</p>
          <Nominations nominees={NOMINEES} />
        </section>

        <section id="living" className={k.subSec}>
          <h2 className={k.subH}>Living, <em>on the timeline</em></h2>
          <p className={k.sectionLeadL}>Light a lamp for a living teacher already on the timeline.</p>
          <ul className={k.voteRows}>
            {living.map((l) => (
              <li key={l.id}>
                <Link href={profileHref(l.id)}><b><i style={{ background: LANES.find((x) => x.k === l.l)?.c }} />{l.n}</b><small>{lifeDates(l)} · {LANES.find((x) => x.k === l.l)?.n}</small></Link>
                <VotePill id={l.id} name={l.n} compact />
              </li>
            ))}
          </ul>
        </section>

        <section id="impact" className={k.subSec}>
          <h2 className={k.subH}>How impact is <em>estimated</em></h2>
          <p className={k.sectionLeadL}>Each life carries an estimate of the people it reaches today, labelled est. with its source, in five levels. Recognition by others on the timeline and by other traditions, and the lamps and postcards here, add to its light. The ranking itself is in the <Link href={`${TIMELINE}#impact`}>Impact view</Link>.</p>
          <ul className={k.tierList}>
            {TIERS.map((t) => {
              const n = BY_IMPACT.find((g) => g.tier.k === t.k)?.lives.length ?? 0;
              return <li key={t.k}><span aria-hidden="true">{"●".repeat(t.k)}<i>{"●".repeat(5 - t.k)}</i></span><b>{t.n}</b>{n ? <small>{n} lives</small> : null}<em>{t.line}</em></li>;
            })}
          </ul>
        </section>

        <section id="rules" className={k.subSec}>
          <h2 className={k.subH}>Rules for joining <em>the timeline</em></h2>
          <div className={k.rulesGrid}>
            <ol className={k.rules}>{RULES.map((r) => (<li key={r.h}><b>{r.h}</b><span>{r.p}</span></li>))}</ol>
            <aside className={k.rulesNote}>
              <h3>Why not count likes?</h3>
              <p>Platforms do not publish reliable share counts, and numbers can be bought. So we count what we can stand behind: one lamp per person per day on this site, and postcards sent from our own buttons. Neither decides on its own.</p>
            </aside>
          </div>
        </section>
      </div></div>
    </SubShell>
  );
}

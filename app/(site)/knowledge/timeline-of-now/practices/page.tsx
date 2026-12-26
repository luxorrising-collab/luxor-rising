import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import Link from "next/link";
import { LANES, laneOf } from "@/lib/knowledge/sages";
import { SAGES } from "@/lib/knowledge/atlas";
import { PRACTICE_INFO, PROBLEMS, TIMELINE, profileHref, practiceHref, practiceMore } from "@/lib/knowledge/now";
import SubShell, { SITE, crumbs } from "../SubShell";
import k from "../../knowledge.module.css";
import pi from "../practice/pideas.module.css";
import { ideasOfPractice } from "@/lib/knowledge/ideas";

const PATH = `${TIMELINE}/practices`;
const N = Object.keys(PRACTICE_INFO).length;
const TITLE = `${N} contemplative practices across traditions, by what you want to resolve`;
const DESC = `Meditation, prayer and contemplative practices of ${LANES.length} traditions: what each is for, how it is done, how it works in the tradition's own terms, and who taught it. Find them by what you carry: restlessness, grief, fear, anger and more.`;
export const metadata: Metadata = knowledgeMeta({ title: `${N} contemplative practices across traditions`, description: `Meditation, prayer and contemplative practices of ${LANES.length} traditions: what each is for, how it is done, and who taught it. Find them by what you carry.`, path: PATH, ogTitle: TITLE });

export default function PracticesPage() {
  const all = Object.entries(PRACTICE_INFO);
  const groups = LANES.map((l) => ({ l, ps: all.filter(([, p]) => p.l === l.k).sort((a, b) => (a[1].start ?? 9999) - (b[1].start ?? 9999)) })).filter((g) => g.ps.length);
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("Practices", PATH), {
    "@type": "CollectionPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` },
    mainEntity: { "@type": "ItemList", numberOfItems: N, itemListElement: all.map(([id, p], i) => ({ "@type": "ListItem", position: i + 1, name: p.n, url: `${SITE}${p.deep ? practiceHref(id) : `${PATH}#practice-${id}`}` })) },
  }] };
  return (
    <SubShell active="practices" kicker={`${N} practices · ${PROBLEMS.length} things people carry`} title={<>What do you want to <em>resolve?</em></>}
      lead="Start from what you carry, or browse the practices by tradition. Each practice has a page on how it is done and how the tradition says it works. Not medical or psychological treatment."
      jsonLd={jsonLd} index={[{ href: "#by-problem", n: "By what you carry", count: PROBLEMS.length }, ...groups.map((g) => ({ href: `#tradition-${g.l.k}`, n: g.l.n, c: g.l.c, count: g.ps.length }))]}>
      <div className="wrap">
        <section id="by-problem" className={k.problemGrid}>
          {PROBLEMS.map((pr) => (
            <details key={pr.k} id={`problem-${pr.k}`} className={k.probCard}>
              <summary><b>{pr.n}</b><span>{pr.q}</span></summary>
              <p>{pr.line}</p>
              <ul>{pr.approaches.map((a, i) => { const p = PRACTICE_INFO[a.practice]; return <li key={i}>{p?.deep ? <Link href={practiceHref(a.practice)}>{p.n}</Link> : <b>{p?.n}</b>} <small>{laneOf(a.lane).n}</small><span>{a.how}</span></li>; })}</ul>
            </details>
          ))}
        </section>
        {groups.map(({ l, ps }) => (
          <details key={l.k} id={`tradition-${l.k}`} className={k.grp}>
            <summary>
              <span className={k.grpName}><i style={{ background: l.c }} />{l.n}<small>{ps.length}</small></span>
              <span className={k.grpPeek}>{ps.map(([, p]) => p.n).join(" · ")}</span>
            </summary>
            <ul className={k.pracCards}>
              {ps.map(([id, p]) => { const m = practiceMore(id); return (
                <li key={id} id={`practice-${id}`}>
                  <Link href={practiceHref(id)} style={{ ["--lane" as string]: l.c }}>
                    {m?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.image.src} alt={m.image.alt ?? ""} loading="lazy" referrerPolicy="no-referrer" width={320} height={200} />
                    ) : <span className={k.pracTile} aria-hidden="true">{p.n.charAt(0)}</span>}
                    <b>{p.n}</b>
                    <small>{p.startLabel ?? l.n}{m?.facts.open ? ` · ${m.facts.open}` : ""}</small>
                    <em>{m?.summary || p.aim || p.s}</em>
                    {ideasOfPractice(id).length ? <ul className={pi.chips} aria-label="First ideas it keeps">{ideasOfPractice(id).map((i) => <li key={i.k}>{i.n}</li>)}</ul> : null}
                  </Link>
                  {p.teachers.length ? <p className={k.pracBy}>Taught by {p.teachers.slice(0, 4).map((t, i) => <span key={t}>{i ? ", " : ""}<Link href={profileHref(t)}>{SAGES.find((x) => x.id === t)?.n}</Link></span>)}</p> : null}
                </li>
              ); })}
            </ul>
          </details>
        ))}
      </div>
    </SubShell>
  );
}

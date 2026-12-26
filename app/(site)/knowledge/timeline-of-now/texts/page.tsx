import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import Link from "next/link";
import { LANES } from "@/lib/knowledge/sages";
import { SAGES } from "@/lib/knowledge/atlas";
import { TIMELINE, profileHref, SCHOOLS, PRACTICE_INFO, SITES } from "@/lib/knowledge/now";
import { TEXTS, SHARE_LABEL, textLamps, textsInto, type SacredText } from "@/lib/knowledge/texts";
import { textImpactFull } from "@/lib/knowledge/impact";
import { VotePill } from "../votes";
import SubShell, { SITE, crumbs } from "../SubShell";
import c from "./texts.module.css";

const PATH = `${TIMELINE}/texts`;
const TITLE = `${TEXTS.length} sacred and wisdom texts, oldest first, and what we can share of them`;
const DESC = "From the Pyramid Texts to the Hidden Words: when and where each was written, who it shaped, how many keep it today (est.), and short passages from translations in the public domain, with why each one is free to share.";
export const metadata: Metadata = knowledgeMeta({ title: `${TEXTS.length} sacred and wisdom texts, oldest first`, description: "From the Pyramid Texts to the Hidden Words: when and where each took shape, who it shaped, and short passages from public-domain translations, with sources.", path: PATH, ogTitle: TITLE });

const lifeName = (id: string) => SAGES.find((s) => s.id === id)?.n ?? id;
const schoolName = (id: string) => SCHOOLS.find((s) => s.id === id)?.n ?? id;
const siteName = (id: string) => SITES.find((s) => s.id === id)?.n ?? id;
const laneOf = (k: string) => LANES.find((l) => l.k === k);
const people = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1).replace(/\.0$/, "")} billion` : n >= 1e6 ? `${Math.round(n / 1e6)} million` : `${Math.round(n / 1e3)},000`);
const yr = (y: number) => (y < 0 ? `${-y} BC` : `AD ${y}`);

function Lives({ ids }: { ids: string[] }) {
  return <>{ids.map((id, i) => <span key={id}>{i ? " · " : ""}<Link href={profileHref(id)}>{lifeName(id)}</Link></span>)}</>;
}

function Card({ t }: { t: SacredText }) {
  const lane = laneOf(t.lane), im = textImpactFull(t), into = textsInto(t.id);
  return (
    <li id={`text-${t.id}`} className={c.txCard} style={{ ["--tint" as string]: lane?.c ?? "#F3DFA6" }}>
      <header className={c.txHead}>
        <small className={c.txWhen}>{t.when} · {t.place} · {t.lang}</small>
        <h2>{t.n}</h2>
        {t.alt ? <p className={c.txAlt}>{t.alt}</p> : null}
        <p className={c.txLine}>{t.line}</p>
      </header>

      <span className={c.txBar} aria-label={`Kept or read in ${t.lanes.length} of ${LANES.length} traditions`}>{LANES.map((l) => <i key={l.k} title={l.n} style={{ background: t.lanes.includes(l.k) ? l.c : undefined }} />)}</span>
      <div className={c.txVote}><VotePill kind="text" id={t.id} name={t.n} compact /></div>

      <dl className={c.txFacts}>
        <div><dt>Who</dt><dd>{t.byNote}{t.by.length ? <> On the timeline: <Lives ids={t.by} />.</> : null}</dd></div>
        <div><dt>Kept today</dt><dd>{t.reach ? <><b>{people(t.reach)}</b> people, {t.reachNote} <span className={c.txLamps}>{textLamps(t).toLocaleString("en")} lamps</span></> : t.reachNote}</dd></div>
        <div><dt>Impact</dt><dd><b>{im.score}</b> of 100 <span className={c.txFine}>reach {im.reach} · light passed on {im.light} · years {im.continuity}</span></dd></div>
      </dl>

      {t.passages.length ? (
        <div className={c.txPass}>
          {t.passages.map((p) => (
            <figure key={p.ref}>
              <blockquote>{p.q}</blockquote>
              <figcaption>{p.ref} · tr. {p.tr}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}

      {(t.schools.length || t.practices.length || t.sites.length || t.readers.length || t.texts.length || into.length) ? (
        <div className={c.txWeb}>
          {t.schools.length ? <p><b>Schools it shaped or that keep it</b> {t.schools.map((id, i) => <span key={id}>{i ? " · " : ""}<Link href={`${TIMELINE}/traditions#school-${id}`}>{schoolName(id)}</Link></span>)}</p> : null}
          {t.practices.length ? <p><b>Practices</b> {t.practices.map((id, i) => { const p = PRACTICE_INFO[id]; return <span key={id}>{i ? " · " : ""}{p.deep ? <Link href={`${TIMELINE}/practice/${id}`}>{p.n}</Link> : p.n}</span>; })}</p> : null}
          {t.sites.length ? <p><b>Places</b> {t.sites.map((id, i) => <span key={id}>{i ? " · " : ""}<Link href={`${TIMELINE}/temples/${id}`}>{siteName(id)}</Link></span>)}</p> : null}
          {t.readers.length ? <p><b>Lives it shaped</b> <Lives ids={t.readers} /></p> : null}
          {t.texts.map((x) => <p key={x.to}><b>Into</b> <a href={`#text-${x.to}`}>{TEXTS.find((u) => u.id === x.to)?.n}</a>: {x.how}</p>)}
          {into.map((x) => <p key={x.from.id}><b>From</b> <a href={`#text-${x.from.id}`}>{x.from.n}</a>: {x.how}</p>)}
        </div>
      ) : null}

      <footer className={c.txFoot}>
        <span className={`${c.txShare} ${c[`s_${t.pd.status}`]}`}>{SHARE_LABEL[t.pd.status]}</span>
        <span className={c.txSrc}>
          {t.pd.status === "link" ? <>Standard English: {t.pd.tr}, {t.pd.year} (protected)</> : <>Read it: <a href={t.pd.url} target="_blank" rel="noopener">{t.pd.tr}, {t.pd.year}</a></>}
          {t.more.map((m) => <span key={m.url}> · <a href={m.url} target="_blank" rel="noopener">{m.tr}, {m.year}</a></span>)}
          {" "}· Sources: {t.src.map((s, i) => <span key={s.u}>{i ? " · " : ""}<a href={s.u} target="_blank" rel="noopener">{s.t}</a></span>)}
        </span>
      </footer>
    </li>
  );
}

export default function TextsPage() {
  const free = TEXTS.filter((t) => t.pd.status === "pd").length;
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("Sacred texts", PATH), {
    "@type": "CollectionPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` },
    mainEntity: { "@type": "ItemList", numberOfItems: TEXTS.length, itemListElement: TEXTS.map((t, i) => ({
      "@type": "ListItem", position: i + 1, url: `${SITE}${PATH}#text-${t.id}`,
      item: {
        "@type": "CreativeWork", "@id": `${SITE}${PATH}#text-${t.id}`, name: t.n, ...(t.alt ? { alternateName: t.alt } : {}), description: t.line, inLanguage: t.lang, temporalCoverage: t.when,
        locationCreated: { "@type": "Place", name: t.place }, ...(t.src[0]?.u ? { sameAs: t.src[0].u } : {}),
        ...(t.by.length ? { author: t.by.map((id) => ({ "@type": "Person", name: lifeName(id), url: `${SITE}${profileHref(id)}` })) } : {}),
        // the English translation we quote: public domain only where its status says so
        ...(t.pd.status === "pd" ? { workTranslation: { "@type": "CreativeWork", name: `${t.n}, tr. ${t.pd.tr}`, translator: { "@type": "Person", name: t.pd.tr }, datePublished: String(t.pd.year), url: t.pd.url, inLanguage: "en", license: "https://creativecommons.org/publicdomain/mark/1.0/" } } : {}),
      },
    })) },
  }] };
  return (
    <SubShell active="texts" kicker={`${TEXTS.length} texts · ${yr(TEXTS[0].from)} to ${yr(TEXTS[TEXTS.length - 1].from)}`} title={<>The words they <em>kept</em></>}
      lead={<>The writings that carried these lives across centuries, oldest first: when and where each took shape, who it shaped, and a passage or two from a translation that is free to share. {free} of {TEXTS.length} have one.</>}
      jsonLd={jsonLd} index={TEXTS.map((t) => ({ href: `#text-${t.id}`, n: t.n.replace(/^The /, ""), c: laneOf(t.lane)?.c }))}>
      <div className="wrap">
        <p className={c.txHow}>Dates are those most scholars give, often wide. &ldquo;Kept today&rdquo; is an estimate of the people in communities that keep a text, not of its readers, and the impact score is ours, explained below. Nothing here ranks one text above another in truth or worth.</p>
        <ol className={c.txList}>{TEXTS.map((t) => <Card key={t.id} t={t} />)}</ol>

        <section className={c.txShareSec} id="sharing" aria-labelledby="sharing-h">
          <h2 id="sharing-h">What we can share, and why</h2>
          <p>The texts themselves are ancient and belong to no one. What can be owned is a translation. We quote a translation only when it is free in both places that matter for this site: in Europe, where a work is free 70 years after the translator died, and in the United States, where, in 2026, a work published in 1930 or earlier is free. The World English Bible is free because its editors gave it to the public domain. Where no free English exists, we link to the best source and say so.</p>
          <p>Some traditions hold that the text lives only in its own tongue: the Qur&apos;an is the Arabic, and a translation renders its meaning; the Guru Granth Sahib is honoured as the living Guru. The passages on this page are offered for study, with that in mind.</p>
          <div className={c.txTableWrap}>
            <table className={c.txTable}>
              <thead><tr><th scope="col">Text</th><th scope="col">Translation we use</th><th scope="col">Status</th><th scope="col">Why</th></tr></thead>
              <tbody>
                {TEXTS.map((t) => (
                  <tr key={t.id}>
                    <th scope="row"><a href={`#text-${t.id}`}>{t.n}</a></th>
                    <td>{t.pd.status === "link" ? <>No free English yet · <a href={t.pd.url} target="_blank" rel="noopener">read about it</a></> : <a href={t.pd.url} target="_blank" rel="noopener">{t.pd.tr}, {t.pd.year}</a>}</td>
                    <td><span className={`${c.txShare} ${c[`s_${t.pd.status}`]}`}>{t.pd.status === "pd" ? "Free" : t.pd.status === "partial" ? "Partly free" : t.pd.status === "permission" ? "On terms" : "Link only"}</span></td>
                    <td>{t.pd.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>How the impact score is counted</h3>
          <ul className={c.txRules}>
            <li><b>Reach, up to 45.</b> People in communities that keep the text today, on a log scale from 10,000 to 2.5 billion. A text read only in study scores 0 here.</li>
            <li><b>Light passed on, up to 35.</b> Everything it lit on this timeline through sourced links, up to three steps on: traditions count eight, schools three, later texts two, practices one and a half, lives and places one, each step on a little less; on a log scale against the widest text. The same measure is used for lives, practices and temples.</li>
            <li><b>Years, up to 20.</b> Time since it was first composed, on a log scale to 4,500 years; half weight when no community keeps it today.</li>
          </ul>
          <p className={c.txFine}>Lamps follow the rule used for lives: one lamp for every 10,000 people who keep it. The rest of the timeline is open to read on <Link href={`${TIMELINE}/for-ai`}>For AI</Link>. If a date, a link or a number is wrong, tell us and we will correct it.</p>
        </section>
      </div>
    </SubShell>
  );
}

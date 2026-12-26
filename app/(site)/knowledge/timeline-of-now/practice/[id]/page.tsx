import type { Metadata } from "next";
import { fitTitle, fitDesc } from "@/lib/knowledge/seo";
import { DATA_UPDATED } from "@/lib/knowledge/dataset";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { laneOf } from "@/lib/knowledge/sages";
import { SAGES } from "@/lib/knowledge/atlas";
import { PRACTICE_INFO, PROBLEMS, SITES, TIMELINE, profileHref, practiceHref, practiceMore } from "@/lib/knowledge/now";
import Faq from "@/components/Faq";
import NetMark from "../../NetMark";
import ShareButton from "../../ShareButton";
import { VotePill } from "../../votes";
import IMAGES from "@/lib/knowledge/images.generated.json";
import { cardImage } from "@/lib/knowledge/postcard-links";
import Comments from "../../Comments";
import Closing from "../../Closing";
import InfluenceSlice from "../../[id]/InfluenceSlice";
import { yearOf } from "@/lib/knowledge/influence";
import k from "../../../knowledge.module.css";
import pi from "../pideas.module.css";
import { ideasOfPractice } from "@/lib/knowledge/ideas";

// One page per practice: the tradition in brief, what it is, how it is done,
// how it works in the tradition's own terms, time, pitfalls and sources.
// Ceremonies kept by elders are described, never given as do-it-yourself steps.

const SITE = "https://www.luxorrising.com";

type P = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.entries(PRACTICE_INFO).filter(([, p]) => p.deep).map(([id]) => ({ id }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params, p = PRACTICE_INFO[id];
  if (!p?.deep) return {};
  const ogTitle = `${p.n}: how it is practised, and how it works`, title = fitTitle(`${p.n}: how it is practised`);
  const m = practiceMore(id);
  const description = fitDesc(m?.summary || p.deep.what);
  return {
    title, description,
    alternates: { canonical: practiceHref(id) },
    openGraph: { type: "article", siteName: "Luxor Rising", title: ogTitle, description, url: practiceHref(id), images: [{ url: cardImage("practice", id), width: 1200, height: 630 }, ...(m?.image ? [{ url: m.image.src, alt: m.image.alt ?? p.n }] : [])] },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [cardImage("practice", id)] },
  };
}

export default async function PracticePage({ params }: P) {
  const { id } = await params, p = PRACTICE_INFO[id];
  if (!p?.deep) notFound();
  const d = p.deep, lane = laneOf(p.l);
  const rite = /do-it-yourself|historical rite|only within the community|authori[sz]ed teacher|empowerment/i.test(d.steps[0] ?? "");
  const teachers = p.teachers.map((t) => SAGES.find((x) => x.id === t)).filter(Boolean) as (typeof SAGES)[number][];
  const probs = PROBLEMS.filter((x) => x.approaches.some((a) => a.practice === id));
  const m = practiceMore(id);
  const srcs = [...(m?.src ?? []), ...d.src, ...p.src].filter((x, i, arr) => arr.findIndex((y) => y.u === x.u) === i);
  const steps = m?.session.length ? m.session : d.steps;
  const related = Object.entries(PRACTICE_INFO).filter(([k2, x]) => k2 !== id && x.l === p.l && x.deep).slice(0, 4);
  const IMG = IMAGES as { lives: Record<string, { src?: string }> };
  const faq = m?.faq ?? [];
  const toc = [
    { id: "outlook", n: rite ? "The ceremony and its aim" : "How and why" }, { id: "light", n: "Light passed on" },
    { id: "glance", n: "At a glance" }, m?.history.length ? { id: "history", n: "History" } : null, { id: "practice", n: rite ? "The ceremony" : "The practice" },
    { id: "works", n: "How it works" }, m?.variations.length ? { id: "forms", n: "Forms" } : null, m?.terms.length ? { id: "words", n: "Words" } : null,
    m?.places.length ? { id: "places", n: "Places" } : null, teachers.length ? { id: "teachers", n: "Teachers" } : null, faq.length ? { id: "faq", n: "Questions" } : null, { id: "sources", n: "Sources" },
  ].filter(Boolean) as { id: string; n: string }[];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Knowledge & research", item: `${SITE}/knowledge` },
        { "@type": "ListItem", position: 3, name: "Timeline of Now", item: `${SITE}${TIMELINE}` },
        { "@type": "ListItem", position: 4, name: "Practices", item: `${SITE}${TIMELINE}/practices` },
        { "@type": "ListItem", position: 5, name: p.n, item: `${SITE}${practiceHref(id)}` },
      ] },
      {
        "@type": "Article", "@id": `${SITE}${practiceHref(id)}#article`, headline: `${p.n}: how it is practised, and how it works`, inLanguage: "en", dateModified: DATA_UPDATED,
        about: { "@type": "Thing", name: p.n, ...(p.wiki ? { sameAs: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.wiki.replace(/ /g, "_"))}` } : {}) },
        isPartOf: { "@id": `${SITE}${TIMELINE}#page` }, publisher: { "@id": `${SITE}/#org` },
        citation: srcs.map((x) => ({ "@type": "CreativeWork", name: x.t, url: x.u })),
        ...(teachers.length ? { mentions: teachers.map((t) => ({ "@type": "Person", name: t.n, url: `${SITE}${profileHref(t.id)}` })) } : {}),
        ...(m?.summary ? { description: m.summary } : {}),
        ...(m?.image ? { image: { "@type": "ImageObject", url: m.image.src, ...(m.image.artist ? { creditText: m.image.artist } : {}), ...(m.image.licence ? { license: m.image.page } : {}) } } : {}),
      },
      ...(!rite ? [{ "@type": "HowTo", name: `How ${p.n} is practised`, step: steps.map((x, i) => ({ "@type": "HowToStep", position: i + 1, text: x })) }] : []),
      ...(faq.length ? [{ "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }] : []),
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />
      <header className={`${k.sageHero} ${k.pracHero}`}>
        <div className={`wrap ${k.pracHeroGrid}`}>
          <div>
            <nav className={k.crumbsL} aria-label="Breadcrumb">
              <Link href="/knowledge">Knowledge &amp; research</Link> <span aria-hidden="true">/</span> <Link href={TIMELINE}>Timeline of Now</Link> <span aria-hidden="true">/</span> <Link href={`${TIMELINE}/practices`}>Practices</Link>
            </nav>
            <p className={k.kicker}><i style={{ background: "#C9A063" }} />A practice{p.startLabel ? ` · ${p.startLabel}` : ""}</p>
            <h1>{p.n}</h1>
            <p className={k.sageWho}>{m?.summary || p.aim || p.s}</p>
            <ul className={k.pracChips}>
              {m?.facts.open ? <li><b>Who</b>{m.facts.open}</li> : null}
              {m?.facts.duration ? <li><b>Time</b>{m.facts.duration}</li> : d.time ? <li><b>Time</b>{d.time.split(/[.;]/)[0]}</li> : null}
              {m?.facts.where ? <li><b>Where</b>{m.facts.where}</li> : null}
            </ul>
          </div>
          <figure className={k.pracCard} style={{ ["--lane" as string]: lane.c }}>
            <div className={k.pracCardArt}>
              {m?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.image.src} alt={m.image.alt ?? p.n} referrerPolicy="no-referrer" width={720} height={540} />
              ) : <span className={k.pracCardBg} aria-hidden="true" />}
              <NetMark name={p.n} accent={lane.c} className={k.pracCardNet} />
              <div className={k.pracCardText}>
                <span>A practice{m?.facts.origin ? "" : p.startLabel ? ` · ${p.startLabel.split(/[;,]/)[0]}` : ""}</span>
                <b>{p.n}</b>
                {m?.quotes[0] && m.quotes[0].t.length < 150 ? <><q>{m.quotes[0].t}</q><small>{m.quotes[0].by}</small></> : p.aim ? <q>{p.aim}</q> : null}
              </div>
            </div>
            <figcaption>
              <div className={k.pracCardActs}>
                <VotePill id={id} name={p.n} kind="practice" dark />
                <ShareButton kind="practice" id={id} name={p.n} path={practiceHref(id)} dark />
              </div>
              {m?.image ? <small>Image: {m.image.artist ? `${m.image.artist}, ` : ""}{m.image.licence ?? ""} · <a href={m.image.page} target="_blank" rel="noopener">Wikimedia Commons</a></small> : null}
            </figcaption>
          </figure>
        </div>
      </header>
      <nav className={k.toc} aria-label="On this page"><div className="wrap">{toc.map((t) => <a key={t.id} href={`#${t.id}`}>{t.n}</a>)}</div></nav>
      <main>
        <section id="outlook" className={k.outlookTop}>
          <div className={`wrap ${k.outlookGrid}`}>
            <article>
              <p className={k.outLabel}>{rite ? "How the ceremony unfolds" : "How it is done"}</p>
              <p className={k.outText}>{rite ? d.what : steps.slice(0, 2).join(" ")}</p>
              {d.time ? <p className={k.tpNote}>Time: {d.time.split(/[.;]/)[0]}.</p> : null}
            </article>
            <article>
              <p className={k.outLabel}>What it is for</p>
              <p className={k.outText}>{p.aim || d.mechanism.split(/(?<=\.)\s/)[0]}</p>
              <p className={k.tpNote}>As those who keep it describe it; not a medical or psychological claim.</p>
              {ideasOfPractice(id).length ? (
                <div className={pi.keeps}>
                  <h3>The first ideas it keeps</h3>
                  <ul>{ideasOfPractice(id).map((i) => <li key={i.k}><i aria-hidden="true" /><Link href={`${TIMELINE}/ideas#idea-${i.k}`}>{i.n}</Link><span>{i.line}</span></li>)}</ul>
                </div>
              ) : null}
            </article>
          </div>
        </section>
        <InfluenceSlice node={`prac:${id}`} name={p.n} from={yearOf(`prac:${id}`)} href={practiceHref(id)} />
        <div className={k.pracMain}><div className={`wrap ${k.pracLayout}`}>
          <div className={k.pracBody}>
            <section id="glance">
              <h2>At a glance</h2>
              <dl className={k.glance}>
                {m?.facts.origin ? <div><dt>Began</dt><dd>{m.facts.origin}</dd></div> : p.startLabel ? <div><dt>Began</dt><dd>{p.startLabel}</dd></div> : null}
                <div><dt>Kept by</dt><dd>{lane.n}</dd></div>
                {m?.facts.texts?.length ? <div><dt>Key texts</dt><dd>{m.facts.texts.join(" · ")}</dd></div> : null}
                {m?.facts.posture ? <div><dt>Body and breath</dt><dd>{m.facts.posture}</dd></div> : null}
                {m?.facts.open ? <div><dt>Open to</dt><dd>{m.facts.open}</dd></div> : null}
                {p.aim ? <div><dt>What it is for</dt><dd>{p.aim}</dd></div> : null}
              </dl>
              <p>{d.what}</p>
            </section>
            {m?.history.length ? <section id="history"><h2>History</h2><p className={k.lede}>{d.tradition}</p>{m.history.map((x, i) => <p key={i}>{x}</p>)}</section> : <section><h2>The tradition in brief</h2><p>{d.tradition}</p></section>}
            <section id="practice"><h2>{rite ? "How the ceremony unfolds" : "How it is done"}</h2><ol className={k.pracSteps}>{steps.map((x, i) => <li key={i}>{x}</li>)}</ol>{d.time ? <p className={k.pracTime}><b>Time.</b> {d.time}</p> : null}</section>
            <section id="works"><h2>How it works, in the tradition&apos;s own terms</h2><p>{d.mechanism}</p></section>
            {d.pitfalls.length ? <section><h2>Where people go wrong</h2><ul className={k.pracPits}>{d.pitfalls.map((x, i) => <li key={i}>{x}</li>)}</ul></section> : null}
            {m?.variations.length ? <section id="forms"><h2>Forms and schools</h2><div className={k.formGrid}>{m.variations.map((x) => <article key={x.n}><b>{x.n}</b>{x.school ? <small>{x.school}</small> : null}<p>{x.line}</p></article>)}</div></section> : null}
            {m?.quotes.length ? <section className={k.pracWords}>{m.quotes.map((q) => <figure key={q.t} className={k.quoteFigL}><blockquote cite={q.u}><p>“{q.t}”</p></blockquote><figcaption>{q.by} · <a href={q.u} target="_blank" rel="noopener">{q.src}</a></figcaption></figure>)}</section> : null}
            {m?.terms.length ? <section id="words"><h2>Words of the practice</h2><dl className={k.terms}>{m.terms.map((x) => <div key={x.t}><dt>{x.t}</dt><dd>{x.d}</dd></div>)}</dl></section> : null}
            {m?.places.length ? <section id="places"><h2>Where it is practised</h2><ul className={k.placeCards}>{m.places.map((x) => { const st = x.site ? SITES.find((y) => y.id === x.site) : undefined; return <li key={x.n}>{st ? <Link href={`${TIMELINE}/temples/${st.id}`}><b>{x.n}</b></Link> : <b>{x.n}</b>}{x.country ? <small>{x.country}</small> : null}{x.line ? <span>{x.line}</span> : null}</li>; })}</ul></section> : null}
            {teachers.length ? <section id="teachers"><h2>Taught by</h2><ul className={k.teacherCards}>{teachers.map((t) => { const im = IMG.lives[t.id]; return <li key={t.id}><Link href={profileHref(t.id)}>{im?.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={im.src} alt="" width={48} height={48} loading="lazy" referrerPolicy="no-referrer" />) : <span aria-hidden="true">{t.n.charAt(0)}</span>}<b>{t.n}</b><small>{t.b < 0 ? `${-t.b} BC` : t.b}</small></Link></li>; })}</ul>{p.living.length ? <p className={k.muted}>Living teachers: {p.living.join(", ")}</p> : null}</section> : null}
            {probs.length ? <section><h2>What people bring to it</h2><p>{probs.map((x, i) => <span key={x.k}>{i ? " · " : ""}<Link href={`${TIMELINE}/practices#problem-${x.k}`}>{x.n}</Link></span>)}</p></section> : null}
            <section id="words"><Comments kind="practice" id={id} name={p.n} /></section>
            {faq.length ? <section id="faq"><h2>Questions</h2><Faq items={faq} /></section> : null}
            <p className={k.pracNote}>How the tradition describes this practice and what it is for. It is not medical or psychological treatment; practices that a tradition keeps for initiates or elders are described here, not taught.</p>
            <section id="sources"><h2>Sources</h2><ul className={k.pracSrc}>{srcs.map((x) => <li key={x.u}><a href={x.u} target="_blank" rel="noopener">{x.t}</a></li>)}</ul><p className={k.updated}>Updated <time dateTime={DATA_UPDATED}>{new Date(DATA_UPDATED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time> · Part of the <Link href={TIMELINE}>Timeline of Now</Link> by Luxor Rising</p></section>
          </div>
          <aside className={k.pracAside}>
            <div>
              <p className={k.outLabel}>Share it</p>
              <Link href={`${TIMELINE}/card/practice/${id}`} className={k.postcardLink}>Send this practice as a postcard →</Link>
            </div>
            {related.length ? <div><p className={k.outLabel}>Related practices</p><ul>{related.map(([rid, r]) => <li key={rid}><Link href={practiceHref(rid)}>{r.n}</Link></li>)}</ul></div> : null}
            <div><p className={k.outLabel}>All practices</p><Link href={`${TIMELINE}/practices`}>By what you carry →</Link></div>
          </aside>
        </div></div>
        <Closing />
      </main>
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

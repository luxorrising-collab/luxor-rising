import type { Metadata } from "next";
import { fitTitle, fitDesc } from "@/lib/knowledge/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import Faq from "@/components/Faq";
import ShareButton from "../ShareButton";
import { experienceHref } from "@/lib/public-slug";
import { PLACES, UPDATED, lifeDates, laneOf, wikiUrl } from "@/lib/knowledge/sages";
import { SAGES, sageById, byBirth, kindred, contemporariesOf } from "@/lib/knowledge/atlas";
import { ideaOf } from "@/lib/knowledge/ideas";
import IMAGES from "@/lib/knowledge/images.generated.json";
import OUT from "@/lib/knowledge/outlooks.generated.json";
import { PROFILES, TIERS, SITES, SCHOOLS, QID, TIMELINE, alsoOf, recognisedBy, recognises, PRACTICE_INFO, practiceHref, factsOf, connectionsOf, connectionCount, heroOf, SITES as ALL_SITES, profileHref } from "@/lib/knowledge/now";
import { LANES } from "@/lib/knowledge/sages";
import { VotePill } from "../votes";
import { cardImage } from "@/lib/knowledge/postcard-links";
import Comments from "../Comments";
import Closing from "../Closing";
import InfluenceSlice from "./InfluenceSlice";
import { practicesOf, practiceLinksOf } from "@/lib/knowledge/influence";
import k from "../../knowledge.module.css";

// One page per life on the Timeline of Now: their story, the outlook on
// creation and life, estimated impact, works, first ideas, the places and
// temples that keep their memory, schools, sources, and an upvote.

const SITE = "https://www.luxorrising.com";
// The eyebrow says where and when, never which religion: no life belongs to one tradition.
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const centuryOf = (y: number) => (y < 0 ? `${ord(Math.ceil(-y / 100))} century BC` : `${ord(Math.floor(y / 100) + 1)} century`);
const BASE = TIMELINE;
type Img = { src?: string; page?: string; artist?: string; licence?: string; article?: string };
const IMG = IMAGES as { lives: Record<string, Img> };
const SRC = OUT as Record<string, { src?: string[] }>;

export const dynamicParams = false;
export function generateStaticParams() {
  return SAGES.map((s) => ({ id: s.id }));
}

const relation = (b: number, d: number, isJesus: boolean) => {
  if (isJesus) return "The centre of this timeline";
  if (b <= 33 && d >= -5) return "Alive in the lifetime of Christ";
  const mid = (b + d) / 2, n = Math.round(Math.abs(mid) / 10) * 10;
  return `About ${n.toLocaleString("en-US")} years ${mid < 0 ? "before" : "after"} Christ`;
};
const firstSentence = (t: string) => (t.match(/^.*?[.;](\s|$)/)?.[0] ?? t).trim().replace(/;$/, ".");

/** ISO 8601 year (BC years as negative, four digits), as schema.org dates expect */
const isoYear = (y: number) => (y < 0 ? `-${String(-y).padStart(4, "0")}` : String(y).padStart(4, "0"));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const s = sageById(id);
  if (!s) return {};
  const title = fitTitle(`${s.n}: life, teaching and impact`), ogTitle = `${s.n}: life, outlook on creation, and impact`;
  const h = heroOf(id);
  const desc = (h ? `${s.n} (${lifeDates(s)}), ${laneOf(s.l).n}. ${h.hero}` : `${s.n} (${lifeDates(s)}), ${laneOf(s.l).n}. ${firstSentence(s.cr || s.w)} ${firstSentence(s.ol || s.s)}`).slice(0, 400);
  const description = fitDesc(desc);
  return {
    title,
    description,
    alternates: { canonical: `${BASE}/${id}` },
    openGraph: { type: "profile", siteName: "Luxor Rising", title: ogTitle, description, url: `${BASE}/${id}`, images: [{ url: cardImage("life", id), width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [cardImage("life", id)] },
  };
}

const QS = [
  { k: "source", n: "Where all things come from" },
  { k: "self", n: "What a person is" },
  { k: "way", n: "How to live" },
  { k: "death", n: "What death is" },
] as const;

export default async function SagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = sageById(id);
  if (!s) notFound();
  const hero = heroOf(id);
  const lane = laneOf(s.l), im = IMG.lives[id], wiki = s.wiki === "-" ? "" : wikiUrl(im?.article ?? s.wiki ?? s.n);
  const i = byBirth.indexOf(s), prev = byBirth[i - 1], next = byBirth[i + 1];
  const kin = kindred(s, 6), contemp = contemporariesOf(s).slice(0, 12);
  const places = (s.at ?? []).map((a) => ({ id: a, p: PLACES[a] })).filter((x) => x.p);
  const visits = places.filter((x) => x.p.exp || x.p.near);
  const isJesus = s.n === "Jesus of Nazareth";
  const exact = s.k === 0;
  const pr = PROFILES[id], imp = pr?.impact, tier = imp ? TIERS.find((t) => t.k === imp.tier) : undefined;
  const sites = SITES.filter((x) => x.lives.includes(id));
  const schools = SCHOOLS.filter((x) => x.lives.includes(id) || x.founders.includes(id));
  const qid = QID[id];
  const fx = factsOf(id), cn = connectionsOf(id), cc = connectionCount(cn);
  const fmtN = (n: number) => n >= 1e9 ? `${(n / 1e9).toFixed(1).replace(/\.0$/, "")} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "")} million` : n >= 1e3 ? `${Math.round(n / 1e3)} thousand` : String(n);
  const toc = [
    { id: "outlook", n: "Creation and life" },
    ...(hero ? [{ id: "teaching", n: "Teaching" }] : []),
    { id: "light", n: "Light passed on" },
    { id: "glance", n: "At a glance" },
    pr?.bio?.length ? { id: "life", n: "Life" } : null,
    fx?.quotes.length ? { id: "words", n: "In their words" } : null,
    fx?.teachings.length ? { id: "teachings", n: "Teachings" } : null,
    { id: "ideas", n: "Ideas and practice" },
    { id: "connections", n: "Connections" },
    places.length || cn.sites.length ? { id: "places", n: "Places" } : null,
    { id: "your-words", n: "Your words" },
    { id: "brief", n: "In brief" },
    { id: "sources", n: "Sources" },
  ].filter(Boolean) as { id: string; n: string }[];
  const sources = [...new Set([...(SRC[id]?.src ?? []), ...(pr?.src ?? []).map((x) => x.u), ...(imp?.src ?? []).map((x) => x.u), ...(fx?.src ?? []).map((x) => x.u), ...(fx?.quotes ?? []).map((x) => x.u)])];
  const srcTitle = new Map([...(pr?.src ?? []), ...(imp?.src ?? []), ...(fx?.src ?? []), ...(fx?.quotes ?? []).map((q) => ({ u: q.u, t: q.src }))].map((x) => [x.u, x.t]));

  const faq = [
    s.cr ? { q: `How did ${s.n} understand creation?`, a: s.cr } : null,
    s.ol ? { q: `What was ${s.n}'s outlook on life?`, a: s.ol } : null,
    fx?.knownFor.length ? { q: `What is ${s.n} known for?`, a: fx.knownFor.join(" ") } : null,
    hero?.teachings.length ? { q: `What did ${s.n} teach?`, a: hero.teachings.join(" ") } : fx?.teachings.length ? { q: `What did ${s.n} teach?`, a: fx.teachings.join(" ") } : null,
    hero?.questions.death ? { q: `What did ${s.n} hold about death?`, a: hero.questions.death } : null,
    hero?.questions.way ? { q: `How did ${s.n} say one should live?`, a: hero.questions.way } : null,
    fx?.quotes.length ? { q: `What is a well-known saying of ${s.n}?`, a: `“${fx.quotes[0].t}” (${fx.quotes[0].src})` } : null,
    { q: `Where was ${s.n}'s influence felt?`, a: s.m },
    imp ? { q: `How many people did ${s.n} reach?`, a: `Estimated: ${imp.reach}. ${imp.basis}` } : null,
    places.length ? { q: `Which places keep the memory of ${s.n}?`, a: `${places.map((x) => `${x.p.n} (${x.p.country})`).join(", ")}.${visits.length ? ` ${visits.map((x) => x.p.exp ? x.p.n : x.p.near!.label).join(" and ")} can be part of a private day with Luxor Rising.` : ""}` } : null,
  ].filter(Boolean) as { q: string; a: string }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Knowledge & research", item: `${SITE}/knowledge` },
          { "@type": "ListItem", position: 3, name: "Timeline of Now", item: `${SITE}${BASE}` },
          { "@type": "ListItem", position: 4, name: "Lives", item: `${SITE}${BASE}/lives` },
          { "@type": "ListItem", position: 5, name: s.n, item: `${SITE}${BASE}/${id}` },
        ],
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE}${BASE}/${id}#page`,
        url: `${SITE}${BASE}/${id}`,
        name: `${s.n}: life, outlook and impact`,
        inLanguage: "en",
        dateModified: UPDATED,
        isPartOf: { "@id": `${SITE}${BASE}#page` },
        publisher: { "@id": `${SITE}/#org` },
        mainEntity: {
          "@type": "Person",
          "@id": `${SITE}${BASE}/${id}#person`,
          name: s.n,
          ...(alsoOf(id).length ? { alternateName: [...new Set(alsoOf(id).map((a) => a.as))] } : {}),
          description: s.s,
          ...(pr?.bio?.length ? { disambiguatingDescription: pr.bio[0].slice(0, 300) } : {}),
          ...(exact ? { birthDate: isoYear(s.b), ...(s.k !== 3 ? { deathDate: isoYear(s.d) } : {}) } : {}),
          ...(s.f ? { gender: "Female" } : {}),
          ...(im?.src ? { image: im.src } : {}),
          sameAs: [...(wiki ? [wiki] : []), ...(qid ? [`https://www.wikidata.org/wiki/${qid}`] : [])],
          ...(pr?.works?.length ? { subjectOf: pr.works.slice(0, 6).map((w) => ({ "@type": "CreativeWork", name: w.n, ...(w.y ? { dateCreated: w.y } : {}) })) } : {}),
          knowsAbout: s.ideas.map((x) => ideaOf(x).n),
          ...(fx?.knownFor.length ? { description: `${s.s} ${fx.knownFor[0]}` } : {}),
          ...(places.length ? { homeLocation: places.slice(0, 2).map((x) => ({ "@type": "Place", name: x.p.n, address: { "@type": "PostalAddress", addressCountry: x.p.country } })) } : {}),
        },
      },
      ...(fx?.quotes ?? []).map((q) => ({ "@type": "Quotation", text: q.t, creator: { "@id": `${SITE}${BASE}/${id}#person` }, isBasedOn: q.u, citation: q.src })),
      { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />

      <header className={k.sageHero}>
        <div className={`wrap ${k.sageHeroGrid}`}>
          <div className={k.sageFrame}>
            {im?.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={im.src} alt={`${s.n}, from Wikimedia Commons`} width={360} height={360} referrerPolicy="no-referrer" />
            ) : (<span aria-hidden="true">{s.n.replace(/^The /, "").charAt(0)}</span>)}
          </div>
          <div>
            <nav className={k.crumbsL} aria-label="Breadcrumb">
              <Link href="/knowledge">Knowledge &amp; research</Link> <span aria-hidden="true">/</span> <Link href={BASE}>Timeline of Now</Link>
            </nav>
            <p className={k.kicker}><i style={{ background: "#E5C98A" }} />{s.p}{" · "}{centuryOf(Math.round((s.b + Math.min(s.d, 2026)) / 2))}</p>
            <h1>{s.n}</h1>
            <p className={k.sageDates}>{lifeDates(s)} · {s.p}</p>
            <p className={k.sageWho}>{hero?.hero ?? s.s}</p>
            <p className={k.sageRel}>{relation(s.b, s.d, isJesus)}</p>
            {alsoOf(id).length ? (
              <p className={k.sageAlso}>Honoured in {alsoOf(id).length + 1} traditions: {lane.n}{alsoOf(id).map((a) => <span key={a.lane + a.as}>, {LANES.find((l) => l.k === a.lane)?.n} <em>as {a.as}</em></span>)}. No one tradition owns this life.</p>
            ) : null}
            <div className={k.sageVote}><VotePill id={id} name={s.n} url={`${BASE}/${id}`} weight={imp ? [0, 0.5, 0.8, 1.3, 2, 3][imp.tier] : 1} dark /><ShareButton kind="life" id={id} name={s.n} path={`${BASE}/${id}`} dark /></div>
          </div>
        </div>
      </header>

      <nav className={k.toc} aria-label="On this page"><div className="wrap">{toc.map((t) => <a key={t.id} href={`#${t.id}`}>{t.n}</a>)}</div></nav>

      <main>
        <section id="outlook" className={k.outlookTop}>
          <div className={`wrap ${k.outlookGrid}`}>
            <article>
              <p className={k.outLabel}>How they saw creation</p>
              <p className={k.outText}>{s.cr || s.w}</p>
            </article>
            {s.ol ? (
              <article>
                <p className={k.outLabel}>Their outlook on life</p>
                <p className={k.outText}>{s.ol}</p>
              </article>
            ) : null}
          </div>
        </section>

        {hero ? (
          <section id="teaching" className={k.heroSec}>
            <div className={`wrap ${k.heroGrid}`}>
              <div className={k.heroTeach}>
                <span className="eyebrow">What {s.n.replace(/^The /, "the ")} taught</span>
                <ol>{hero.teachings.map((t) => <li key={t}>{t}</li>)}</ol>
              </div>
              <div className={k.heroQs}>
                <span className="eyebrow">How they saw reality</span>
                <dl>
                  {QS.filter((q) => hero.questions[q.k]).map((q) => (
                    <div key={q.k}><dt>{q.n}</dt><dd>{hero.questions[q.k]}</dd></div>
                  ))}
                </dl>
              </div>
              {hero.influence.length || hero.sites.length ? (
                <div className={k.heroLinks}>
                  {hero.influence.length ? (
                    <>
                      <span className="eyebrow">Who shaped whom</span>
                      <ul>{hero.influence.map((x) => { const o = SAGES.find((y) => y.id === x.id); return o ? <li key={x.id + x.dir}><small>{x.dir}</small> <Link href={profileHref(o.id)}>{o.n}</Link><span>{x.how} <a href={x.src.u} target="_blank" rel="noopener" aria-label={`Source: ${x.src.t}`}>source</a></span></li> : null; })}</ul>
                    </>
                  ) : null}
                  {hero.sites.length ? (
                    <>
                      <span className="eyebrow">Sacred places</span>
                      <ul>{hero.sites.map((x) => { const t = ALL_SITES.find((y) => y.id === x.id); return t ? <li key={x.id}><small>{x.how}</small> <Link href={`${BASE}/temples/${t.id}`}>{t.n}</Link><span>{x.line} <a href={x.src.u} target="_blank" rel="noopener" aria-label={`Source: ${x.src.t}`}>source</a></span></li> : null; })}</ul>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        <InfluenceSlice id={id} />

        <section id="glance" className={k.glanceSec}>
          <div className={`wrap ${k.glanceGrid}`}>
            <dl className={k.glance}>
              <div><dt>Lived</dt><dd>{lifeDates(s)}</dd></div>
              <div><dt>Tradition</dt><dd>{lane.n}{alsoOf(id).length ? `, also ${alsoOf(id).map((a) => LANES.find((l) => l.k === a.lane)?.n).join(", ")}` : ""}</dd></div>
              <div><dt>Where</dt><dd>{s.p}</dd></div>
              {imp ? <div><dt>Reach today</dt><dd>{imp.n ? `≈ ${fmtN(imp.n)} people (est.)` : tier?.n}</dd></div> : null}
              <div><dt>Connections</dt><dd><a href="#connections">{[cc.lives && `${cc.lives} ${cc.lives === 1 ? "life" : "lives"}`, cc.sites && `${cc.sites} ${cc.sites === 1 ? "temple" : "temples"}`, cc.schools && `${cc.schools} ${cc.schools === 1 ? "school" : "schools"}`, cc.practices && `${cc.practices} ${cc.practices === 1 ? "practice" : "practices"}`].filter(Boolean).join(" · ") || "on the timeline"}</a></dd></div>
            </dl>
            {fx?.knownFor.length ? (
              <div className={k.knownFor}>
                <h2>Known for</h2>
                <ul>{fx.knownFor.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ) : null}
          </div>
        </section>

        {pr?.bio?.length || imp ? (
          <section id="life" className={k.storySec}>
            <div className={`wrap ${k.storyGrid}`}>
              {pr?.bio?.length ? (
                <article className={k.story}>
                  <h2>Their life</h2>
                  {pr.bio.map((p, j) => <p key={j}>{p}</p>)}
                  {pr.saying && !fx?.quotes.length ? <blockquote className={k.saying}><p>{pr.saying.t}</p><cite>{pr.saying.src}</cite></blockquote> : null}
                </article>
              ) : null}
              <aside className={k.impactBox}>
                {imp && tier ? (
                  <>
                    <p className={k.outLabel}>Estimated impact</p>
                    <p className={k.impTier}><span aria-hidden="true">{"●".repeat(tier.k)}<i>{"●".repeat(5 - tier.k)}</i></span>{tier.n}</p>
                    <p className={k.impReach}>{imp.reach}</p>
                    <p className={k.impBasis}>{imp.basis}</p>
                    <p className={k.impSrc}>{imp.src.map((x, j) => <a key={x.u} href={x.u} target="_blank" rel="noopener">{j ? " · " : ""}{x.t}</a>)}</p>
                  </>
                ) : null}
                {pr?.works?.length ? (
                  <>
                    <p className={k.outLabel}>Works and teachings</p>
                    <ul className={k.worksList}>{pr.works.map((w) => <li key={w.n}><b>{w.n}</b>{w.y ? <span> · {w.y}</span> : null}{w.note ? <small>{w.note}</small> : null}</li>)}</ul>
                  </>
                ) : null}
              </aside>
            </div>
          </section>
        ) : null}

        {fx?.quotes.length || fx?.teachings.length ? (
          <section className={k.wordsSec}>
            <div className={`wrap ${k.wordsGrid}`}>
              {fx.quotes.length ? (
                <div id="words">
                  <p className={k.outLabel}>In their own words</p>
                  {fx.quotes.map((q) => (
                    <figure key={q.t} className={k.quoteFig}>
                      <blockquote cite={q.u}><p>“{q.t}”</p></blockquote>
                      <figcaption><a href={q.u} target="_blank" rel="noopener">{q.src}</a></figcaption>
                    </figure>
                  ))}
                  {fx.misattributed ? <p className={k.misattr}><b>Often attributed, not theirs:</b> {fx.misattributed}</p> : null}
                </div>
              ) : null}
              {fx.teachings.length ? (
                <div id="teachings">
                  <p className={k.outLabel}>What {s.n.replace(/^The /, "")} taught</p>
                  <ol className={k.teachList}>{fx.teachings.map((x) => <li key={x}>{x}</li>)}</ol>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {recognisedBy(id).length || recognises(id).length || alsoOf(id).length ? (
          <section className={k.recogSec}>
            <div className={`wrap ${k.recogGrid}`}>
              {alsoOf(id).length ? (
                <article>
                  <p className={k.outLabel}>Honoured in more than one tradition</p>
                  <ul className={k.recogList}>{alsoOf(id).map((a) => <li key={a.lane + a.as}><b>{LANES.find((l) => l.k === a.lane)?.n}: {a.as}</b><span>{a.role}</span>{a.src ? <a href={a.src.u} target="_blank" rel="noopener">{a.src.t}</a> : null}</li>)}</ul>
                </article>
              ) : null}
              {recognisedBy(id).length ? (
                <article>
                  <p className={k.outLabel}>Recognised by others on the timeline</p>
                  <ul className={k.recogList}>{recognisedBy(id).map((r) => <li key={r.by}><Link href={`${BASE}/${r.by}`}>{sageById(r.by)?.n}</Link><span>{r.how}{r.year ? ` (${r.year < 0 ? `${-r.year} BC` : r.year})` : ""}</span>{r.src ? <a href={r.src.u} target="_blank" rel="noopener">{r.src.t}</a> : null}</li>)}</ul>
                </article>
              ) : null}
              {recognises(id).length ? (
                <article>
                  <p className={k.outLabel}>Whom they recognised</p>
                  <ul className={k.recogList}>{recognises(id).map((r) => <li key={r.of}><Link href={`${BASE}/${r.of}`}>{sageById(r.of)?.n}</Link><span>{r.how}{r.year ? ` (${r.year < 0 ? `${-r.year} BC` : r.year})` : ""}</span>{r.src ? <a href={r.src.u} target="_blank" rel="noopener">{r.src.t}</a> : null}</li>)}</ul>
                </article>
              ) : null}
            </div>
          </section>
        ) : null}

        <section id="ideas" className={k.outlookSec}>
          <div className={`wrap ${k.sageFacts}`}>
            {s.ideas.length ? (
              <div>
                <h2>First ideas</h2>
                <ul className={k.ideaTags}>
                  {s.ideas.map((x) => (<li key={x}><Link href={`${BASE}/ideas#idea-${x}`}><b>{ideaOf(x).n}</b><span>{ideaOf(x).line}</span></Link></li>))}
                </ul>
              </div>
            ) : null}
            <div>
              <h2>Where their influence was felt</h2>
              <p>{s.m}</p>
              {schools.length ? (<><h2>Schools and movements</h2><p>{schools.map((x, j) => (<span key={x.id}>{j ? " · " : ""}<Link href={`${BASE}/traditions#school-${x.id}`}>{x.n}</Link></span>))}</p></>) : null}
              {practicesOf(id).length ? (<><h2>Practice</h2><ul className={k.pracList}>{practicesOf(id).map((t) => { const pl = practiceLinksOf(id).find((x) => x.practice === t); return (<li key={t}><Link href={PRACTICE_INFO[t]?.deep ? practiceHref(t) : `${BASE}/practices#practice-${t}`}>{PRACTICE_INFO[t].n}</Link>{pl ? <> <small>{pl.how}</small> <span>{pl.line}{pl.src ? <> <a href={pl.src.u} target="_blank" rel="noopener" aria-label={`Source: ${pl.src.t}`}>source</a></> : null}</span></> : null}</li>); })}</ul></>) : null}
              {s.k === 2 ? <p className={k.hedge}>These dates are uncertain, traditional or legendary; scholars disagree.</p> : s.k === 1 ? <p className={k.hedge}>Dates marked c. are approximate.</p> : null}
            </div>
          </div>
        </section>

        {places.length || sites.length ? (
          <section id="places" className={k.sagePlaces}>
            <div className="wrap">
              <span className="eyebrow">Places and temples</span>
              <h2 className="display">Where {s.n} is <em>remembered</em></h2>
              <ul className={k.placeList}>
                {places.map(({ id: pid, p }) => (
                  <li key={pid}>
                    <Link href={`${BASE}#map`}><b>{p.n}</b><span>{p.kind} · {p.country}</span></Link>
                  </li>
                ))}
              </ul>
              {sites.length ? (
                <ul className={k.placeList}>
                  {sites.map((x) => (<li key={x.id}><Link href={`${BASE}/temples/${x.id}`}><b>{x.n}</b><span>{x.kind} · {x.country} · {x.builtLabel}</span></Link></li>))}
                </ul>
              ) : null}
              {visits.length ? (
                <p className={k.quiet}>Visit with Luxor Rising: {visits.map(({ id: pid, p }, j) => (<span key={pid}>{j ? " · " : ""}<Link href={experienceHref(p.exp ?? p.near!.exp)}>{p.exp ? p.n : `${p.near!.label}, near ${p.n}`}</Link></span>))}</p>
              ) : null}
            </div>
          </section>
        ) : null}

        <section id="connections" className={k.kinSec}>
          <div className="wrap">
            <span className="eyebrow">Connections</span>
            <h2 className="display">How {s.n} is <em>connected</em></h2>
            <p className={k.sectionLead}>Every thread from this life on the timeline: people who recognised them or whom they recognised, people remembered at the same places, who saw creation and life the same way, and the temples, schools and practices that keep their memory.</p>
            <div className={k.connGrid}>
              {cn.samePlace.length ? <div><h3>At the same places</h3><ul>{cn.samePlace.map((x) => <li key={x.id}><Link href={`${BASE}/${x.id}`}>{sageById(x.id)?.n}</Link><small>{PLACES[x.place]?.n}</small></li>)}</ul></div> : null}
              {cn.sites.length ? <div><h3>Temples and sacred sites</h3><ul>{cn.sites.map((x) => <li key={x.id}><Link href={`${BASE}/temples/${x.id}`}>{x.n}</Link><small>{x.country} · {x.builtLabel}</small></li>)}</ul></div> : null}
              {cn.schools.length ? <div><h3>Schools and movements</h3><ul>{cn.schools.map((x) => <li key={x.id}><Link href={`${BASE}/traditions#school-${x.id}`}>{x.n}</Link><small>{x.startLabel}</small></li>)}</ul></div> : null}
              {cn.practices.length ? <div><h3>Practices</h3><ul>{cn.practices.map((p) => <li key={p}><Link href={PRACTICE_INFO[p]?.deep ? practiceHref(p) : `${BASE}/practices#practice-${p}`}>{PRACTICE_INFO[p]?.n}</Link></li>)}</ul></div> : null}
              {cn.sameTime.length ? <div><h3>Same tradition, same time</h3><ul>{cn.sameTime.map((x) => <li key={x}><Link href={`${BASE}/${x}`}>{sageById(x)?.n}</Link><small>{sageById(x) ? lifeDates(sageById(x)!) : ""}</small></li>)}</ul></div> : null}
            </div>
          </div>
          <div className={`wrap ${k.kinGrid}`}>
            {kin.length ? (
              <div>
                <h2>Who saw it the same way</h2>
                <ul className={k.kinList}>
                  {kin.map((o) => (<li key={o.id}><Link href={`${BASE}/${o.id}`}><i style={{ background: laneOf(o.l).c }} /><b>{o.n}</b><span>{lifeDates(o)} · {laneOf(o.l).n}</span></Link></li>))}
                </ul>
              </div>
            ) : null}
            {contemp.length ? (
              <div>
                <h2>Alive at the same time</h2>
                <ul className={k.kinList}>
                  {contemp.map((o) => (<li key={o.id}><Link href={`${BASE}/${o.id}`}><i style={{ background: laneOf(o.l).c }} /><b>{o.n}</b><span>{lifeDates(o)}</span></Link></li>))}
                </ul>
              </div>
            ) : null}
          </div>
          <div className={`wrap ${k.sageNav}`}>
            {prev ? <Link href={`${BASE}/${prev.id}`}>← {prev.n}</Link> : <span />}
            <Link className="btn btn-primary" href={`${BASE}?life=${id}#timeline`}>See {s.n.replace(/^The /, "")} and every connection on the timeline</Link>
            {next ? <Link href={`${BASE}/${next.id}`}>{next.n} →</Link> : <span />}
          </div>
        </section>

        <section className={k.quietBand}>
          <div className="wrap">
            <p className={k.quiet}>To stand in the temples of beginnings at Luxor: <Link href={experienceHref("reset-your-age")}>Reset Your Age</Link>, a private day, or <Link href="/concierge-day">design your own day</Link>.</p>
          </div>
        </section>

        <section id="your-words" className={k.cmSec}>
          <div className="wrap"><Comments kind="life" id={id} name={s.n} /></div>
        </section>

        <section id="brief" className={k.faqSec}>
          <div className={`wrap ${k.sideHead}`}>
            <div>
              <span className="eyebrow">In brief</span>
              <h2 className="display">{s.n} <em>in brief</em></h2>
            </div>
            <div><Faq items={faq} /></div>
          </div>
        </section>

        <section id="sources" className={k.sources}>
          <div className={`wrap ${k.sideHead}`}>
            <h2 className="display">Sources</h2>
            <div>
            <p>
              {wiki ? <a href={wiki} target="_blank" rel="noopener">Wikipedia: {s.n}</a> : null}
              {qid ? <> · <a href={`https://www.wikidata.org/wiki/${qid}`} target="_blank" rel="noopener">Wikidata</a></> : null}
              {sources.filter((u) => u !== wiki).map((u) => (<span key={u}> · <a href={u} target="_blank" rel="noopener">{srcTitle.get(u) ?? new URL(u).hostname.replace(/^www\./, "")}</a></span>))}
            </p>
            <p>Each life is here because its own tradition remembers it as holy, awakened or wise; this is not a judgement between traditions. Outlooks are paraphrased in plain words; impact figures are estimates, labelled with their source.{im?.src ? <> Portrait: {im.artist}, {im.licence}, <a href={im.page} target="_blank" rel="noopener">Wikimedia Commons</a>.</> : null}</p>
            <p className={k.updated}>Updated <time dateTime={UPDATED}>24 December 2026</time> · <Link href={BASE}>Back to the Timeline of Now</Link></p>
            </div>
          </div>
        </section>
        <Closing />
      </main>

      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

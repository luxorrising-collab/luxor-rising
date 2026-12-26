import type { Metadata } from "next";
import { fitTitle, fitDesc } from "@/lib/knowledge/seo";
import { DATA_UPDATED } from "@/lib/knowledge/dataset";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import Faq from "@/components/Faq";
import { LANES, PLACES, wikiUrl } from "@/lib/knowledge/sages";
import { SAGES } from "@/lib/knowledge/atlas";
import { SITES, TIMELINE, profileHref } from "@/lib/knowledge/now";
import { RANKED, PILGRIMAGE_LABEL, HEIGHT_LABEL, rankOf, yearsLabel } from "@/lib/knowledge/temples";
import IMAGES from "@/lib/knowledge/images.generated.json";
import SITE_IMAGES from "@/lib/knowledge/site-images.generated.json";
import { cardImage } from "@/lib/knowledge/postcard-links";
import { experienceHref } from "@/lib/public-slug";
import { SITE, crumbs } from "../../SubShell";
import { VotePill } from "../../votes";
import ShareButton from "../../ShareButton";
import Comments from "../../Comments";
import Closing from "../../Closing";
import InfluenceSlice from "../../[id]/InfluenceSlice";
import k from "../../../knowledge.module.css";

// One sacred place, in the same shape as a life on the timeline: its photograph,
// how long it was held sacred, what it was at its height and what it is today, the
// light it passed on, the lives remembered there, and room to light a lamp or send it.
export const dynamicParams = false;
export function generateStaticParams() { return SITES.map((s) => ({ id: s.id })); }
type P = { params: Promise<{ id: string }> };
const BASE = `${TIMELINE}/temples`;
type SiteImg = { src: string; page?: string; artist: string; licence?: string; own?: { slug: string; place: string } };
const SIMG = SITE_IMAGES as Record<string, SiteImg>;
const LIMG = (IMAGES as { lives: Record<string, { src?: string }> }).lives;
const yr = (y: number) => (y < 0 ? `${-y} BC` : `AD ${y}`);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const r = RANKED.find((x) => x.s.id === id); if (!r) return {};
  const ogTitle = `${r.s.n}: sacred for ${yearsLabel(r.years)}, and the saints and sages remembered there`, title = fitTitle(`${r.s.n}: sacred site, history and impact`);
  const desc = `${r.s.n} (${r.s.country}). ${r.im?.scope ?? r.s.line} Sacred ${r.im?.sacredLabel ?? r.s.builtLabel}.${r.im?.visitors?.n ? ` ${r.im.visitors.label}.` : ""}`;
  const description = fitDesc(desc);
  return { title, description, alternates: { canonical: `${BASE}/${id}` }, openGraph: { type: "article", siteName: "Luxor Rising", title: ogTitle, description, url: `${BASE}/${id}`, images: [{ url: cardImage("site", id), width: 1200, height: 630 }] }, twitter: { card: "summary_large_image", title: ogTitle, description, images: [cardImage("site", id)] } };
}

export default async function TemplePage({ params }: P) {
  const { id } = await params;
  const r = RANKED.find((x) => x.s.id === id);
  if (!r) notFound();
  const { s, im, h } = r, lane = LANES.find((l) => l.k === s.lane)!, pl = s.place ? PLACES[s.place] : undefined;
  const img = SIMG[id];
  const how = new Map((im?.lives ?? []).map((x) => [x.id, x]));
  const lives = r.lives.map((x) => SAGES.find((y) => y.id === x)).filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => a.b - b.b);
  const srcs = [...(im?.src ?? []), ...(h?.src ?? []), ...(h?.historicalVisitors?.src ? [h.historicalVisitors.src] : []), ...s.src, ...(im?.visitors?.src ? [im.visitors.src] : [])].filter((x, i, a) => x?.u && a.findIndex((y) => y.u === x.u) === i && !(s.wiki && x.u === wikiUrl(s.wiki)));
  const rank = rankOf(id), near = RANKED.slice(Math.max(0, rank - 3), rank + 2).filter((x) => x.s.id !== id).slice(0, 4);
  const living = im?.living ?? s.active;
  const until = h?.activeUntil != null ? yr(h.activeUntil) : null;
  const span = `${im?.sacredLabel ?? s.builtLabel}${until ? ` to c. ${until}` : living ? ", to today" : ""}`;
  const parts = [
    { n: "Held sacred", v: r.parts.history, t: `${yearsLabel(r.years)}${until ? ` (until c. ${until})` : ", to today"}` },
    { n: "At its height", v: r.parts.height, t: h?.heightLabel ?? (h?.heightReach ? HEIGHT_LABEL[h.heightReach] : "not yet researched") },
    { n: "Pilgrims today", v: r.parts.today, t: im?.pilgrimage ? PILGRIMAGE_LABEL[im.pilgrimage] : living ? "in worship" : "a place of memory" },
    { n: "Visitors a year", v: r.parts.visitors ?? 0, t: im?.visitors?.label ?? "no published count (left out of the score)" },
    { n: "Lives remembered", v: r.parts.lives, t: `${lives.length} on the timeline` },
    { n: "Light passed on", v: r.parts.light, t: "its tradition's meetings with others, and the lives it shaped" },
  ];
  const toc = [
    { id: "height", n: "Then and now" },
    { id: "light", n: "Light passed on" },
    { id: "impact", n: "Impact" },
    lives.length ? { id: "lives", n: "Remembered here" } : null,
    { id: "your-words", n: "Your words" },
    { id: "brief", n: "In brief" },
    { id: "sources", n: "Sources" },
  ].filter(Boolean) as { id: string; n: string }[];
  const faq = [
    { q: `When did ${s.n} become sacred?`, a: `${s.n} has been held sacred since ${im?.sacredLabel ?? s.builtLabel}${until ? `, until about ${until}` : ""}. Dates follow the sources below; early dates are estimates.` },
    h?.heightLabel ? { q: `What was ${s.n} like at its height?`, a: `${h.heightLabel}${h.heightPeriod ? ` (${h.heightPeriod})` : ""}.${h.historicalVisitors ? ` ${h.historicalVisitors.label}.` : ""}${h.note ? ` ${h.note}` : ""}` } : null,
    { q: `Is ${s.n} still a place of worship?`, a: living ? `Yes. ${s.n} is still a place of worship and pilgrimage${im?.pilgrimage ? ` (${PILGRIMAGE_LABEL[im.pilgrimage].toLowerCase()})` : ""}.` : `No. ${s.n} is today a place of memory, visited for its history.${s.unesco ? " It is a UNESCO World Heritage site." : ""}` },
    im?.visitors?.label ? { q: `How many people visit ${s.n}?`, a: `${im.visitors.label}. This is an estimate from the source cited.` } : null,
    lives.length ? { q: `Who is remembered at ${s.n}?`, a: `${lives.slice(0, 8).map((l) => l.n).join(", ")}${lives.length > 8 ? ` and ${lives.length - 8} more` : ""} on the Timeline of Now.` } : null,
    { q: `How is ${s.n} placed in the Timeline of Now?`, a: `No. ${rank} of ${RANKED.length} by our impact estimate (${r.score} of 100): how long it was held sacred and how far its pilgrims came at its height, how far they come today, visitors a year (est.), the lives remembered there and the light it passed on. It measures reach and memory, never holiness.` },
  ].filter(Boolean) as { q: string; a: string }[];
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs(s.n, `${BASE}/${id}`, { name: "Temples and sites", path: BASE }), { "@type": "WebPage", "@id": `${SITE}${BASE}/${id}#page`, url: `${SITE}${BASE}/${id}`, name: s.n, dateModified: DATA_UPDATED, inLanguage: "en", isPartOf: { "@id": `${SITE}${TIMELINE}#page` }, about: { "@id": `${SITE}${BASE}/${id}#place` } }, {
    "@type": ["PlaceOfWorship", "TouristAttraction"], "@id": `${SITE}${BASE}/${id}#place`, name: s.n, description: im?.scope ?? s.line, url: `${SITE}${BASE}/${id}`,
    geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng }, address: { "@type": "PostalAddress", addressCountry: s.country },
    ...(s.wiki ? { sameAs: wikiUrl(s.wiki) } : {}),
    ...(img ? { image: { "@type": "ImageObject", url: img.src.startsWith("/") ? `${SITE}${img.src}` : img.src, creditText: img.artist, ...(img.page ? { acquireLicensePage: img.page } : {}) } } : {}),
  }, { "@type": "FAQPage", "@id": `${SITE}${BASE}/${id}#faq`, mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />

      <header className={k.sageHero}>
        <div className={`wrap ${k.sageHeroGrid}`}>
          <figure className={k.tpFrame}>
            {img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img.src} alt={`${s.n}${img.own ? ", photographed on our day there" : ", from Wikimedia Commons"}`} width={460} height={340} referrerPolicy="no-referrer" />
            ) : (<span aria-hidden="true">{s.n.charAt(0)}</span>)}
            {img ? (
              <figcaption>
                {img.own ? <>Photographed on our day at {img.own.place} · <Link href={experienceHref(img.own.slug)}>see the day</Link></> : <>{img.artist}{img.licence ? `, ${img.licence}` : ""} · {img.page ? <a href={img.page} target="_blank" rel="noopener">Wikimedia Commons</a> : "Wikimedia Commons"}</>}
              </figcaption>
            ) : null}
          </figure>
          <div>
            <nav className={k.crumbsL} aria-label="Breadcrumb">
              <Link href="/knowledge">Knowledge &amp; research</Link> <span aria-hidden="true">/</span> <Link href={TIMELINE}>Timeline of Now</Link> <span aria-hidden="true">/</span> <Link href={BASE}>Temples and sites</Link>
            </nav>
            <p className={k.kicker}><i style={{ background: "#C9A063" }} />{s.country}{pl && pl.n !== s.n ? ` · ${pl.n}` : ""} · from {im?.sacredLabel ?? s.builtLabel}</p>
            <h1>{s.n}</h1>
            <p className={k.sageDates}>Sacred {span}</p>
            <p className={k.sageWho}>{im?.scope ?? s.line}</p>
            <p className={k.sageRel}>{living ? "In worship and pilgrimage today" : "A place of memory today"}{s.unesco ? " · UNESCO World Heritage" : ""} · <a href={`https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lng}#map=15/${s.lat}/${s.lng}`} target="_blank" rel="noopener">on the map</a></p>
            <div className={k.sageVote}><VotePill kind="site" id={id} name={s.n} dark /><ShareButton kind="site" id={id} name={s.n} path={`${BASE}/${id}`} dark /></div>
          </div>
        </div>
      </header>

      <nav className={k.toc} aria-label="On this page"><div className="wrap">{toc.map((t) => <a key={t.id} href={`#${t.id}`}>{t.n}</a>)}</div></nav>

      <main>
        <section id="height" className={k.outlookTop}>
          <div className={`wrap ${k.outlookGrid}`}>
            <article>
              <p className={k.outLabel}>At its height</p>
              <p className={k.outText}>{h?.heightLabel ? `${h.heightLabel}${h.heightPeriod ? `, ${h.heightPeriod}` : ""}.` : s.line}</p>
              {h?.historicalVisitors ? <p className={k.tpNote}>{h.historicalVisitors.label}{h.historicalVisitors.src ? <> · <a href={h.historicalVisitors.src.u} target="_blank" rel="noopener">source</a></> : null}</p> : null}
              {h?.note ? <p className={k.tpNote}>{h.note}</p> : null}
            </article>
            <article>
              <p className={k.outLabel}>Today</p>
              <p className={k.outText}>{living ? `Still a place of worship${im?.pilgrimage ? `: ${PILGRIMAGE_LABEL[im.pilgrimage].toLowerCase()}` : ""}.` : "A place of memory, visited for its history."}{s.unesco ? " A UNESCO World Heritage site." : ""}</p>
              {im?.visitors ? <p className={k.tpNote}>{im.visitors.label}{im.visitors.src ? <> · <a href={im.visitors.src.u} target="_blank" rel="noopener">{im.visitors.src.t}</a></> : null}</p> : <p className={k.tpNote}>No published visitor count.</p>}
              {pl?.exp ? <p className={k.tpNote}>Stand here yourself: <Link href={experienceHref(pl.exp)}>a private day at {pl.n} with Luxor Rising</Link>.</p> : null}
            </article>
          </div>
        </section>

        <InfluenceSlice node={`site:${id}`} name={s.n} from={s.built} to={h?.activeUntil ?? undefined} href={`${BASE}/${id}`} />

        <section id="impact" className={k.glanceSec}>
          <div className={`wrap ${k.tpImpactGrid}`}>
            <dl className={k.glance}>
              <div><dt>Sacred</dt><dd>{span}</dd></div>
              <div><dt>Honoured by</dt><dd>{lane.n}</dd></div>
              <div><dt>Where</dt><dd>{s.country}{pl ? ` · ${pl.n}` : ""}</dd></div>
              {h?.confidence ? <div><dt>Dates</dt><dd>{h.confidence === "high" ? "Well attested" : h.confidence === "medium" ? "Approximate" : "Uncertain; scholars disagree"}</dd></div> : null}
              <div><dt>Lives remembered</dt><dd>{lives.length ? <a href="#lives">{lives.length} on the timeline</a> : "none yet on the timeline"}</dd></div>
            </dl>
            <aside className={k.tImpact} aria-label="Estimated impact">
              <p className={k.outLabel}>Estimated impact</p>
              <p className={k.tBig}><b>{r.score}</b><span>of 100 · No. {rank}</span></p>
              <ul>{parts.map((p) => <li key={p.n}><span>{p.n}</span><i><b style={{ width: `${Math.max(3, p.v * 100)}%` }} /></i><small>{p.t}</small></li>)}</ul>
              <p className={k.impBasis}>Our method, from sourced figures; reach and memory, never holiness. <Link href={BASE}>See all places</Link>.</p>
            </aside>
          </div>
        </section>

        {lives.length ? (
          <section id="lives" className={k.cmSec}>
            <div className="wrap">
              <span className="eyebrow">Remembered here</span>
              <h2 className="display">Lives of the timeline at <em>{s.n}</em></h2>
              <ul className={k.tpLives}>
                {lives.map((l) => { const x = how.get(l.id), pic = LIMG[l.id]?.src; return (
                  <li key={l.id}>
                    <Link href={profileHref(l.id)} className={k.tpLifeHead}>
                      {pic ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={pic} alt="" width={56} height={56} loading="lazy" referrerPolicy="no-referrer" />
                      ) : <span aria-hidden="true">{l.n.replace(/^The /, "").charAt(0)}</span>}
                      <b>{l.n}</b>
                      <small>{l.b < 0 ? `${-l.b} BC` : l.b}</small>
                    </Link>
                    <em>{x?.how ?? "remembered here"}</em>
                    <p>{x?.note ?? l.s}</p>
                    {x?.src ? <a href={x.src.u} target="_blank" rel="noopener">{x.src.t}</a> : null}
                  </li>
                ); })}
              </ul>
            </div>
          </section>
        ) : null}

        <section id="your-words" className={k.faqSec}>
          <div className="wrap"><Comments kind="site" id={id} name={s.n} /></div>
        </section>

        <section id="brief" className={k.cmSec}>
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
              <p>{s.wiki ? <a href={wikiUrl(s.wiki)} target="_blank" rel="noopener">Wikipedia: {s.n}</a> : null}{srcs.map((x) => <span key={x.u}> · <a href={x.u} target="_blank" rel="noopener">{x.t}</a></span>)}</p>
              <p className={k.updated}>Updated <time dateTime={DATA_UPDATED}>{new Date(DATA_UPDATED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time> · Part of the <Link href={TIMELINE}>Timeline of Now</Link> by Luxor Rising</p>
              <p>Close by in impact: {near.map((x, i) => <span key={x.s.id}>{i ? " · " : ""}<Link href={`${BASE}/${x.s.id}`}>{x.s.n}</Link></span>)}</p>
            </div>
          </div>
        </section>
        <Closing />
      </main>
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

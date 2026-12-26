import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import { cardImage } from "@/lib/knowledge/postcard-links";
import Link from "next/link";
import { PLACES, wikiUrl } from "@/lib/knowledge/sages";
import { SITES, TIMELINE } from "@/lib/knowledge/now";
import { RANKED, HEIGHT_LABEL, yearsLabel, type Ranked } from "@/lib/knowledge/temples";
import SIMG from "@/lib/knowledge/site-images.generated.json";
import { VotePill } from "../votes";
import SubShell, { SITE, crumbs } from "../SubShell";
import k from "../../knowledge.module.css";

// Every temple and sacred site on the Timeline of Now, in the same language as the lives:
// a photograph, where and since when, the estimated impact over its whole history, and a lamp.
// Never labelled by religion: a place is named by where it stands and how long it has been held sacred.

const PATH = `${TIMELINE}/temples`;
const TITLE = `${SITES.length} temples and sacred sites of the saints and sages, by impact, age and country`;
const DESC = `Temples, monasteries, shrines and sacred places of the Timeline of Now, ranked by an estimated impact over their whole history: how long each was held sacred, how far its pilgrims came, how many visit today (est.), and which saints and sages are remembered there.`;
export const metadata: Metadata = knowledgeMeta({ title: `${SITES.length} temples and sacred sites, by impact and age`, description: `Temples, shrines and sacred places, ranked by estimated impact over their history: how long each was held sacred, who came, and which sages are remembered there.`, path: PATH, ogTitle: TITLE, image: { url: cardImage("site", "karnak"), width: 1200, height: 630, alt: "Karnak, Luxor: a postcard from the Timeline of Now" } });

type SImg = { src?: string; page?: string; artist?: string; licence?: string; own?: { slug: string; place: string } };
const IMG = SIMG as Record<string, SImg>;
const SORTS = [{ k: "impact", n: "By impact" }, { k: "age", n: "Oldest first" }, { k: "country", n: "By country" }] as const;
type SortKey = (typeof SORTS)[number]["k"];
type G = { key: string; n: string; lead?: string; rows: { r: Ranked; rank: number }[] };

const yl = (y: number) => (y < 0 ? `c. ${-y} BC` : `AD ${y}`);
const fromOf = (r: Ranked) => r.h?.activeFrom ?? r.im?.sacredSince ?? r.s.built;
const RANK = new Map(RANKED.map((r, i) => [r.s.id, i + 1]));
const withRank = (rs: Ranked[]) => rs.map((r) => ({ r, rank: RANK.get(r.s.id)! }));

const BANDS = [
  { min: 70, n: "Widest reach over history", lead: "Held sacred for many centuries by pilgrims from many lands, and still visited today." },
  { min: 55, n: "Wide reach", lead: "Places that drew pilgrims from a whole land or beyond, for centuries." },
  { min: 42, n: "Regional reach", lead: "Sacred to a region, or wide once and quieter now." },
  { min: 0, n: "Quiet places", lead: "Local sacred places and places of memory; their light is no smaller for being quiet." },
];
const ERAS = [
  { to: -3000, n: "Before writing" }, { to: -1000, n: "3000 to 1000 BC" }, { to: 0, n: "1000 BC to the time of Christ" },
  { to: 1000, n: "AD 1 to 1000" }, { to: 1500, n: "1000 to 1500" }, { to: 9999, n: "1500 to today" },
];

function groupsFor(by: SortKey): G[] {
  if (by === "age") {
    const sorted = [...RANKED].sort((a, b) => fromOf(a) - fromOf(b));
    let lo = -Infinity;
    return ERAS.map((e) => { const rs = sorted.filter((r) => fromOf(r) >= lo && fromOf(r) < e.to); lo = e.to; return { key: `era-${e.to}`, n: e.n, rows: withRank(rs) }; }).filter((g) => g.rows.length);
  }
  if (by === "country") {
    const m = new Map<string, Ranked[]>();
    for (const r of RANKED) m.set(r.s.country, [...(m.get(r.s.country) ?? []), r]);
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([c, rs]) => ({ key: `country-${c.toLowerCase().replace(/[^a-z]+/g, "-")}`, n: c, rows: withRank(rs) }));
  }
  let hi = Infinity;
  return BANDS.map((b) => { const rs = RANKED.filter((r) => r.score >= b.min && r.score < hi); hi = b.min; return { key: `impact-${b.min}`, n: b.n, lead: b.lead, rows: withRank(rs) }; }).filter((g) => g.rows.length);
}

function Card({ r, rank }: { r: Ranked; rank: number }) {
  const s = r.s, im = IMG[s.id], pl = s.place ? PLACES[s.place] : undefined;
  const where = [pl && pl.n !== s.n ? pl.n : null, s.country].filter(Boolean).join(" · ");
  const height = r.h?.heightLabel ?? (r.h?.heightReach ? HEIGHT_LABEL[r.h.heightReach] : null);
  const credit = im?.own ? `Our own photograph, from a day we offer: ${im.own.place}` : im?.artist ? `Photo: ${im.artist}${im.licence ? `, ${im.licence}` : ""}, Wikimedia Commons` : undefined;
  return (
    <li id={`site-${s.id}`} className={k.tlItem}>
      <Link href={`${PATH}/${s.id}`} className={k.tlCard}>
        <span className={k.tlPhoto} title={credit}>
          {im?.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={im.src} alt={credit ? `${s.n}. ${credit}` : s.n} loading="lazy" decoding="async" referrerPolicy="no-referrer" width={112} height={84} />
          ) : <i aria-hidden="true">{s.n.charAt(0)}</i>}
          <em className={k.tlRank} aria-label={`Number ${rank} of ${RANKED.length}`}>{rank}</em>
        </span>
        <span className={k.tlBody}>
          <b>{s.n}</b>
          <small title={s.builtLabel || undefined}>{where} · held sacred from {yl(fromOf(r))}{r.h?.activeUntil != null ? ` to ${yl(r.h.activeUntil)}` : " to today"}</small>
          {height ? <span className={k.tlHeight}>At its height: {height}{r.h?.heightPeriod ? `, ${r.h.heightPeriod}` : ""}</span> : null}
          <span className={k.tlFacts}>{[`${yearsLabel(r.years)} held sacred`, r.im?.visitors?.n ? r.im.visitors.label : null, r.lives.length ? `${r.lives.length} ${r.lives.length === 1 ? "life" : "lives"} remembered` : null].filter(Boolean).join(" · ")}</span>
          <span className={k.tlScore} aria-label={`Estimated impact ${r.score} of 100`}><i style={{ width: `${r.score}%` }} /><b>{r.score}</b></span>
        </span>
      </Link>
      <div className={k.tlVote}><VotePill kind="site" id={s.id} name={s.n} compact /></div>
    </li>
  );
}

export default async function TemplesPage({ searchParams }: { searchParams: Promise<{ by?: string }> }) {
  const q = (await searchParams).by;
  const by: SortKey = q === "age" || q === "country" ? q : "impact";
  const groups = groupsFor(by);
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("Temples and sites", PATH), {
    "@type": "CollectionPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` },
    mainEntity: { "@type": "ItemList", itemListOrder: "https://schema.org/ItemListOrderDescending", numberOfItems: RANKED.length, itemListElement: RANKED.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${PATH}/${r.s.id}`, item: {
      "@type": "PlaceOfWorship", name: r.s.n, geo: { "@type": "GeoCoordinates", latitude: r.s.lat, longitude: r.s.lng }, address: { "@type": "PostalAddress", addressCountry: r.s.country },
      ...(IMG[r.s.id]?.src ? { image: IMG[r.s.id]!.src!.startsWith("/") ? `${SITE}${IMG[r.s.id]!.src}` : IMG[r.s.id]!.src } : {}), ...(r.s.wiki ? { sameAs: wikiUrl(r.s.wiki) } : {}),
    } })) },
  }] };
  return (
    <SubShell active="temples" kicker={`${SITES.length} temples and sacred sites`} title={<>Where they <em>prayed</em></>}
      lead="Temples, monasteries and sacred places, by an estimated impact over their whole history, by age or by country. Each opens a page with its story, the lives remembered there and its sources. Light a lamp for a place or send it as a postcard."
      jsonLd={jsonLd} index={groups.map((g) => ({ href: `#${g.key}`, n: g.n, count: g.rows.length }))}>
      <div className="wrap">
        <nav className={k.sortTabs} aria-label="Sort the temples">{SORTS.map((x) => <Link key={x.k} href={x.k === "impact" ? PATH : `${PATH}?by=${x.k}`} aria-current={by === x.k ? "page" : undefined} scroll={false}>{x.n}</Link>)}</nav>
        {groups.map(({ key, n, lead, rows }, gi) => (
          <details key={key} id={key} className={k.grp} open={gi < (by === "impact" ? 2 : 1)}>
            <summary>
              <span className={k.grpName}>{n}<small>{rows.length}</small></span>
              <span className={k.grpPeek}>{rows.slice(0, 4).map((x) => x.r.s.n).join(" · ")}{rows.length > 4 ? " …" : ""}</span>
            </summary>
            {lead ? <p className={k.grpLead}>{lead}</p> : null}
            <ul className={k.tlGrid}>{rows.map(({ r, rank }) => <Card key={r.s.id} r={r} rank={rank} />)}</ul>
          </details>
        ))}
        <section className={k.tlMethod} aria-labelledby="tl-method">
          <h2 id="tl-method">How the impact is estimated</h2>
          <p>We look at a place over its whole history, not only today. Six parts, each sourced on the place&apos;s own page:</p>
          <ul>
            <li><b>35%</b> how long it was held sacred, times how far its pilgrims came at its height</li>
            <li><b>15%</b> how far they came at its height</li>
            <li><b>10%</b> how far they come today</li>
            <li><b>12%</b> how many visit a year now, est. (where no figure is published, it is left out rather than counted as nothing)</li>
            <li><b>13%</b> how many lives on the timeline it holds</li>
            <li><b>15%</b> the light it passed on, through the meetings of its people with others and the lives it shaped</li>
          </ul>
          <p>So a temple whose worship ended long ago, like Karnak, still counts its two thousand years of festivals. It measures reach and memory, never holiness, and every figure is an estimate. Photographs are credited on each place&apos;s page; ours come from the days we offer.</p>
        </section>
      </div>
    </SubShell>
  );
}

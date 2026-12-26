import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import Link from "next/link";
import { LANES, lifeDates, wikiUrl } from "@/lib/knowledge/sages";
import { SAGES } from "@/lib/knowledge/atlas";
import { LANE_INFO, SCHOOLS, SITES, TIMELINE, profileHref } from "@/lib/knowledge/now";
import { LANE_LINKS } from "@/lib/knowledge/lane-links";
import { LANE_FOUNDERS, SCHOOL_LINKS } from "@/lib/knowledge/influence";
import IMAGES from "@/lib/knowledge/images.generated.json";
import SubShell, { SITE, crumbs } from "../SubShell";
import TraditionsRiver from "./TraditionsRiver";
import k from "../../knowledge.module.css";

const PATH = `${TIMELINE}/traditions`;
const TITLE = `${LANES.length} traditions and ${SCHOOLS.length} schools: how each way appears and shapes the next`;
const DESC = `The ${LANES.length} traditions of the Timeline of Now and their ${SCHOOLS.length} schools drawn as rivers through time, with ${SCHOOL_LINKS.length + LANE_LINKS.length} sourced links showing which grew from, met or shaped which.`;
export const metadata: Metadata = knowledgeMeta({ title: `${LANES.length} traditions and ${SCHOOLS.length} schools through time`, description: `The ${LANES.length} traditions of the Timeline of Now and their ${SCHOOLS.length} schools drawn as rivers through time, with ${SCHOOL_LINKS.length + LANE_LINKS.length} sourced links: which grew from, met or shaped which.`, path: PATH, ogTitle: TITLE });

const IMG = IMAGES as { lives: Record<string, { src?: string }> };
const life = (id: string) => SAGES.find((s) => s.id === id);
const laneOf = (kk: string) => LANES.find((l) => l.k === kk);
const yr = (y: number) => (y < 0 ? `c. ${-y} BC` : y < 1000 ? `c. AD ${y}` : `c. ${y}`);

type Ref = { name: string; href: string; c: string };
const ref = (node: string): Ref | null => {
  const [kind, id] = [node.slice(0, node.indexOf(":")), node.slice(node.indexOf(":") + 1)];
  if (kind === "lane") { const l = laneOf(id); return l ? { name: l.n, href: `#tradition-${id}`, c: l.c } : null; }
  const s = SCHOOLS.find((x) => x.id === id); return s ? { name: s.n, href: `#school-${id}`, c: laneOf(s.lane)?.c ?? "#C9A063" } : null;
};
type Tie = { other: Ref; year: number; kind: string; how: string; src: { t: string; u: string }; unsure: boolean };
// every documented link touching a node, split into what shaped it and what it shaped
const tiesOf = (node: string) => {
  const all: { from: string; to: string; year: number; kind: string; how: string; src: { t: string; u: string }; unsure: boolean }[] = [
    ...SCHOOL_LINKS.map((x) => ({ from: x.from, to: x.to, year: x.year, kind: x.kind, how: x.how, src: x.src, unsure: x.confidence !== "high" || x.kind === "debated" })),
    ...LANE_LINKS.map((x) => ({ from: `lane:${x.from}`, to: `lane:${x.to}`, year: x.year, kind: x.kind, how: x.line, src: x.src, unsure: x.kind === "debated" })),
  ];
  const pick = (a: typeof all, side: "from" | "to") => a.map((x) => { const other = ref(x[side]); return other ? ({ other, year: x.year, kind: x.kind, how: x.how, src: x.src, unsure: x.unsure } as Tie) : null; })
    .filter((x): x is Tie => !!x).sort((a, b) => a.year - b.year);
  return { by: pick(all.filter((x) => x.to === node), "from"), shaped: pick(all.filter((x) => x.from === node), "to") };
};

function Ties({ node }: { node: string }) {
  const { by, shaped } = tiesOf(node);
  if (!by.length && !shaped.length) return null;
  const list = (h: string, xs: Tie[]) => xs.length ? (
    <div>
      <h4>{h}</h4>
      <ul>
        {xs.map((x, i) => (
          <li key={i}>
            <a href={x.other.href}><i style={{ background: x.other.c }} />{x.other.name}</a>
            <small> · {yr(x.year)} · {x.kind}{x.unsure ? " · less certain" : ""}</small>
            <p>{x.how} <a href={x.src.u} target="_blank" rel="noopener" className={k.trSrc}>{x.src.t}</a></p>
          </li>
        ))}
      </ul>
    </div>
  ) : null;
  return <div className={k.trTies}>{list("Shaped by", by)}{list("Went on to shape", shaped)}</div>;
}

function Face({ id }: { id: string }) {
  const p = life(id); if (!p) return null;
  const im = IMG.lives[id];
  return (
    <Link href={profileHref(id)} className={k.trFace}>
      {im?.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={im.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" width={40} height={40} />
      ) : <span aria-hidden="true">{p.n.replace(/^The /, "").charAt(0)}</span>}
      <b>{p.n}</b><small>{lifeDates(p)}</small>
    </Link>
  );
}

export default function TraditionsPage() {
  const lanes = LANES.map((l) => ({ l, info: LANE_INFO[l.k], schools: SCHOOLS.filter((s) => s.lane === l.k), lives: SAGES.filter((s) => s.l === l.k).length, sites: SITES.filter((s) => s.lane === l.k).length }))
    .sort((a, b) => (a.info?.start ?? 9999) - (b.info?.start ?? 9999));
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("Traditions and schools", PATH), {
    "@type": "CollectionPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` },
    mainEntity: { "@type": "ItemList", numberOfItems: SCHOOLS.length, itemListElement: SCHOOLS.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.n, ...(s.wiki ? { url: wikiUrl(s.wiki) } : {}) })) },
  }] };
  const links = SCHOOL_LINKS.length + LANE_LINKS.length;
  return (
    <SubShell active="traditions" kicker={`${LANES.length} traditions · ${SCHOOLS.length} schools · ${links} links`} title={<>How each way <em>appears</em>, and shapes the next</>}
      lead="Each tradition is a river from where it begins to now. Its schools branch off in the year they began. The gold arcs are documented influences: where one school grew from, met or shaped another. Open a tradition below for its founders, its schools and every link, each with its source."
      jsonLd={jsonLd} index={lanes.map((x) => ({ href: `#tradition-${x.l.k}`, n: x.l.n, c: x.l.c, count: x.schools.length }))}>
      <div className="wrap">
        <section className={k.trSec} aria-labelledby="tr-h">
          <h2 id="tr-h" className="display">Rivers of <em>practice</em></h2>
          <p className={k.quiet}>Read left to right, from 3000 BC to now. Hover an arc for what passed along it. Links come from reference works (the Stanford Encyclopedia of Philosophy and Wikipedia&apos;s sourced articles); those scholars still debate are dashed and marked &ldquo;less certain&rdquo; below.</p>
          <TraditionsRiver />
        </section>

        <div className={k.trCards}>
          {lanes.map(({ l, info, schools, lives, sites }) => {
            const founders = (LANE_FOUNDERS[l.k] ?? []).filter((id) => life(id));
            return (
              <article key={l.k} id={`tradition-${l.k}`} className={k.trCard} style={{ ["--tr-c" as string]: l.c }}>
                <header>
                  <h3 className="display"><i style={{ background: l.c }} />{l.n}</h3>
                  <p className={k.trMeta}>{info ? <>{info.startLabel} · {info.origin}</> : null}{info?.adherents?.label ? <> · <b>{info.adherents.label}</b></> : null}</p>
                </header>
                <p className={k.trLead}>{info?.line || l.about}</p>
                {founders.length ? <div className={k.trFaces} aria-label="Remembered as its founders">{founders.map((id) => <Face key={id} id={id} />)}</div> : null}
                <p className={k.trMore}><Link href={`${TIMELINE}/lives?by=tradition#tradition-${l.k}`}>{lives} lives</Link>{sites ? <> · <Link href={`${TIMELINE}/temples?by=tradition#tradition-${l.k}`}>{sites} temples and sites</Link></> : null}</p>
                <Ties node={`lane:${l.k}`} />
                {schools.length ? (
                  <ol className={k.trSchools}>
                    {schools.map((s) => (
                      <li key={s.id} id={`school-${s.id}`}>
                        <div className={k.trSchoolHead}>
                          <span className={k.trWhen}>{s.startLabel}</span>
                          <h4>{s.n}</h4>
                          <small>{s.origin}{s.adherents?.label ? ` · ${s.adherents.label}` : ""}</small>
                        </div>
                        <p>{s.line}</p>
                        {s.founders.length ? <div className={k.trFaces}>{s.founders.map((f) => <Face key={f} id={f} />)}</div> : null}
                        <Ties node={`school:${s.id}`} />
                      </li>
                    ))}
                  </ol>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </SubShell>
  );
}

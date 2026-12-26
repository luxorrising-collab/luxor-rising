import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import Link from "next/link";
import { LANES, lifeDates } from "@/lib/knowledge/sages";
import { byBirth, SAGES } from "@/lib/knowledge/atlas";
import { LANE_INFO, TIMELINE, profileHref, impactOf, alsoOf, BY_IMPACT } from "@/lib/knowledge/now";
import IMAGES from "@/lib/knowledge/images.generated.json";
import SubShell, { SITE, crumbs } from "../SubShell";
import k from "../../knowledge.module.css";

const PATH = `${TIMELINE}/lives`;
const IMG = IMAGES as { lives: Record<string, { src?: string }> };
const TITLE = `Saints, sages and teachers: ${SAGES.length} lives on the Timeline of Now, by reach, country and tradition`;
const DESC = `Every life on the Timeline of Now, by their reach today, by country and by tradition: ${SAGES.length} saints, prophets, sages and mystics across ${LANES.length} traditions, each with its own page on how they saw creation and life.`;
export const metadata: Metadata = knowledgeMeta({ title: `${SAGES.length} saints, sages and teachers, by tradition`, description: `Every life on the Timeline of Now: ${SAGES.length} saints, prophets, sages and mystics across ${LANES.length} traditions, by reach today, country and tradition, with sources.`, path: PATH, ogTitle: TITLE });

type G = { key: string; n: string; c?: string; lead?: string; lives: typeof byBirth };
const SORTS = [{ k: "impact", n: "By reach today" }, { k: "country", n: "By country" }, { k: "tradition", n: "By tradition" }] as const;
type SortKey = (typeof SORTS)[number]["k"];

function groupsFor(by: SortKey): G[] {
  if (by === "tradition") return LANES.map((lane) => ({ key: `tradition-${lane.k}`, n: lane.n, c: lane.c, lead: `${LANE_INFO[lane.k]?.line || lane.about}${LANE_INFO[lane.k]?.adherents ? ` ${LANE_INFO[lane.k]!.adherents!.label}.` : ""}`, lives: byBirth.filter((l) => l.l === lane.k) })).filter((g) => g.lives.length);
  if (by === "country") {
    const m = new Map<string, typeof byBirth>();
    for (const l of byBirth) { const c = l.c[0] ?? "Unknown"; m.set(c, [...(m.get(c) ?? []), l]); }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([c, lives]) => ({ key: `country-${c.toLowerCase().replace(/[^a-z]+/g, "-")}`, n: c, lives }));
  }
  const seen = new Set<string>();
  const out: G[] = [...BY_IMPACT].sort((a, b) => b.tier.k - a.tier.k).map((g) => {
    const lives = byBirth.filter((l) => g.lives.some((x) => x.id === l.id)).sort((a, b) => (impactOf(b.id)?.n ?? 0) - (impactOf(a.id)?.n ?? 0));
    lives.forEach((l) => seen.add(l.id));
    return { key: `reach-${g.tier.k}`, n: g.tier.n, lead: "Estimated from followers, readers and pilgrims today (est.). A measure of reach, not of worth.", lives };
  }).filter((g) => g.lives.length);
  const rest = byBirth.filter((l) => !seen.has(l.id));
  if (rest.length) out.push({ key: "reach-unknown", n: "Reach not yet estimated", lives: rest });
  return out;
}

export default async function LivesPage({ searchParams }: { searchParams: Promise<{ by?: string }> }) {
  const q = (await searchParams).by;
  const by: SortKey = q === "country" || q === "tradition" ? q : "impact";
  const groups = groupsFor(by);
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("Lives", PATH), {
    "@type": "CollectionPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` },
    mainEntity: { "@type": "ItemList", numberOfItems: SAGES.length, itemListElement: byBirth.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${profileHref(l.id)}`, name: l.n })) },
  }] };
  return (
    <SubShell active="lives" kicker={`${SAGES.length} lives · ${LANES.length} traditions`} title={<>Saints, sages and <em>teachers</em></>}
      lead="Sorted first by how many people their light still reaches, then by country or by tradition. Each name opens a page with their story, what they taught, how they saw reality, places and sources."
      jsonLd={jsonLd} index={groups.map((g) => ({ href: `#${g.key}`, n: g.n, c: g.c, count: g.lives.length }))}>
      <div className="wrap">
        <nav className={k.sortTabs} aria-label="Sort the lives">{SORTS.map((x) => <Link key={x.k} href={x.k === "impact" ? PATH : `${PATH}?by=${x.k}`} aria-current={by === x.k ? "page" : undefined} scroll={false}>{x.n}</Link>)}</nav>
        {groups.map(({ key, n, c, lead, lives }, gi) => (
          <details key={key} id={key} className={k.grp} open={gi < (by === "impact" ? 2 : 1)}>
            <summary>
              <span className={k.grpName}>{c ? <i style={{ background: c }} /> : null}{n}<small>{lives.length}</small></span>
              <span className={k.grpPeek}>{lives.slice(0, 5).map((l) => l.n).join(" · ")}{lives.length > 5 ? " …" : ""}</span>
            </summary>
            {lead ? <p className={k.grpLead}>{lead}</p> : null}
            <ul className={k.lifeRows}>
              {lives.map((l) => {
                const im = IMG.lives[l.id], imp = impactOf(l.id), al = alsoOf(l.id);
                return (
                  <li key={l.id} id={`life-${l.id}`}>
                    <Link href={profileHref(l.id)}>
                      {im?.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={im.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" width={44} height={44} />
                      ) : <span aria-hidden="true">{l.n.replace(/^The /, "").charAt(0)}</span>}
                      <b>{l.n}</b>
                      <small>{lifeDates(l)} · {LANES.find((x) => x.k === l.l)?.n}{l.c.length ? ` · ${l.c.slice(0, 2).join(", ")}` : ""}{imp?.reach && by === "impact" ? ` · ${imp.reach}` : imp ? ` · ${"●".repeat(imp.tier)}` : ""}{al.length ? ` · also ${al.map((a) => LANES.find((x) => x.k === a.lane)?.n).join(", ")}` : ""}</small>
                      <em>{l.s}</em>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
    </SubShell>
  );
}

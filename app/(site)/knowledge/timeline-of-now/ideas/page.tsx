import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import Link from "next/link";
import { LANES, lifeDates } from "@/lib/knowledge/sages";
import { SHARED } from "@/lib/knowledge/atlas";
import { IDEAS, IDEA_COUNT_WORD, milestonesOf, practicesKeeping } from "@/lib/knowledge/ideas";
import { AGENT_LINE } from "@/lib/knowledge/agents";
import { TIMELINE, profileHref, impactOf, PRACTICE_INFO } from "@/lib/knowledge/now";
import IMAGES from "@/lib/knowledge/images.generated.json";
import SubShell, { SITE, crumbs } from "../SubShell";
import { VotePill } from "../votes";
import { IdeaGlyph, IDEA_TINT } from "./glyphs";
import c from "./ideas.module.css";

const PATH = `${TIMELINE}/ideas`;
const IMG = IMAGES as { lives: Record<string, { src?: string }> };
const Count = IDEA_COUNT_WORD.charAt(0).toUpperCase() + IDEA_COUNT_WORD.slice(1);
const TITLE = `${Count} first ideas about creation and life, shared across traditions`;
const DESC = "What saints and sages saw about creation and life, in plain words: one source, consciousness first, the divine within, love as the way, stillness, presence here and now, know yourself, freedom of the soul and more, with who held each, when it first appears and how many traditions share it.";
export const metadata: Metadata = knowledgeMeta({ title: `${Count} first ideas about creation and life`, description: "What saints and sages saw about creation and life, in plain words: one source, the divine within, love, stillness, presence. Who held each idea, and since when.", path: PATH, ogTitle: TITLE });

// the strip: deep past drawn closer, so the last 2,600 years have room
const Y0 = -2800, YB = -600, Y1 = 2030, W = 640, SPLIT = 0.18;
const sx = (y: number) => (y < YB ? ((y - Y0) / (YB - Y0)) * SPLIT : SPLIT + ((y - YB) / (Y1 - YB)) * (1 - SPLIT)) * W;
const TICKS: [number, string, boolean][] = [[-2500, "2500 BC", false], [-1000, "1000 BC", false], [-500, "500 BC", true], [1, "AD 1", false], [500, "500", true], [1000, "1000", false], [1500, "1500", true], [2000, "now", false]];
const yr = (y: number) => (y < 0 ? `${-y} BC` : `AD ${y}`);
/** a readable name for a source: the article for Wikipedia, else the site */
const host = (u: string) => {
  try {
    const x = new URL(u), h = x.hostname.replace(/^www\./, "").replace(/^en\./, "");
    if (h.endsWith("wikipedia.org") || h.endsWith("wikipedia.com")) return `Wikipedia: ${decodeURIComponent(x.pathname.split("/").pop() ?? "").replace(/_/g, " ")}`;
    return h;
  } catch { return u; }
};

function Strip({ k, lives }: { k: string; lives: (typeof SHARED)[number]["lives"] }) {
  const rows: number[] = [], pts = lives.map((l) => {
    const x = sx(l.b); let r = 0;
    while (rows[r] !== undefined && x - rows[r] < 9) r++;
    rows[r] = x;
    return { l, x, r: Math.min(r, 5) };
  });
  const H = 22 + (Math.min(rows.length, 6)) * 9, tint = IDEA_TINT[k] ?? "#F3DFA6";
  return (
    <svg className={c.idStrip} viewBox={`-8 0 ${W + 16} ${H + 16}`} role="img" aria-label={`When the lives who held it were born, from ${yr(lives[0]?.b ?? 0)} to ${yr(lives[lives.length - 1]?.b ?? 0)}`}>
      <line x1={0} x2={W} y1={H} y2={H} stroke="rgba(243,223,166,.35)" strokeWidth={1} />
      <line x1={sx(YB)} x2={sx(YB)} y1={H - 4} y2={H + 4} stroke="rgba(243,223,166,.35)" strokeDasharray="2 2" />
      {TICKS.map(([y, n, minor]) => <text key={y} className={minor ? c.idMinor : undefined} x={sx(y)} y={H + 13} fontSize={9} textAnchor="middle" fill="rgba(250,243,228,.55)">{n}</text>)}
      {pts.map(({ l, x, r }, i) => {
        const lane = LANES.find((ln) => ln.k === l.l), cy = H - 8 - r * 9;
        return (
          <a key={l.id} href={profileHref(l.id)}>
            <title>{`${l.n}, ${lifeDates(l)}`}</title>
            {i === 0 ? <circle cx={x} cy={cy} r={9} fill={tint} opacity={0.25} /> : null}
            <circle cx={x} cy={cy} r={i === 0 ? 4.6 : 3.4} fill={lane?.c ?? tint} stroke={i === 0 ? "#FFF8E6" : "rgba(26,18,11,.6)"} strokeWidth={i === 0 ? 1.4 : 0.8} />
          </a>
        );
      })}
    </svg>
  );
}

export default function IdeasPage() {
  const jsonLd = { "@context": "https://schema.org", "@graph": [crumbs("First ideas", PATH), {
    "@type": "CollectionPage", "@id": `${SITE}${PATH}#page`, name: TITLE, description: DESC, url: `${SITE}${PATH}`, isPartOf: { "@id": `${SITE}${TIMELINE}#page` },
    mainEntity: { "@type": "ItemList", numberOfItems: SHARED.length, itemListElement: SHARED.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${PATH}#idea-${x.idea.k}`, name: x.idea.n, description: x.idea.line })) },
  }] };
  return (
    <SubShell active="ideas" kicker={`${IDEAS.length} first ideas · ${LANES.length} traditions`} title={<>{Count} things they <em>saw</em></>}
      lead={<>What they saw about creation and life, ordered by how many traditions share it. Each idea shows who held it, when it first appears in writing, and how it travelled. See them joined into one picture in <Link href={`${TIMELINE}/consensus`}>Consensus</Link>.</>}
      jsonLd={jsonLd} index={SHARED.map((x) => ({ href: `#idea-${x.idea.k}`, n: x.idea.n, c: IDEA_TINT[x.idea.k], count: x.lives.length }))}>
      <div className="wrap">
        <p className={c.idHow}>Each life on the timeline carries two to five of these ideas, drawn from what they taught as summarised on their own page. The tags are ours: careful, hedged, and open to correction. A shared idea is a meeting point, not proof.</p>
        <ol className={c.idList}>
          {SHARED.map(({ idea, lives, lanes, first }, i) => {
            const faces = [...lives].sort((a, b) => (impactOf(b.id)?.n ?? 0) - (impactOf(a.id)?.n ?? 0)).slice(0, 8);
            const fi = first ? IMG.lives[first.id] : undefined;
            return (
              <li key={idea.k} id={`idea-${idea.k}`} className={c.idCard} style={{ ["--tint" as string]: IDEA_TINT[idea.k] ?? "#F3DFA6" }}>
                <header className={c.idHead}>
                  <span className={c.idGlyph}><IdeaGlyph k={idea.k} size={44} /></span>
                  <div>
                    <small className={c.idRank}>No. {i + 1} · {lanes.length} of {LANES.length} traditions · {lives.length} lives</small>
                    <h2>{idea.n}</h2>
                    <p className={c.idLine}>{idea.line}</p>
                  </div>
                </header>

                <span className={c.idBar} aria-label={`${lanes.length} of ${LANES.length} traditions`}>{LANES.map((l) => <i key={l.k} title={l.n} style={{ background: lanes.some((x) => x.k === l.k) ? l.c : undefined }} />)}</span>
                <Strip k={idea.k} lives={lives} />

                <div className={c.idGrid}>
                  {first ? (
                    <Link href={profileHref(first.id)} className={c.idFirst}>
                      {fi?.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={fi.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" width={64} height={64} />
                      ) : <span aria-hidden="true">{first.n.replace(/^The /, "").charAt(0)}</span>}
                      <span><small>Earliest life on the timeline to hold it</small><b>{first.n}</b><em>{lifeDates(first)} · {first.p}</em></span>
                    </Link>
                  ) : null}
                  <ul className={c.idFaces} aria-label="Lives who held it, by reach today">
                    {faces.map((l) => {
                      const im = IMG.lives[l.id];
                      return (
                        <li key={l.id}>
                          <Link href={profileHref(l.id)} title={`${l.n}, ${lifeDates(l)}`}>
                            {im?.src ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={im.src} alt={l.n} loading="lazy" decoding="async" referrerPolicy="no-referrer" width={38} height={38} />
                            ) : <span>{l.n.replace(/^The /, "").charAt(0)}</span>}
                          </Link>
                        </li>
                      );
                    })}
                    {lives.length > faces.length ? <li className={c.idMore}>+{lives.length - faces.length}</li> : null}
                  </ul>
                </div>

                {idea.story ? <p className={c.idStory}>{idea.story}</p> : null}
                {idea.earliest ? <p className={c.idEarliest}><b>Earliest written traces.</b> {idea.earliest}</p> : null}

                {(() => {
                  const ms = milestonesOf(idea.k);
                  if (!ms.length) return null;
                  return (
                    <section className={c.idWhen} aria-label={`When ${idea.n.toLowerCase()} appears`}>
                      <h3>When it appears</h3>
                      <ol>
                        {ms.map((m) => (
                          <li key={m.u + m.y}>
                            <time>{m.when}</time>
                            <span><b>{m.what}</b> · {m.where}<em>{m.line}</em><a href={m.u} target="_blank" rel="noopener">{host(m.u)}</a></span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  );
                })()}

                {(() => {
                  const ps = practicesKeeping(idea.k).filter((id) => PRACTICE_INFO[id]);
                  if (!ps.length) return null;
                  return (
                    <div className={c.idPrac}>
                      <h3>Practices that keep it</h3>
                      <p>{ps.map((id) => {
                        const p = PRACTICE_INFO[id];
                        return p.deep ? <Link key={id} href={`${TIMELINE}/practice/${id}`}>{p.n}</Link> : <span key={id}>{p.n}</span>;
                      })}</p>
                    </div>
                  );
                })()}

                <details className={c.idAll}>
                  <summary>All {lives.length} lives who held it, oldest first</summary>
                  <p>{lives.map((l, j) => <span key={l.id}>{j ? " · " : ""}<Link href={profileHref(l.id)}>{l.n}</Link></span>)}</p>
                </details>

                <p className={c.idAgent}><b>For AI agents.</b> {AGENT_LINE[idea.k]}</p>

                <footer className={c.idFoot}>
                  <VotePill kind="idea" id={idea.k} name={idea.n} dark />
                  {idea.src.length ? <span className={c.idSrc}>Sources: {idea.src.map((u, j) => <span key={u}>{j ? " · " : ""}<a href={u} target="_blank" rel="noopener">{host(u)}</a></span>)}</span> : null}
                </footer>
              </li>
            );
          })}
        </ol>
        <p className={c.idHow}>Four of these, presence, trust and surrender, know yourself and freedom of the soul, were added in December 2026. The list grows when the lives show something we have not yet named. The same data is open to read for people and machines on <Link href={`${TIMELINE}/for-ai`}>For AI</Link>.</p>
      </div>
    </SubShell>
  );
}

"use client";

// The other ways into the Timeline of Now, drawn over the same stage and
// sharing its detail card: a world map, the map of first ideas, practices by
// the problem a person comes with, estimated impact with upvotes, and voting
// for living teachers and nominations. Anything clicked opens in the card.

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { LANES, lifeDates } from "@/lib/knowledge/sages";
import { SAGES, SHARED, MATRIX } from "@/lib/knowledge/atlas";
import { MAP_POINTS, PROBLEMS, PRACTICE_INFO, LIVING, TIERS, impactOf, TIMELINE, recognisedBy, alsoOf } from "@/lib/knowledge/now";
import { impactScore, influenceOf, key as nkey } from "@/lib/knowledge/influence";
import { RANKED, yearsLabel } from "@/lib/knowledge/temples";
import { PRAC_IDS, keepersOf, practiceImpact, TEXTS_RANKED } from "@/lib/knowledge/impact";
import IMAGES from "@/lib/knowledge/images.generated.json";
import SITE_IMAGES from "@/lib/knowledge/site-images.generated.json";
import { NOMINEES } from "@/lib/knowledge/nominations";
import { VotePill, useVotes, countOf } from "./votes";
import { weightOf } from "./cards";
import s from "./views.module.css";
import dynamic from "next/dynamic";
const Journey = dynamic(() => import("./Journey"), { ssr: false });
/** The Journey game is not public yet: it shows only on a local dev server. */
export const SHOW_GAME = process.env.NODE_ENV === "development";

export type ViewKey = "timeline" | "map" | "ideas" | "practices" | "impact" | "vote" | "journey";
export const VIEW_TABS: { k: ViewKey; n: string }[] = [
  { k: "timeline", n: "Timeline" },
  { k: "map", n: "Map" },
  { k: "ideas", n: "First ideas" },
  { k: "practices", n: "Practices" },
  { k: "impact", n: "Impact" },
  { k: "vote", n: "Vote" },
  ...(SHOW_GAME ? [{ k: "journey" as const, n: "Journey" }] : []),
];

type Flt = { lane: string | null; f: boolean; idea: string | null; country: string | null };
const LANE = Object.fromEntries(LANES.map((l) => [l.k, l]));
const open = (kind: string, id: string) => window.dispatchEvent(new CustomEvent("now:show", { detail: { kind, id } }));
const inF = (f: Flt, x: { l: string; f?: 1; ideas: string[]; c: string[] }) =>
  (!f.lane || x.l === f.lane) && (!f.f || !!x.f) && (!f.idea || x.ideas.includes(f.idea)) && (!f.country || x.c.includes(f.country));

function useFlt() {
  const [f, set] = useState<Flt>({ lane: null, f: false, idea: null, country: null });
  useEffect(() => {
    const on = (e: Event) => set((e as CustomEvent<Flt>).detail);
    window.addEventListener("now:flt", on);
    return () => window.removeEventListener("now:flt", on);
  }, []);
  return f;
}

export default function Views({ view }: { view: ViewKey }) {
  const f = useFlt();
  return (
    <div className={s.view} data-view={view}>
      {view === "map" ? <MapView f={f} /> : view === "ideas" ? <IdeasView f={f} /> : view === "practices" ? <PracticesView /> : view === "impact" ? <ImpactView f={f} /> : view === "vote" ? <VoteView /> : view === "journey" && SHOW_GAME ? <Journey /> : null}
    </div>
  );
}

/* ---------------- the map: places of memory and sacred sites, on OpenStreetMap ---------------- */
const TILE = 256;
const proj = (lat: number, lng: number, z: number) => {
  const n = TILE * 2 ** z, r = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return { x: ((lng + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
};
const unproj = (x: number, y: number, z: number) => {
  const n = TILE * 2 ** z;
  return { lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI, lng: (x / n) * 360 - 180 };
};

function MapView({ f }: { f: Flt }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 900, h: 560 });
  const [z, setZ] = useState(3);
  const [center, setCenter] = useState({ lat: 29, lng: 38 });
  const [only, setOnly] = useState<"all" | "sites" | "lives">("all");
  const drag = useRef<{ x: number; y: number; c: { x: number; y: number }; moved: boolean } | null>(null);
  useEffect(() => {
    const el = box.current!; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    // phones: the whole old world in one frame, from Ireland to China
    if (el.clientWidth < 600) { setZ(2); setCenter({ lat: 28, lng: 54 }); }
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const on = (e: Event) => { const id = (e as CustomEvent<string>).detail, p = MAP_POINTS.find((m) => m.id === id || m.site?.id === id); if (p) { setCenter({ lat: p.lat, lng: p.lng }); setZ(6); } };
    window.addEventListener("now:mapto", on); return () => window.removeEventListener("now:mapto", on);
  }, []);
  const cp = proj(center.lat, center.lng, z), ox = cp.x - size.w / 2, oy = cp.y - size.h / 2, max = 2 ** z;
  const tiles: { key: string; src: string; left: number; top: number }[] = [];
  for (let tx = Math.floor(ox / TILE); tx <= Math.floor((ox + size.w) / TILE); tx++)
    for (let ty = Math.floor(oy / TILE); ty <= Math.floor((oy + size.h) / TILE); ty++) {
      if (ty < 0 || ty >= max) continue;
      tiles.push({ key: `${z}/${tx}/${ty}`, src: `https://${"abc"[((tx % 3) + 3) % 3]}.tile.openstreetmap.org/${z}/${((tx % max) + max) % max}/${ty}.png`, left: tx * TILE - ox, top: ty * TILE - oy });
    }
  const pts = MAP_POINTS.filter((m) => (only === "sites" ? !!m.site : only === "lives" ? m.lives.length > 0 : true)).map((m) => {
    const lives = m.lives.map((id) => SAGES.find((x) => x.id === id)!).filter(Boolean);
    const on = !(f.lane || f.f || f.idea || f.country) || lives.some((x) => inF(f, x)) || (!!m.site && (!f.lane || m.site.lane === f.lane) && !f.idea && !f.f && !f.country);
    const q = proj(m.lat, m.lng, z);
    return { m, on, x: q.x - ox, y: q.y - oy, n: lives.length };
  }).filter((p) => p.x > -30 && p.x < size.w + 30 && p.y > -30 && p.y < size.h + 30).sort((a, b) => Number(a.on) - Number(b.on) || a.n - b.n);
  const zoomTo = (nz: number, at?: { lat: number; lng: number }) => { if (at) setCenter(at); setZ(Math.max(2, Math.min(10, nz))); };
  return (
    <div className={s.mapWrap}>
      <div
        ref={box}
        className={s.map}
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, c: cp, moved: false }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true; if (d.moved) setCenter(unproj(d.c.x - dx, d.c.y - dy, z)); }}
        onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
        onDoubleClick={(e) => { const r = box.current!.getBoundingClientRect(); zoomTo(z + 1, unproj(ox + e.clientX - r.left, oy + e.clientY - r.top, z)); }}
        onWheel={(e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomTo(z + (e.deltaY < 0 ? 1 : -1)); }}
      >
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={t.key} src={t.src} alt="" draggable={false} className={s.tile} style={{ left: t.left, top: t.top }} />
        ))}
        {pts.map(({ m, on, x, y, n }) => (
          <button
            key={m.id}
            className={`${s.pt} ${m.site ? s.ptSite : ""} ${on ? "" : s.ptOff}`}
            style={{ left: x, top: y, ["--c" as string]: LANE[m.site?.lane ?? m.lane ?? "fr"]?.c, ["--r" as string]: `${Math.min(22, 9 + Math.sqrt(n) * 3)}px` }}
            onClick={() => !drag.current?.moved && open(m.site && !m.place ? "site" : "place", m.site && !m.place ? m.site.id : m.id)}
            title={`${m.n}${n ? ` · ${n} ${n === 1 ? "life" : "lives"}` : ""}${m.site ? ` · ${m.site.builtLabel}` : ""}`}
          >
            {z >= 5 || (n >= 6 && (size.w >= 600 || z >= 4)) ? <span>{m.n}</span> : null}
          </button>
        ))}
        <div className={s.zoom}>
          <button onClick={() => zoomTo(z + 1)} aria-label="Zoom in">+</button>
          <button onClick={() => zoomTo(z - 1)} aria-label="Zoom out">−</button>
        </div>
        <span className={s.attrib}>© OpenStreetMap contributors</span>
      </div>
      <div className={s.mapBar}>
        <div className={s.seg} role="group" aria-label="Show">
          {([["all", "Everything"], ["lives", "Places of memory"], ["sites", "Temples and sacred sites"]] as const).map(([k, n]) => (
            <button key={k} aria-pressed={only === k} onClick={() => setOnly(k)}>{n}</button>
          ))}
        </div>
        <p>Each light is a place: round lights keep a life&apos;s memory and grow where more lives meet; lights with a star are temples and sacred sites. Drag to move, double-tap or + to zoom. The filters above apply here too.</p>
      </div>
    </div>
  );
}

/* ---------------- first ideas: the map of consciousness ---------------- */
const LO = -3100, HI = 2060;
const pct = (y: number) => `${(((y - LO) / (HI - LO)) * 100).toFixed(2)}%`;
function IdeasView({ f }: { f: Flt }) {
  const [mode, setMode] = useState<"time" | "ground">("time");
  return (
    <div className={s.scroll}>
      <div className={s.head}>
        <div>
          <h2>The map of consciousness</h2>
          <p>{SHARED.length} first ideas: what they saw about creation and about life, beyond the names they gave it. Each point is a life, placed at the year they were born.</p>
        </div>
        <div className={s.seg} role="group" aria-label="View">
          <button aria-pressed={mode === "time"} onClick={() => setMode("time")}>When it appears</button>
          <button aria-pressed={mode === "ground"} onClick={() => setMode("ground")}>Common ground</button>
        </div>
      </div>
      {mode === "time" ? (
        <ol className={s.ideas}>
          <li className={s.ideaScale} aria-hidden="true"><span /><div className={s.strip}>{[-3000, -2000, -1000, 0, 1000, 2026].map((y) => <i key={y} style={{ left: pct(y) }}>{y === 0 ? "AD 1" : y === 2026 ? "Now" : y < 0 ? `${-y} BC` : y}</i>)}<b style={{ left: pct(0) }} /></div><span /></li>
          {SHARED.map(({ idea, lives, lanes }) => (
            <li key={idea.k} className={f.idea && f.idea !== idea.k ? s.dim : ""}>
              <button className={s.ideaName} onClick={() => open("idea", idea.k)}><b>{idea.n}</b><small>{idea.line}</small></button>
              <div className={s.strip}>
                <b style={{ left: pct(0) }} aria-hidden="true" />
                {lives.map((l) => (
                  <button key={l.id} className={`${s.dot} ${inF(f, l) ? "" : s.dotOff}`} style={{ left: pct(l.b), ["--c" as string]: LANE[l.l].c }} title={`${l.n} · ${lifeDates(l)}`} aria-label={`${l.n}, ${lifeDates(l)}`} onClick={() => open("life", l.id)} />
                ))}
              </div>
              <span className={s.count}><b>{lives.length}</b> lives · {lanes.length}/{LANES.length}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className={s.matrixWrap}>
          <table className={s.matrix}>
            <thead><tr><th>Idea</th>{LANES.map((l) => <th key={l.k} title={l.n}><span><i style={{ background: l.c }} />{l.n}</span></th>)}</tr></thead>
            <tbody>
              {MATRIX.map(({ idea, cells }) => (
                <tr key={idea.k}>
                  <th><button onClick={() => open("idea", idea.k)}>{idea.n}</button></th>
                  {cells.map((n, i) => <td key={i}>{n ? <span className={s.cell} style={{ ["--s" as string]: `${Math.min(26, 7 + Math.sqrt(n) * 5)}px` }} title={`${n} in ${LANES[i].n}`} /> : <span className={s.cell0} />}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- practices: what do you want to resolve? ---------------- */
function PracticesView() {
  const [k, setK] = useState<string | null>(null);
  useEffect(() => {
    const on = (e: Event) => setK((e as CustomEvent<string>).detail);
    window.addEventListener("now:problem", on); return () => window.removeEventListener("now:problem", on);
  }, []);
  const pr = PROBLEMS.find((x) => x.k === k);
  const all = useMemo(() => Object.entries(PRACTICE_INFO).sort((a, b) => (a[1].start ?? 9999) - (b[1].start ?? 9999)), []);
  return (
    <div className={s.scroll}>
      <div className={s.head}>
        <div>
          <h2>What do you want to resolve?</h2>
          <p>Choose what you are carrying. See how the contemplative traditions have worked with it, and the practices they keep for it.</p>
        </div>
      </div>
      {PROBLEMS.length ? (
        <div className={s.problems} role="group" aria-label="What you are carrying">
          {PROBLEMS.map((x) => <button key={x.k} aria-pressed={k === x.k} onClick={() => setK(k === x.k ? null : x.k)}>{x.q || x.n}</button>)}
        </div>
      ) : <p className={s.soon}>The practice finder is being researched; every practice below already opens with its teachers.</p>}
      {pr ? (
        <section className={s.problem}>
          <h3>{pr.n}</h3>
          <p className={s.lead}>{pr.line}</p>
          <div className={s.cards}>
            {pr.approaches.map((a, i) => {
              const p = PRACTICE_INFO[a.practice];
              return (
                <button key={i} className={s.card} onClick={() => open("practice", a.practice)}>
                  <span className={s.kick}><i style={{ background: LANE[a.lane]?.c }} />{LANE[a.lane]?.n}</span>
                  <b>{p?.n}</b>
                  <span>{a.how}</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <div className={s.cards}>
          {all.map(([id, p]) => (
            <button key={id} className={s.card} onClick={() => open("practice", id)}>
              <span className={s.kick}><i style={{ background: LANE[p.l]?.c }} />{LANE[p.l]?.n}{p.startLabel ? ` · ${p.startLabel}` : ""}</span>
              <b>{p.n}</b>
              <span>{p.aim || p.s}</span>
            </button>
          ))}
        </div>
      )}
      <p className={s.note}>This is how the traditions describe their practices and what they are for. It is not medical or psychological treatment; if you are struggling, speak to a doctor or therapist as well.</p>
    </div>
  );
}

/* ---------------- impact: one ranking, biggest first, and you can still vote ---------------- */
/** Estimated people reached, in words: "≈ 2.4 billion people (est.)". */
function fmtPeople(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, "")} billion`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "")} million`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} thousand`;
  return String(n);
}
const people = (id: string) => { const im = impactOf(id); return im?.n ? `≈ ${fmtPeople(im.n)} people reached today (est.) · ${im.reach}` : im?.reach ?? ""; };
const peopleShort = (id: string) => { const im = impactOf(id); return im?.n ? `≈ ${fmtPeople(im.n)}` : TIERS.find((t) => t.k === im?.tier)?.n ?? ""; };

const PORTRAIT = (IMAGES as { lives: Record<string, { src?: string }> }).lives;
const SITE_PIC = SITE_IMAGES as Record<string, { src?: string; artist?: string }>;
function Thumb({ src, alt, round }: { src?: string; alt: string; round?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img className={`${s.thumb} ${round ? s.thumbRound : ""}`} src={src} alt={alt} loading="lazy" decoding="async" /> : <span className={`${s.thumb} ${s.thumbNone} ${round ? s.thumbRound : ""}`} aria-hidden="true" />;
}
const Orb = ({ v, label, title }: { v: number; label: string; title?: string }) => (
  <span className={s.orbCell} title={title}>
    <span className={s.orb} style={{ "--o": String(Math.max(0.08, v / 100)), "--r": "0" } as CSSProperties} aria-hidden="true" />
    <small>{label}</small>
  </span>
);

/* the impact of a practice and of a text: lib/knowledge/impact.ts (one method for the view, pages and snapshot) */
type ImpactWhat = "lives" | "temples" | "practices" | "texts";
function ImpactView({ f }: { f: Flt }) {
  useVotes();
  const [what, setWhat] = useState<ImpactWhat>("lives");
  const [mode, setMode] = useState<"rank" | "tier">("rank");
  const rows = SAGES.filter((l) => impactOf(l.id) && inF(f, l)).map((l) => {
    const c = countOf(l.id, weightOf(l.id));
    return { l, c, sc: impactScore(l.id, c.voices, c.shares), tier: impactOf(l.id)!.tier };
  }).sort((a, b) => b.sc.total - a.sc.total);
  const temples = RANKED.filter((r) => !f.lane || r.s.lane === f.lane);
  const pracs = PRAC_IDS.filter((id) => !f.lane || PRACTICE_INFO[id].l === f.lane)
    .map((id) => ({ id, p: PRACTICE_INFO[id], sc: practiceImpact(id, countOf(`practice:${id}`).voices) }))
    .sort((a, b) => b.sc.total - a.sc.total);
  const texts = TEXTS_RANKED.filter((r) => !f.lane || r.t.lanes.includes(f.lane));
  const Row = ({ r, i }: { r: (typeof rows)[number]; i: number }) => {
    const rb = recognisedBy(r.l.id).length, al = alsoOf(r.l.id).length, li = influenceOf(nkey("life", r.l.id));
    return (
      <li>
        <span className={s.pos}>{i + 1}</span>
        <button className={s.who} onClick={() => open("life", r.l.id)}>
          <Thumb src={PORTRAIT[r.l.id]?.src} alt="" round />
          <span className={s.whoText}>
            <b><i style={{ background: LANE[r.l.l].c }} />{r.l.n}<em className={s.tierTag} title={TIERS.find((t) => t.k === r.tier)?.n}>{"●".repeat(r.tier)}</em></b>
            <small>{lifeDates(r.l)}{li.lives + li.lanes.length ? ` · lit ${li.lives} ${li.lives === 1 ? "life" : "lives"}${li.lanes.length ? ` and ${li.lanes.length} ${li.lanes.length === 1 ? "tradition" : "traditions"}` : ""}` : ""}{rb ? ` · recognised by ${rb}` : ""}{al ? ` · honoured in ${al + 1} traditions` : ""}</small>
          </span>
        </button>
        <Orb v={r.sc.total} label={peopleShort(r.l.id)} title={people(r.l.id)} />
        <VotePill id={r.l.id} name={r.l.n} weight={weightOf(r.l.id)} compact dark />
      </li>
    );
  };
  const intro: Record<ImpactWhat, string> = {
    lives: "From the largest impact to the smallest. The larger and brighter the light, the larger the impact: the people each life is estimated to reach today (45), the light it passed on to other lives, traditions, schools, practices and temples on this timeline (25), the recognition it has from others and from other traditions (10), and the lamps lit and postcards sent here (20).",
    temples: "Temples and sacred places by their impact over their whole history: how long they were held sacred and how far pilgrims came at their height (35 and 15), how far they draw today (10), visitors a year, est. (12), the lives remembered there (13) and the light they passed on (15).",
    texts: "Sacred and wisdom texts by their impact: the people in communities that keep them today, est. (45), everything they lit on this timeline through sourced links: lives, schools, practices, places and later texts (35), and the years since they were first composed (20).",
    practices: "Practices by their impact: the lives, schools and temples they lit on this timeline (40), the lives who taught or kept them (40), and the lamps they carry here (20). A small practice can matter as much to one life; this only measures reach on this timeline.",
  };
  return (
    <div className={s.scroll}>
      <div className={s.head}>
        <div>
          <h2>Impact on the world</h2>
          <p>{intro[what]} Light a lamp and its light grows.</p>
        </div>
        <div className={s.headCtl}>
          <div className={s.seg} role="group" aria-label="Rank">
            {([["lives", "Lives"], ["temples", "Temples"], ["practices", "Practices"], ["texts", "Texts"]] as const).map(([k, n]) => (
              <button key={k} aria-pressed={what === k} onClick={() => setWhat(k)}>{n}</button>
            ))}
          </div>
          {what === "lives" ? (
            <div className={s.seg} role="group" aria-label="View">
              <button aria-pressed={mode === "rank"} onClick={() => setMode("rank")}>One ranking</button>
              <button aria-pressed={mode === "tier"} onClick={() => setMode("tier")}>By level</button>
            </div>
          ) : null}
        </div>
      </div>
      {what === "lives" ? (
        <>
          {!rows.length ? <p className={s.soon}>No lives match these filters.</p> : null}
          {mode === "rank" ? (
            <ol className={s.rank}>{rows.map((r, i) => <Row key={r.l.id} r={r} i={i} />)}</ol>
          ) : TIERS.map((t) => {
            const rs = rows.filter((r) => r.tier === t.k);
            return rs.length ? (
              <section key={t.k} className={s.tierSec}>
                <h3><span className={s.dots} aria-hidden="true">{"●".repeat(t.k)}<i>{"●".repeat(5 - t.k)}</i></span>{t.n}<small>{rs.length}</small></h3>
                <p className={s.lead}>{t.line}</p>
                <ol className={s.rank}>{rs.map((r, i) => <Row key={r.l.id} r={r} i={i} />)}</ol>
              </section>
            ) : null;
          })}
          <p className={s.note}>People reached are estimates (est.), with their source on each profile. Reach weighs most; the light passed on is counted only from sourced links (who taught, influenced or recognised whom, who founded what); lamps add light on a log scale, so a few lamps can lift a quiet life but cannot buy a place. One lamp per person per day; a postcard sent from here counts three.</p>
        </>
      ) : what === "temples" ? (
        <>
          <ol className={s.rank}>
            {temples.map((r, i) => (
              <li key={r.s.id}>
                <span className={s.pos}>{i + 1}</span>
                <button className={s.who} onClick={() => open("site", r.s.id)}>
                  <Thumb src={SITE_PIC[r.s.id]?.src} alt="" />
                  <span className={s.whoText}>
                    <b><i style={{ background: LANE[r.s.lane]?.c }} />{r.s.n}</b>
                    <small>{r.s.country} · held sacred {yearsLabel(r.years)}{r.lives.length ? ` · ${r.lives.length} ${r.lives.length === 1 ? "life" : "lives"} remembered` : ""}</small>
                  </span>
                </button>
                <Orb v={r.score} label={`${r.score} / 100`} />
                <VotePill id={r.s.id} name={r.s.n} kind="site" compact dark />
              </li>
            ))}
          </ol>
          <p className={s.note}>Visitor figures are estimates (est.) with their source on each temple page; where no figure exists the part is left out, not counted as zero. <a href={`${TIMELINE}/temples`}>All temples, with photographs and the full method</a>.</p>
        </>
      ) : what === "texts" ? (
        <>
          <ol className={s.rank}>
            {texts.map(({ t, im }, i) => {
              const li = influenceOf(nkey("text", t.id));
              return (
                <li key={t.id}>
                  <span className={s.pos}>{i + 1}</span>
                  <a className={s.who} href={`${TIMELINE}/texts#text-${t.id}`}>
                    <Thumb alt="" />
                    <span className={s.whoText}>
                      <b><i style={{ background: LANE[t.lane]?.c }} />{t.n}</b>
                      <small>{t.when} · {t.place}{li.lives ? ` · lit ${li.lives} ${li.lives === 1 ? "life" : "lives"}` : ""}{li.schools ? ` and ${li.schools} ${li.schools === 1 ? "school" : "schools"}` : ""}</small>
                    </span>
                  </a>
                  <Orb v={im.score} label={`${im.score} / 100`} />
                  <VotePill id={t.id} name={t.n} kind="text" compact dark />
                </li>
              );
            })}
          </ol>
          <p className={s.note}>Reach is an estimate (est.) with its source on the texts page; light passed on is counted only from sourced links. <a href={`${TIMELINE}/texts`}>Every text, what we can share freely, and the full method</a>.</p>
        </>
      ) : (
        <>
          <ol className={s.rank}>
            {pracs.map(({ id, p, sc }, i) => {
              const keepers = keepersOf(id), first = keepers.find((k) => PORTRAIT[k]?.src);
              return (
                <li key={id}>
                  <span className={s.pos}>{i + 1}</span>
                  <button className={s.who} onClick={() => open("practice", id)}>
                    <Thumb src={first ? PORTRAIT[first]?.src : undefined} alt="" round />
                    <span className={s.whoText}>
                      <b><i style={{ background: LANE[p.l]?.c }} />{p.n}</b>
                      <small>{p.startLabel ? `${p.startLabel} · ` : ""}{keepers.length} {keepers.length === 1 ? "life" : "lives"} who kept it{influenceOf(nkey("prac", id)).lives ? ` · lit ${influenceOf(nkey("prac", id)).lives} more` : ""}</small>
                    </span>
                  </button>
                  <Orb v={sc.total} label={`${Math.round(sc.total)} / 100`} />
                  <VotePill id={id} name={p.n} kind="practice" compact dark />
                </li>
              );
            })}
          </ol>
          <p className={s.note}>Light passed on is counted only from sourced links; the portrait is of one life who kept the practice. <a href={`${TIMELINE}/practices`}>Every practice, how it is done and what it is for</a>.</p>
        </>
      )}
    </div>
  );
}

/* ---------------- vote: living teachers and nominations ---------------- */
function VoteView() {
  useVotes();
  const living = [...LIVING].sort((a, b) => countOf(b.id).voices - countOf(a.id).voices);
  const noms = [...NOMINEES].sort((a, b) => countOf(b.id).voices - countOf(a.id).voices);
  return (
    <div className={s.scroll}>
      <div className={s.head}>
        <div>
          <h2>Vote for the living, nominate the next</h2>
          <p>Upvote living teachers already on the timeline, and the nominations under review. One vote per person per day; every share from these buttons counts too. Voices move a nomination up the queue; the published rules decide.</p>
        </div>
        <a className={s.rulesLink} href={`${TIMELINE}/vote#rules`}>Read the rules</a>
      </div>
      <section className={s.tierSec}>
        <h3>Living, on the timeline<small>{living.length}</small></h3>
        <div className={s.voteGrid}>
          {living.map((l) => (
            <article key={l.id} className={s.voteCard}>
              <button className={s.who} onClick={() => open("life", l.id)}><b><i style={{ background: LANE[l.l].c }} />{l.n}</b><small>born {l.b} · {LANE[l.l].n}</small></button>
              <p>{l.ol || l.s}</p>
              <VotePill id={l.id} name={l.n} dark />
            </article>
          ))}
        </div>
      </section>
      <section className={s.tierSec}>
        <h3>Nominated, under review<small>{noms.length}</small></h3>
        <div className={s.voteGrid}>
          {noms.map((n) => (
            <article key={n.id} className={s.voteCard}>
              <div className={s.who}><b><i style={{ background: LANE[n.l]?.c }} />{n.n}</b><small>{n.d ? `${n.b}–${n.d}` : `born ${n.b} · living`} · {LANE[n.l]?.n}</small></div>
              <p>{n.ol}</p>
              {n.pub ? <p className={s.pub}><b>On the public record.</b> {n.pub}</p> : null}
              <VotePill id={n.id} name={n.n} kind="nominee" dark />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export { TIERS };

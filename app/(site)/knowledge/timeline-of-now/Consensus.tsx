"use client";

// A picture of reality by consensus: the first ideas, ranked by how
// many of the teachers on the timeline held them. Agreement, not proof.
// Three ways to count (each teacher one voice, each tradition one voice, or
// weighted by reach today), a bar for how much agreement you require, the
// centuries played forward, a random council of twelve, and your own picture.

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import s from "./consensus.module.css";
import { shareLink, trackShare } from "@/lib/share-tracking";
import MosaicScene, { type Strength } from "./MosaicScene";

export type CIdea = { k: string; n: string; line: string; story: string; first?: { id: string; n: string } };
export type CLife = { id: string; n: string; l: string; b: number; w: number; ideas: number[] };
export type CLane = { k: string; n: string; c: string };
type Mode = "teachers" | "traditions" | "reach";
const MODES: { k: Mode; n: string; hint: string }[] = [
  { k: "teachers", n: "Each teacher one voice", hint: "Every life on the timeline counts the same." },
  { k: "traditions", n: "Each tradition one voice", hint: "Each tradition counts the same, however many lives it has here." },
  { k: "reach", n: "Weighted by reach", hint: "Lives that reach more people today count more (est.)." },
];
const LO = -3000, HI = 2026;
const yl = (y: number) => (y < 0 ? `${-y} BC` : `AD ${y}`);
const pct = (x: number) => `${Math.round(x * 100)}%`;
const W = 760, H = 600, CX = W / 2, CY = H / 2;

function score(ideaIx: number, set: CLife[], mode: Mode, lanes: CLane[]) {
  if (!set.length) return 0;
  if (mode === "teachers") return set.filter((l) => l.ideas.includes(ideaIx)).length / set.length;
  if (mode === "reach") { const tot = set.reduce((a, l) => a + l.w, 0); return set.filter((l) => l.ideas.includes(ideaIx)).reduce((a, l) => a + l.w, 0) / tot; }
  const per = lanes.map((ln) => set.filter((l) => l.l === ln.k)).filter((g) => g.length);
  return per.reduce((a, g) => a + g.filter((l) => l.ideas.includes(ideaIx)).length / g.length, 0) / per.length;
}
/** where an idea of a given rank sits: the strongest at the centre, then two rings */
function slot(rank: number) {
  if (rank === 0) return { x: CX, y: CY };
  if (rank <= 4) { const a = -Math.PI / 2 + ((rank - 1) / 4) * Math.PI * 2 + Math.PI / 4; return { x: CX + Math.cos(a) * 140, y: CY + Math.sin(a) * 118 }; }
  const a = -Math.PI / 2 + ((rank - 5) / 10) * Math.PI * 2; return { x: CX + Math.cos(a) * 300, y: CY + Math.sin(a) * 238 };
}

export default function Consensus({ ideas, lives, lanes, base }: { ideas: CIdea[]; lives: CLife[]; lanes: CLane[]; base: string }) {
  const [mode, setMode] = useState<Mode>("teachers");
  const [bar, setBar] = useState(0.15);
  const [year, setYear] = useState(HI);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [mine, setMine] = useState<number[]>([]);
  const [council, setCouncil] = useState<{ lives: CLife[]; key: number } | null>(null);
  const [landed, setLanded] = useState(false);
  const [view, setView] = useState<"picture" | "map">("picture");

  // a shared picture arrives as ?mine=one,within
  useEffect(() => {
    const sp = new URLSearchParams(location.search), b = sp.get("bar");
    if (b != null && !isNaN(+b)) queueMicrotask(() => setBar(Math.max(0, Math.min(60, +b)) / 100));
    const q = sp.get("mine");
    if (q) queueMicrotask(() => setMine(q.split(",").map((k) => ideas.findIndex((i) => i.k === k)).filter((i) => i >= 0)));
  }, [ideas]);

  const set = useMemo(() => lives.filter((l) => l.b <= year), [lives, year]);
  const ranked = useMemo(() => ideas.map((_, i) => ({ i, v: score(i, set, mode, lanes) })).sort((a, b) => b.v - a.v), [ideas, set, mode, lanes]);
  const rankOf = useMemo(() => { const m = new Map<number, number>(); ranked.forEach((r, j) => m.set(r.i, j)); return m; }, [ranked]);
  const max = Math.max(0.01, ranked[0]?.v ?? 0.01);
  const core = ranked.filter((r) => r.v >= bar);
  const strengths = useMemo(() => Object.fromEntries(ranked.map((r) => [ideas[r.i].k, { v: r.v, rel: r.v / max, on: r.v >= bar } as Strength])), [ranked, ideas, max, bar]);
  const names = useMemo(() => Object.fromEntries(ideas.map((i) => [i.k, i.n])), [ideas]);

  // orbs glide to their new rank
  const target = useMemo(() => ideas.map((_, i) => slot(rankOf.get(i) ?? 14)), [ideas, rankOf]);
  const [pos, setPos] = useState(target);
  const posRef = useRef(pos);
  useEffect(() => {
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = () => {
      let moving = false;
      const next = posRef.current.map((p, i) => {
        const t = target[i]; const k = reduce ? 1 : 0.14;
        const x = p.x + (t.x - p.x) * k, y = p.y + (t.y - p.y) * k;
        if (Math.abs(t.x - x) > 0.4 || Math.abs(t.y - y) > 0.4) moving = true;
        return moving ? { x, y } : { x: t.x, y: t.y };
      });
      posRef.current = next; setPos(next);
      if (moving) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  // play the centuries: watch agreement gather
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setYear((y) => { if (y >= HI) { setPlaying(false); return HI; } return Math.min(HI, y + 40); }), 60);
    return () => clearInterval(id);
  }, [playing]);

  // ideas that travel together: how many lives hold both
  const pairs = useMemo(() => {
    const out: { a: number; b: number; n: number }[] = [];
    for (let a = 0; a < ideas.length; a++) for (let b = a + 1; b < ideas.length; b++) {
      const n = set.filter((l) => l.ideas.includes(a) && l.ideas.includes(b)).length;
      if (n >= 3) out.push({ a, b, n });
    }
    return out.sort((x, y) => y.n - x.n).slice(0, 24);
  }, [ideas, set]);
  const pmax = Math.max(1, ...pairs.map((p) => p.n));

  const callCouncil = () => {
    const pool = [...set]; const pick: CLife[] = [];
    while (pick.length < 12 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    setLanded(false); setCouncil({ lives: pick, key: Date.now() });
    setTimeout(() => setLanded(true), 60);
  };
  const tally = useMemo(() => {
    if (!council) return [];
    return ideas.map((_, i) => ({ i, n: council.lives.filter((l) => l.ideas.includes(i)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  }, [council, ideas]);

  // your own picture
  const kin = useMemo(() => {
    if (!mine.length) return [];
    return lives.map((l) => {
      const inter = l.ideas.filter((i) => mine.includes(i)).length, uni = new Set([...l.ideas, ...mine]).size;
      return { l, j: uni ? inter / uni : 0 };
    }).filter((x) => x.j > 0).sort((a, b) => b.j - a.j || b.l.w - a.l.w).slice(0, 5);
  }, [mine, lives]);
  const agree = mine.filter((i) => core.some((c) => c.i === i)).length;
  const toggleMine = (i: number) => setMine((m) => (m.includes(i) ? m.filter((x) => x !== i) : [...m, i]));
  const shareMine = async () => {
    const raw = `${location.origin}${base}/consensus?mine=${mine.map((i) => ideas[i].k).join(",")}#yours`;
    const text = `My picture of reality: ${mine.map((i) => ideas[i].n).join(", ")}. Closest to me on the Timeline of Now: ${kin.slice(0, 3).map((x) => x.l.n).join(", ")}.`;
    const native = "share" in navigator, ch = native ? "native" : "copy", m = shareLink(raw, ch), url = m.url;
    try { if (native) { await navigator.share({ title: "My picture of reality", text, url }); trackShare({ key: "consensus:mine", channel: ch, sid: m.sid, gen: m.gen }); return; } } catch { /* cancelled */ return; }
    navigator.clipboard?.writeText(`${text} ${url}`).catch(() => {});
    trackShare({ key: "consensus:mine", channel: ch, sid: m.sid, gen: m.gen });
  };

  const oi = open != null ? ideas[open] : null;
  const laneShare = (i: number) => lanes.map((ln) => { const g = set.filter((l) => l.l === ln.k); return { ln, v: g.length ? g.filter((l) => l.ideas.includes(i)).length / g.length : 0, n: g.length }; }).filter((x) => x.n);

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.seg} role="group" aria-label="How to count agreement">
          {MODES.map((m) => <button key={m.k} aria-pressed={mode === m.k} onClick={() => setMode(m.k)} title={m.hint}>{m.n}</button>)}
        </div>
        <label className={s.range}>
          <span>Agreement you require: <b>{pct(bar)}</b></span>
          <input type="range" min={0} max={60} step={1} value={Math.round(bar * 100)} onChange={(e) => setBar(+e.target.value / 100)} />
        </label>
        <label className={s.range}>
          <span>Teachers born up to <b>{yl(year)}</b> · {set.length} lives</span>
          <span className={s.yearRow}>
            <input type="range" min={LO} max={HI} step={10} value={year} onChange={(e) => { setPlaying(false); setYear(+e.target.value); }} />
            <button className={s.play} onClick={() => { if (year >= HI) setYear(LO); setPlaying((p) => !p); }} aria-label={playing ? "Pause" : "Play the centuries"}>{playing ? "❚❚" : "▶"}</button>
          </span>
        </label>
      </div>

      <div className={s.tabs} role="group" aria-label="View">
        <button aria-pressed={view === "picture"} onClick={() => setView("picture")}>The picture</button>
        <button aria-pressed={view === "map"} onClick={() => setView("map")}>The map of ideas</button>
      </div>
      <div className={`${s.stage} ${view === "picture" ? s.stageWide : ""}`}>
        {view === "picture" ? (
          <div>
            <MosaicScene st={strengths} names={names} bar={bar} picked={open != null ? ideas[open].k : null} pick={(k) => setOpen(ideas.findIndex((i) => i.k === k))} />
            <p className={s.legend}>Reality as they agreed on it, laid in tesserae. Every part of the picture is one idea and shines as brightly as the agreement behind it. The less agreement you require, the more of it is lit; set the bar to 0% and nothing is held back. Tap any part to see who held it.</p>
          </div>
        ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className={s.svg} role="img" aria-label={`Ideas ranked by agreement: ${ranked.slice(0, 5).map((r) => `${ideas[r.i].n} ${pct(r.v)}`).join(", ")}`}>
          <defs>
            <radialGradient id="cgOrb"><stop offset="0" stopColor="#fffaf0" /><stop offset=".25" stopColor="#fff3d0" /><stop offset=".6" stopColor="#e5c98a" stopOpacity=".55" /><stop offset="1" stopColor="#c9a063" stopOpacity="0" /></radialGradient>
            <radialGradient id="cgCore"><stop offset="0" stopColor="#e5c98a" stopOpacity=".16" /><stop offset="1" stopColor="#e5c98a" stopOpacity="0" /></radialGradient>
          </defs>
          {/* the core: everything that clears the bar */}
          {(() => { const far = Math.max(60, ...core.map((c) => Math.hypot(pos[c.i].x - CX, (pos[c.i].y - CY) * 1.2))); return <ellipse cx={CX} cy={CY} rx={far + 46} ry={(far + 46) / 1.2} fill="url(#cgCore)" stroke="#e5c98a" strokeOpacity=".35" strokeDasharray="3 6" className={s.coreRing} />; })()}
          {pairs.map((p) => <line key={`${p.a}-${p.b}`} x1={pos[p.a].x} y1={pos[p.a].y} x2={pos[p.b].x} y2={pos[p.b].y} stroke="#c9a063" strokeOpacity={0.08 + 0.32 * (p.n / pmax)} strokeWidth={0.6 + 2 * (p.n / pmax)} />)}
          {council && tally.map((t) => (
            <g key={`c${council.key}-${t.i}`}>{council.lives.filter((l) => l.ideas.includes(t.i)).map((l, j) => {
              const a = (j / 12) * Math.PI * 2 + t.i, sx = CX + Math.cos(a) * 420, sy = CY + Math.sin(a) * 340;
              return <circle key={l.id} r={3.2} fill={lanes.find((x) => x.k === l.l)?.c} className={s.mote} style={{ transform: `translate(${landed ? pos[t.i].x + Math.cos(a) * 14 : sx}px, ${landed ? pos[t.i].y + Math.sin(a) * 14 : sy}px)`, transitionDelay: `${j * 90}ms` }} />;
            })}</g>
          ))}
          {ideas.map((idea, i) => {
            const v = ranked.find((r) => r.i === i)!.v, rel = v / max, inCore = v >= bar, r = 10 + 34 * Math.sqrt(rel), p = pos[i], isMine = mine.includes(i);
            return (
              <g key={idea.k} className={`${s.orbG} ${inCore ? s.on : s.off}`} onClick={() => setOpen(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(i); } }} tabIndex={0} role="button" aria-label={`${idea.n}: ${pct(v)} agreement`}>
                <circle cx={p.x} cy={p.y} r={r * 2.1} fill="url(#cgOrb)" opacity={inCore ? 0.55 + 0.45 * rel : 0.18} />
                <circle cx={p.x} cy={p.y} r={Math.max(3, r * 0.32)} fill={inCore ? "#fffaf0" : "rgba(250,243,228,.45)"} />
                {isMine ? <circle cx={p.x} cy={p.y} r={r * 0.7} fill="none" stroke="#ffffff" strokeWidth={1.4} strokeDasharray="2 3" /> : null}
                {open === i ? <circle cx={p.x} cy={p.y} r={r * 0.95} fill="none" stroke="#f3dfa6" strokeWidth={1.6} /> : null}
                <text x={p.x} y={p.y + r * 0.32 + 20} textAnchor="middle" className={s.lbl} style={{ fontSize: 12 + 6 * rel }}>{idea.n}</text>
                <text x={p.x} y={p.y + r * 0.32 + 36} textAnchor="middle" className={s.pct}>{pct(v)}</text>
              </g>
            );
          })}
        </svg>
        )}

        <aside className={s.side}>
          {oi && open != null ? (
            <div className={s.panel}>
              <button className={s.x} onClick={() => setOpen(null)} aria-label="Close">×</button>
              <p className={s.kick}>#{(rankOf.get(open) ?? 0) + 1} by agreement · {pct(ranked.find((r) => r.i === open)!.v)}</p>
              <h3>{oi.n}</h3>
              <p>{oi.line}</p>
              <div className={s.lanes}>{laneShare(open).map((x) => <span key={x.ln.k} title={`${x.ln.n}: ${pct(x.v)}`}><i style={{ background: x.ln.c, height: `${Math.max(4, x.v * 56)}px`, opacity: x.v ? 1 : 0.25 }} /></span>)}</div>
              <p className={s.small}>How much each tradition holds it, among its lives here.</p>
              {oi.first ? <p className={s.small}>First on the timeline: <Link href={`${base}/${oi.first.id}`}>{oi.first.n}</Link></p> : null}
              <p className={s.who}>{set.filter((l) => l.ideas.includes(open)).sort((a, b) => b.w - a.w).slice(0, 10).map((l, j) => <span key={l.id}>{j ? " · " : ""}<Link href={`${base}/${l.id}`}>{l.n}</Link></span>)}</p>
              {oi.story ? <details><summary>How it travelled</summary><p className={s.small}>{oi.story}</p></details> : null}
            </div>
          ) : (
            <div className={s.panel}>
              <p className={s.kick}>The picture of reality, by agreement</p>
              {core.length ? (
                <ol className={s.creed}>{core.map((c) => <li key={c.i}><button onClick={() => setOpen(c.i)}><b>{ideas[c.i].line}</b><small>{pct(c.v)} · {ideas[c.i].n}</small></button></li>)}</ol>
              ) : <p>No idea reaches this much agreement. Lower the bar.</p>}
              <p className={s.small}>{core.length} of {ideas.length} ideas reach {pct(bar)} agreement {mode === "traditions" ? "across traditions" : mode === "reach" ? "weighted by reach" : "among teachers"}{year < HI ? `, counting lives born up to ${yl(year)}` : ""}. Tap any light to see who held it.</p>
            </div>
          )}
          <div className={s.panel}>
            <p className={s.kick}>Ask the council</p>
            <p className={s.small}>Twelve teachers drawn at random from {set.length}. What do they agree on?</p>
            <button className={s.btn} onClick={callCouncil}>{council ? "Call another council" : "Call a council of twelve"}</button>
            {council ? (
              <>
                <p className={s.who}>{council.lives.map((l, j) => <span key={l.id}>{j ? " · " : ""}<Link href={`${base}/${l.id}`}><i style={{ background: lanes.find((x) => x.k === l.l)?.c }} />{l.n}</Link></span>)}</p>
                {tally[0] ? <p className={s.verdict}>{tally[0].n} of 12 hold <b>{ideas[tally[0].i].n}</b>{tally[1] ? <>, {tally[1].n} hold <b>{ideas[tally[1].i].n}</b></> : null}.</p> : <p className={s.small}>This council shares no first idea.</p>}
              </>
            ) : null}
          </div>
        </aside>
      </div>

      <section id="yours" className={s.yours} aria-labelledby="yours-h">
        <h3 id="yours-h">Where do you stand?</h3>
        <p className={s.small}>Choose what you hold to be true. We find the teachers whose outlook is closest to yours.</p>
        <div className={s.chips}>{ideas.map((idea, i) => <button key={idea.k} aria-pressed={mine.includes(i)} onClick={() => toggleMine(i)} title={idea.line}>{idea.n}</button>)}</div>
        {mine.length ? (
          <div className={s.result}>
            <p>Your picture shares <b>{agree} of {core.length}</b> ideas with the consensus above.</p>
            {kin.length ? <p>Closest to you: {kin.map((x, j) => <span key={x.l.id}>{j ? " · " : ""}<Link href={`${base}/${x.l.id}`}>{x.l.n}</Link> <small>{pct(x.j)}</small></span>)}</p> : null}
            <button className={s.btn} onClick={shareMine}>Share my picture</button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

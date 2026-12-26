"use client";

// Journey: the game view of the Timeline of Now. A lamp-bearer walks through
// five thousand years. Each life met gives a quality and a line to keep; the
// first life of each tradition gives that tradition's gift. Inner adversaries,
// named by the traditions themselves, block the path; they are met with the
// tradition's own remedy and become allies. Nothing is killed. Progress stays
// in this browser only. Simple canvas, keyboard or touch.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { STATIONS, QUALITIES, LANE_GIFT, ADVERSARIES, laneName, laneColour, srcList, allyShort, type Quality, type Adversary } from "@/lib/knowledge/journey";
import { SITES, profileHref } from "@/lib/knowledge/now";
import s from "./journey.module.css";

const GAP = 260, START = 340, KEY = "lr-journey";
type Obj = { t: "life"; i: number; x: number } | { t: "foe"; lane: string; a: Adversary; x: number };
type Save = { x: number; met: string[]; allies: string[]; q: Record<Quality, number>; light: number; items: string[] };
const fresh = (): Save => ({ x: 60, met: [], allies: [], q: { stillness: 0, compassion: 0, insight: 0, courage: 0, devotion: 0, wonder: 0 }, light: 5, items: [] });

// the path: lives in order, an adversary of the coming tradition after every third life
const OBJS: Obj[] = (() => {
  const out: Obj[] = []; let x = START; const used = new Set<string>();
  STATIONS.forEach((st, i) => {
    if (i && i % 3 === 0) {
      const a = ADVERSARIES(st.l).find((f) => !used.has(st.l + f.k));
      if (a) { used.add(st.l + a.k); out.push({ t: "foe", lane: st.l, a, x }); x += GAP * 0.8; }
    }
    out.push({ t: "life", i, x }); x += GAP;
  });
  return out;
})();
const END = (OBJS.at(-1)?.x ?? 1000) + 500;
const lifeXs = OBJS.filter((o) => o.t === "life").map((o) => ({ x: o.x, y: STATIONS[(o as { i: number }).i].b }));
/** The year at a point on the path, between the lives either side. */
function yearAt(x: number) {
  if (x <= lifeXs[0].x) return lifeXs[0].y;
  for (let j = 1; j < lifeXs.length; j++) if (x < lifeXs[j].x) { const a = lifeXs[j - 1], b = lifeXs[j]; return a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y); }
  return 2026;
}
const yrLabel = (y: number) => (y < 0 ? `${Math.round(-y)} BC` : `AD ${Math.round(y)}`);
const ERAS: [string, number][] = [["Ancient Egypt", -3000], ["The Axial Age", -600], ["Life of Christ", -4], ["Apostles and desert", 60], ["Mystics' millennium", 600], ["Modern sages", 1700], ["Now", 1950]];
const eraX = (y: number) => lifeXs.find((p) => p.y >= y)?.x ?? END - 400;

export default function Journey() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [save, setSave] = useState<Save>(fresh);
  const st = useRef<Save>(save);
  const [meet, setMeet] = useState<Obj | null>(null);
  const [pick, setPick] = useState<{ ok: boolean; line: string } | null>(null);
  const [intro, setIntro] = useState(true);
  const [toast, setToast] = useState("");
  const keys = useRef({ l: false, r: false });
  const near = useRef<Obj | null>(null);
  const meetRef = useRef<Obj | null>(null);
  useEffect(() => { meetRef.current = meet; }, [meet]);

  const commit = useCallback((f: (x: Save) => Save) => {
    st.current = f(st.current); setSave(st.current);
    try { localStorage.setItem(KEY, JSON.stringify(st.current)); } catch { /* private mode */ }
  }, []);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v.x === "number") { st.current = { ...fresh(), ...v }; setSave(st.current); setIntro(false); } } catch { /* nothing saved */ }
  }, []);
  const say = (t: string) => { setToast(t); setTimeout(() => setToast((c) => (c === t ? "" : c)), 2600); };

  const open = useCallback((o: Obj | null) => {
    if (!o) return;
    setPick(null); setMeet(o);
    if (o.t === "life") {
      const stn = STATIONS[o.i];
      if (!st.current.met.includes(stn.id)) {
        const gift = LANE_GIFT(stn.l), first = !STATIONS.some((x) => x.l === stn.l && st.current.met.includes(x.id));
        commit((v) => ({ ...v, met: [...v.met, stn.id], q: { ...v.q, [stn.quality]: v.q[stn.quality] + 1 }, light: Math.min(9, v.light + 1), items: first && gift && !v.items.includes(gift.item) ? [...v.items, gift.item] : v.items }));
      }
    }
  }, [commit]);

  // the game loop
  useEffect(() => {
    const c = cv.current!, g = c.getContext("2d")!;
    let W = 0, H = 0, raf = 0, t0 = performance.now(), cam = st.current.x - 200, vx = 0, walk = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: 140 }, (_, i) => ({ x: (i * 997) % 2000, y: ((i * 613) % 1000) / 1000, r: 0.4 + ((i * 37) % 10) / 12 }));
    const size = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    size(); const ro = new ResizeObserver(size); ro.observe(c);
    const kd = (e: KeyboardEvent) => {
      if (!c.isConnected || (e.target as HTMLElement)?.closest?.("input,textarea")) return;
      if (e.key === "ArrowLeft" || e.key === "a") { keys.current.l = true; e.preventDefault(); }
      if (e.key === "ArrowRight" || e.key === "d") { keys.current.r = true; e.preventDefault(); }
      if ((e.key === "Enter" || e.key === " " || e.key === "e") && !meetRef.current && near.current) { open(near.current); e.preventDefault(); }
    };
    const ku = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "a") keys.current.l = false; if (e.key === "ArrowRight" || e.key === "d") keys.current.r = false; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);

    const ground = () => H * 0.8;
    function hills(par: number, amp: number, base: number, col: string, f: number) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W + 8; x += 8) { const wx = x + cam * par; g.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(wx * f) * Math.cos(wx * f * 0.37))); }
      g.lineTo(W, H); g.fill();
    }
    function silhouette(kind: string, lane: string, x: number, y: number, h: number) {
      g.beginPath();
      if (lane === "eg" || /pyramid/i.test(kind)) { g.moveTo(x - h * 0.8, y); g.lineTo(x, y - h); g.lineTo(x + h * 0.8, y); }
      else if (lane === "is" || /mosque|shrine|tomb/i.test(kind)) { g.rect(x - h * 0.45, y - h * 0.45, h * 0.9, h * 0.45); g.moveTo(x - h * 0.4, y - h * 0.45); g.arc(x, y - h * 0.45, h * 0.4, Math.PI, 0); g.rect(x + h * 0.55, y - h * 1.1, h * 0.1, h * 1.1); }
      else if (lane === "bu" || /stupa/i.test(kind)) { g.rect(x - h * 0.6, y - h * 0.2, h * 1.2, h * 0.2); g.moveTo(x - h * 0.5, y - h * 0.2); g.arc(x, y - h * 0.2, h * 0.5, Math.PI, 0); g.rect(x - h * 0.05, y - h * 1.05, h * 0.1, h * 0.4); }
      else if (lane === "cn" || lane === "ja") { for (let k = 0; k < 3; k++) { const w = h * (0.9 - k * 0.22), yy = y - k * h * 0.32; g.moveTo(x - w, yy - h * 0.2); g.lineTo(x + w, yy - h * 0.2); g.lineTo(x + w * 0.7, yy - h * 0.32); g.lineTo(x - w * 0.7, yy - h * 0.32); g.rect(x - w * 0.55, yy - h * 0.2, w * 1.1, h * 0.2); } }
      else if (lane === "ch") { g.rect(x - h * 0.5, y - h * 0.55, h, h * 0.55); g.moveTo(x - h * 0.55, y - h * 0.55); g.lineTo(x, y - h * 0.85); g.lineTo(x + h * 0.55, y - h * 0.55); g.rect(x - h * 0.04, y - h * 1.15, h * 0.08, h * 0.3); g.rect(x - h * 0.13, y - h * 1.05, h * 0.26, h * 0.06); }
      else { g.rect(x - h * 0.6, y - h * 0.5, h * 1.2, h * 0.5); g.moveTo(x - h * 0.7, y - h * 0.5); g.lineTo(x, y - h * 0.8); g.lineTo(x + h * 0.7, y - h * 0.5); }
      g.fill();
    }
    function figure(x: number, y: number, col: string, glow: number, tm: number, met: boolean) {
      const pulse = reduce ? 1 : 1 + 0.08 * Math.sin(tm / 500 + x);
      const r = g.createRadialGradient(x, y - 34, 2, x, y - 34, 46 * pulse);
      r.addColorStop(0, `rgba(243,223,166,${0.55 * glow})`); r.addColorStop(1, "rgba(243,223,166,0)");
      g.fillStyle = r; g.beginPath(); g.arc(x, y - 34, 46 * pulse, 0, 7); g.fill();
      g.fillStyle = col; g.beginPath(); g.moveTo(x - 11, y); g.quadraticCurveTo(x, y - 46, x + 11, y); g.fill();
      g.fillStyle = "#faf3e4"; g.beginPath(); g.arc(x, y - 44, 6.5, 0, 7); g.fill();
      if (met) { g.fillStyle = "#f3dfa6"; g.beginPath(); g.arc(x + 16, y - 4, 3, 0, 7); g.fill(); }
    }
    function mist(x: number, y: number, tm: number, ally: boolean, col: string) {
      if (ally) {
        const r = g.createRadialGradient(x, y - 30, 1, x, y - 30, 26); r.addColorStop(0, "rgba(255,246,220,.95)"); r.addColorStop(0.4, col); r.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = r; g.beginPath(); g.arc(x, y - 30, 26, 0, 7); g.fill(); return;
      }
      for (let k = 0; k < 9; k++) {
        const a = tm / (reduce ? 1e9 : 900) + k * 0.7, rr = 14 + (k % 3) * 7;
        g.fillStyle = `rgba(${18 + k * 3},${12 + k * 2},${10 + k * 2},0.42)`;
        g.beginPath(); g.arc(x + Math.cos(a) * 14, y - 34 + Math.sin(a * 1.3) * 12, rr, 0, 7); g.fill();
      }
      g.fillStyle = "rgba(229,201,138,.75)"; g.beginPath(); g.arc(x - 6, y - 38, 1.8, 0, 7); g.arc(x + 6, y - 38, 1.8, 0, 7); g.fill();
    }
    function frame(tm: number) {
      const dt = Math.min(48, tm - t0); t0 = tm;
      const S = st.current, busy = !!meetRef.current;
      const want = busy ? 0 : (keys.current.r ? 1 : 0) - (keys.current.l ? 1 : 0);
      vx += (want * 0.42 - vx) * 0.18;
      let nx = Math.max(40, Math.min(END, S.x + vx * dt));
      // an untransformed adversary blocks the way until it is met
      const block = OBJS.find((o) => o.t === "foe" && !S.allies.includes(o.lane + ":" + o.a.k) && nx > o.x - 46 && S.x <= o.x - 46);
      if (block) { nx = block.x - 46; if (want > 0 && !busy) open(block); }
      if (nx !== S.x) { S.x = nx; walk += Math.abs(vx) * dt; }
      cam += (S.x - W * 0.38 - cam) * 0.12;
      const year = yearAt(S.x), gy = ground();
      // sky by era: deep night in the oldest times, warming towards now
      const k = Math.max(0, Math.min(1, (year + 3000) / 5000));
      const sky = g.createLinearGradient(0, 0, 0, gy);
      sky.addColorStop(0, `rgb(${20 + k * 10},${13 + k * 6},${7 + k * 4})`); sky.addColorStop(1, `rgb(${58 + k * 40},${36 + k * 22},${18 + k * 8})`);
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      for (const p of stars) { const sx = ((p.x - cam * 0.05) % 2000 + 2000) % 2000 * (W / 2000 + 0.5); if (sx > W) continue; g.fillStyle = `rgba(253,246,226,${0.25 + 0.5 * (1 - k) * p.r})`; g.fillRect(sx, p.y * gy * 0.7, p.r, p.r); }
      const sunX = W * 0.8, sunY = gy * (0.55 - 0.25 * k), sun = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, 120);
      sun.addColorStop(0, "rgba(243,223,166,.55)"); sun.addColorStop(1, "rgba(243,223,166,0)"); g.fillStyle = sun; g.fillRect(sunX - 130, sunY - 130, 260, 260);
      hills(0.15, 50, gy - 40, "rgba(45,29,16,.9)", 0.004);
      // sacred sites near the year, as silhouettes on the far hills
      g.fillStyle = "rgba(30,19,10,.95)";
      for (const site of SITES) {
        const sx = eraXFor(site.built) - cam * 0.35;
        if (sx < -80 || sx > W + 80) continue;
        silhouette(site.kind, site.lane, sx, gy - 30, 34);
      }
      hills(0.5, 26, gy - 6, "rgba(36,24,16,1)", 0.009);
      g.fillStyle = "#1a120b"; g.fillRect(0, gy, W, H - gy);
      g.fillStyle = "rgba(201,160,99,.35)"; g.fillRect(0, gy, W, 1);
      // the path of years
      g.font = "500 11px Inter, system-ui, sans-serif"; g.textAlign = "center";
      for (const [n, y] of ERAS) { const ex = eraX(y) - cam - 120; if (ex < -100 || ex > W + 100) continue; g.fillStyle = "rgba(201,160,99,.5)"; g.fillRect(ex, gy + 6, 1, 18); g.fillStyle = "rgba(243,223,166,.75)"; g.fillText(n.toUpperCase(), ex, gy + 38); }
      // objects
      near.current = null;
      for (const o of OBJS) {
        const x = o.x - cam; if (x < -120 || x > W + 120) continue;
        const d = Math.abs(o.x - S.x);
        if (o.t === "life") {
          const stn = STATIONS[o.i], met = S.met.includes(stn.id);
          figure(x, gy, laneColour(stn.l), d < 90 ? 1 : 0.55, tm, met);
          g.font = "600 14px 'Cormorant Garamond', Georgia, serif"; g.fillStyle = d < 90 ? "#faf3e4" : "rgba(250,243,228,.6)"; g.fillText(stn.n.length > 26 ? stn.n.slice(0, 25) + "…" : stn.n, x, gy - 66);
          g.font = "500 10.5px Inter, system-ui, sans-serif"; g.fillStyle = "rgba(229,201,138,.75)"; g.fillText(stn.dates, x, gy - 80);
          if (d < 70) near.current = o;
        } else {
          const ally = S.allies.includes(o.lane + ":" + o.a.k);
          mist(x, gy, tm, ally, laneColour(o.lane));
          g.font = "italic 600 13px 'Cormorant Garamond', Georgia, serif"; g.fillStyle = ally ? "#f3dfa6" : "rgba(250,243,228,.8)"; g.fillText(ally ? allyShort(o.a.ally) : o.a.n, x, gy - 76);
          if (d < 80 && !ally) near.current = o;
        }
      }
      // the lamp-bearer
      const px = S.x - cam, bob = reduce ? 0 : Math.sin(walk / 40) * 2.2;
      const lg = g.createRadialGradient(px + 12, gy - 40 + bob, 2, px + 12, gy - 40 + bob, 70 + S.light * 6);
      lg.addColorStop(0, "rgba(255,236,190,.55)"); lg.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = lg; g.beginPath(); g.arc(px + 12, gy - 40 + bob, 70 + S.light * 6, 0, 7); g.fill();
      g.strokeStyle = "#faf3e4"; g.lineWidth = 2.4; g.lineCap = "round";
      const step = reduce ? 0 : Math.sin(walk / 22) * 6 * Math.min(1, Math.abs(vx) * 3);
      g.beginPath(); g.moveTo(px, gy - 16 + bob); g.lineTo(px - step, gy); g.moveTo(px, gy - 16 + bob); g.lineTo(px + step, gy); g.stroke();
      g.fillStyle = "#e5c98a"; g.beginPath(); g.moveTo(px - 8, gy - 14 + bob); g.quadraticCurveTo(px, gy - 42 + bob, px + 8, gy - 14 + bob); g.fill();
      g.fillStyle = "#faf3e4"; g.beginPath(); g.arc(px, gy - 40 + bob, 5.5, 0, 7); g.fill();
      g.beginPath(); g.moveTo(px + 4, gy - 28 + bob); g.lineTo(px + 12, gy - 36 + bob); g.stroke();
      g.fillStyle = "#fff3d0"; g.beginPath(); g.arc(px + 12, gy - 40 + bob, 3.6, 0, 7); g.fill();
      // the year ribbon
      g.textAlign = "left"; g.font = "italic 600 20px 'Cormorant Garamond', Georgia, serif"; g.fillStyle = "#f3dfa6"; g.fillText(yrLabel(year), 16, 30);
      const prog = (S.x - 40) / (END - 40);
      g.fillStyle = "rgba(250,243,228,.12)"; g.fillRect(16, 40, Math.min(220, W - 32), 3); g.fillStyle = "#c9a063"; g.fillRect(16, 40, Math.min(220, W - 32) * prog, 3);
      if (near.current && !busy) {
        g.textAlign = "center"; g.font = "600 12px Inter, system-ui, sans-serif"; g.fillStyle = "rgba(243,223,166,.95)";
        g.fillText(near.current.t === "life" ? "Press Enter or tap Meet" : "Meet what blocks the way", px, gy - 100);
      }
      raf = requestAnimationFrame(frame);
    }
    const siteX = new Map<number, number>();
    function eraXFor(y: number) { let v = siteX.get(y); if (v == null) { v = lifeXs.find((p) => p.y >= y)?.x ?? END - 300; siteX.set(y, v); } return v; }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, [open]);

  const hold = (dir: "l" | "r", on: boolean) => { keys.current[dir] = on; };
  const choose = (o: Extract<Obj, { t: "foe" }>, practice: string) => {
    if (practice === o.a.remedy.n) {
      commit((v) => ({ ...v, allies: [...v.allies, o.lane + ":" + o.a.k], q: { ...v.q, stillness: v.q.stillness + 1, insight: v.q.insight + 1 }, light: Math.min(9, v.light + 1) }));
      setPick({ ok: true, line: `${o.a.n} is met and understood. It walks with you now as ${o.a.ally}.` });
    } else {
      commit((v) => ({ ...v, light: Math.max(1, v.light - 1) }));
      setPick({ ok: false, line: `Not this one. ${o.a.line} Look for what the ${laneName(o.lane)} tradition itself offers.` });
    }
  };
  const options = (o: Extract<Obj, { t: "foe" }>) => {
    const others = OBJS.filter((x): x is Extract<Obj, { t: "foe" }> => x.t === "foe" && x.a.remedy.n !== o.a.remedy.n).map((x) => x.a.remedy.n);
    const pool = [...new Set(others)];
    const h = [...o.a.k].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const two = [pool[h % Math.max(1, pool.length)], pool[(h * 7 + 3) % Math.max(1, pool.length)]].filter(Boolean);
    const all = [...new Set([o.a.remedy.n, ...two, "Push it away"])].slice(0, 3);
    return all.sort((a, b) => ((a.length * 31 + h) % 7) - ((b.length * 31 + h) % 7));
  };
  const reset = () => { commit(() => fresh()); setIntro(true); setMeet(null); };
  const jump = (y: number) => { if (meet) return; const x = eraX(y) - 120; const blocked = OBJS.find((o) => o.t === "foe" && o.x < x && !st.current.allies.includes(o.lane + ":" + o.a.k)); commit((v) => ({ ...v, x: blocked ? blocked.x - 46 : x })); if (blocked) say("Meet what blocks the way first."); };

  const stn = meet?.t === "life" ? STATIONS[meet.i] : null;
  const foe = meet?.t === "foe" ? meet : null;
  const gift = stn ? LANE_GIFT(stn.l) : null;
  const max = Math.max(4, ...Object.values(save.q));
  return (
    <div className={s.wrap}>
      <div className={s.hud}>
        <div className={s.stats} aria-label="Your qualities">
          {QUALITIES.map((q) => (
            <span key={q.k} className={s.stat} title={`${q.n}: ${save.q[q.k]}`}><i style={{ background: q.c, width: `${(save.q[q.k] / max) * 100}%` }} /><b>{q.n}</b><em>{save.q[q.k]}</em></span>
          ))}
        </div>
        <div className={s.meta}>
          <span title="Your lamp: light grows with each meeting">Lamp {"●".repeat(save.light)}<i>{"●".repeat(9 - save.light)}</i></span>
          <span>{save.met.length}/{STATIONS.length} met</span>
          <span>{save.allies.length} allies</span>
          {save.items.length ? <span title={save.items.join(", ")}>{save.items.length} gifts</span> : null}
          <button type="button" className={s.reset} onClick={reset}>Start again</button>
        </div>
      </div>
      <canvas ref={cv} className={s.cv} aria-label="Journey through time: use the arrow keys or the buttons to walk, Enter to meet" role="img" />
      <div className={s.eras}>{ERAS.map(([n, y]) => <button key={n} type="button" onClick={() => jump(y)}>{n}</button>)}</div>
      <div className={s.pad}>
        <button type="button" aria-label="Walk back in time" onPointerDown={() => hold("l", true)} onPointerUp={() => hold("l", false)} onPointerLeave={() => hold("l", false)} onPointerCancel={() => hold("l", false)}>◀</button>
        <button type="button" className={s.meetBtn} onClick={() => open(near.current)}>Meet</button>
        <button type="button" aria-label="Walk forward in time" onPointerDown={() => hold("r", true)} onPointerUp={() => hold("r", false)} onPointerLeave={() => hold("r", false)} onPointerCancel={() => hold("r", false)}>▶</button>
      </div>
      {toast ? <p className={s.toast} role="status">{toast}</p> : null}

      {intro ? (
        <div className={s.dlgBack}>
          <div className={s.dlg} role="dialog" aria-modal="true" aria-label="Journey">
            <p className={s.kick}>Journey · a walk through the Timeline of Now</p>
            <h2>Carry a lamp through five thousand years</h2>
            <p>Walk from ancient Egypt to today and meet {STATIONS.length} lives on the way. Each gives you a quality and a line to keep; the first life you meet in each tradition gives you its gift.</p>
            <p>On the path stand the inner adversaries the traditions themselves name: restlessness, ill will, the noonday demon. None is fought or killed. Meet each with that tradition&apos;s own remedy and it becomes an ally. No part of you is your enemy.</p>
            <p className={s.small}>Arrow keys or A and D to walk, Enter to meet. On a phone, hold ◀ ▶ and tap Meet. Your journey stays in this browser. A game, not a teaching or a treatment.</p>
            <button type="button" className={s.go} onClick={() => setIntro(false)}>Begin the journey</button>
          </div>
        </div>
      ) : null}

      {stn ? (
        <div className={s.dlgBack} onClick={() => setMeet(null)}>
          <div className={s.dlg} role="dialog" aria-modal="true" aria-label={stn.n} onClick={(e) => e.stopPropagation()}>
            <p className={s.kick}><i style={{ background: laneColour(stn.l) }} />{laneName(stn.l)} · {stn.dates}</p>
            <h2>{stn.n}</h2>
            <blockquote className={s.gift}>{stn.gift}</blockquote>
            <p className={s.gain}>+1 {QUALITIES.find((q) => q.k === stn.quality)?.n} · your lamp grows</p>
            {gift && save.items.includes(gift.item) && STATIONS.find((x) => x.l === stn.l && save.met.includes(x.id))?.id === stn.id ? (
              <p className={s.item}><b>Gift of {laneName(stn.l)}: {gift.item}.</b> {gift.line}</p>
            ) : null}
            <div className={s.row}>
              <button type="button" className={s.go} onClick={() => setMeet(null)}>Walk on</button>
              <Link href={profileHref(stn.id)} className={s.link}>Read their story</Link>
            </div>
          </div>
        </div>
      ) : null}

      {foe ? (
        <div className={s.dlgBack}>
          <div className={`${s.dlg} ${s.dark}`} role="dialog" aria-modal="true" aria-label={foe.a.n}>
            <p className={s.kick}><i style={{ background: laneColour(foe.lane) }} />An inner adversary, as {laneName(foe.lane)} names it</p>
            <h2>{foe.a.n}{foe.a.native ? <small> · {foe.a.native}</small> : null}</h2>
            <p>{foe.a.line}</p>
            {!pick?.ok ? (
              <>
                <p className={s.ask}>How do you meet it?</p>
                <div className={s.choices}>{options(foe).map((o) => <button key={o} type="button" onClick={() => choose(foe, o)}>{o}</button>)}</div>
              </>
            ) : null}
            {pick ? <p className={pick.ok ? s.okLine : s.noLine} aria-live="polite">{pick.line}</p> : null}
            {pick?.ok ? (
              <>
                <p className={s.item}><b>{foe.a.remedy.n}.</b> {foe.a.remedy.how}</p>
                {srcList(foe.a.src).length ? <p className={s.src}>{srcList(foe.a.src).map((x, j) => <a key={x.u} href={x.u} target="_blank" rel="noopener">{j ? " · " : ""}{x.t}</a>)}</p> : null}
                <button type="button" className={s.go} onClick={() => setMeet(null)}>Walk on with {allyShort(foe.a.ally)}</button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {save.x >= END - 10 ? <p className={s.toast}>You have reached Now. {save.met.length} lives met, {save.allies.length} allies. <button type="button" onClick={reset}>Walk again</button></p> : null}
    </div>
  );
}

"use client";

// The interactive Timeline of Christ: one canvas river of lives, traditions,
// temples, practices and first ideas, ordered by age, with the light of
// influence (lib/knowledge/influence.ts) passing from each to what it lit. The engine is imperative (canvas + one card) and runs inside
// a single effect; React only renders the frame and the controls.
// Data: lib/knowledge/sages.ts (lives, places, practices), images credited in
// lib/knowledge/images.generated.json (hotlinked from Wikimedia Commons).

import { useEffect, useRef, useState } from "react";
import { LANES, LIVES, EVENTS, VIEWS, PLACES, PRACTICES, lifeDates } from "@/lib/knowledge/sages";
import { SAGES, COUNTRIES } from "@/lib/knowledge/atlas";
import { IDEAS } from "@/lib/knowledge/ideas";
import IMAGES from "@/lib/knowledge/images.generated.json";
import { experienceHref } from "@/lib/public-slug";
import { SCHOOLS, SITES, PRACTICE_INFO, LANE_INFO, profileHref, ALSO, impactOf } from "@/lib/knowledge/now";
import { LANE_LINKS } from "@/lib/knowledge/lane-links";
import { RANKED } from "@/lib/knowledge/temples";
import { TEXTS, textById } from "@/lib/knowledge/texts";
import { downstream, upstream, influenceOf, practicesOf, practiceLinksOf, edgesIn, yearOf, LANE_FOUNDERS, key as nkey, split as nsplit, type Reach } from "@/lib/knowledge/influence";
const SITE_SCORE = new Map(RANKED.map((r) => [r.s.id, r.score]));
import { lifeExtras, siteCard, schoolCard, practiceCard, placeCard, ideaCard, laneCard, textCard } from "./cards";
import { loadCounts, subscribe, refreshVoteHTML, lightLamp, openPostcard } from "./votes";
import type { CardKind } from "@/lib/knowledge/postcard-links";
import Views, { VIEW_TABS, SHOW_GAME, type ViewKey } from "./Views";
import s from "./timeline.module.css";

type Img = { src?: string; w?: number; h?: number; page?: string; artist?: string; licence?: string; article?: string };
const LIFE_IMG = (IMAGES as { lives: Record<string, Img> }).lives;

export default function Timeline() {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewKey>("timeline");
  useEffect(() => {
    const h = location.hash.slice(1) as ViewKey;
    if (VIEW_TABS.some((t) => t.k === h) && h !== "timeline") queueMicrotask(() => setView(h));
    const on = (e: Event) => setView((e as CustomEvent<ViewKey>).detail);
    window.addEventListener("now:view", on);
    return () => window.removeEventListener("now:view", on);
  }, []);

  useEffect(() => {
    const R = root.current!;
    const q1 = <T extends Element>(k: string) => R.querySelector(`[data-k="${k}"]`) as T;
    const stage = q1<HTMLDivElement>("stage"), sky = q1<HTMLCanvasElement>("sky"), scrub = q1<HTMLCanvasElement>("scrub");
    const tip = q1<HTMLDivElement>("tip"), card = q1<HTMLElement>("card"), res = q1<HTMLDivElement>("results"), qi = q1<HTMLInputElement>("q");
    const hint = q1<HTMLDivElement>("hint"), playB = q1<HTMLButtonElement>("play");
    const cx = sky.getContext("2d")!, sx = scrub.getContext("2d")!;
    let alive = true;

    // ---- data -------------------------------------------------------------------------------
    const LANE: Record<string, { n: string; c: string; i: number }> = {};
    LANES.forEach((l, i) => (LANE[l.k] = { n: l.n, c: l.c, i }));
    type P = (typeof SAGES)[number] & { i: number; _r?: number };
    const P: P[] = SAGES.map((l, i) => ({ ...l, i }));
    const IDEA: Record<string, string> = Object.fromEntries(IDEAS.map((d) => [d.k, d.n]));
    const PROFILE = profileHref;
    const JESUS = P.find((p) => p.n === "Jesus of Nazareth")!;
    const byBirth = [...P].sort((a, b) => a.b - b.b || a.d - b.d);
    const EV = EVENTS;
    const evYear = (y: number) => (y < 0 ? `c. ${-Math.round(y)} BC` : `AD ${Math.round(y)}`);
    const evLabel = (e: (typeof EVENTS)[number]) => `${evYear(e[0])} · ${e[1]}`;
    const LO = -10200, HI = 2060, C0 = -5, C1 = 31, TOP = 52, AX = 30, CARD = 392;
    // deep time: before 3000 BC the years are drawn six times closer, so the first temples fit
    const DEEP = -3000, K = 4;
    const u = (y: number) => (y >= DEEP ? y : DEEP + (y - DEEP) / K), uinv = (v: number) => (v >= DEEP ? v : DEEP + (v - DEEP) * K);
    const ULO = u(LO), UHI = HI;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = () => matchMedia("(min-width: 761px)").matches;
    const esc = (v: unknown) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
    const yr = (y: number) => { y = Math.round(y); return y < 0 ? `${-y} BC` : `AD ${Math.max(1, y)}`; };
    const tickLabel = (y: number) => (y < 0 ? `${-y >= 10000 ? (-y).toLocaleString("en-GB") : -y} BC` : y === 0 ? "AD 1" : y < 1000 ? `AD ${y}` : `${y}`);
    const hexA = (h: string, a: number) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
    // every life shines; the wider its reach today, the brighter. Colours softened toward candlelight.
    const soften = (h: string, t = 0.42) => { const n = parseInt(h.slice(1), 16), m = [255, 243, 208]; const c = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (m[i] - v) * t)); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };
    const GLOW = [0.18, 0.3, 0.45, 0.62, 0.8, 1];
    const shine = new Map<string, { soft: string; g: number }>();
    const shineOf = (id: string, col: string) => { let v = shine.get(id); if (!v) { v = { soft: soften(col), g: GLOW[impactOf(id)?.tier ?? 1] ?? 0.3 }; shine.set(id, v); } return v; };
    const dates = (p: P) => lifeDates(p);

    const FONT_D = getComputedStyle(R).getPropertyValue("--font-display").trim() || "Georgia, serif";
    const FONT_B = getComputedStyle(R).getPropertyValue("--font-body").trim() || "system-ui, sans-serif";
    // names grow a little on phones, where the canvas is narrow and read at arm's length
    let NAMEF = `500 12px ${FONT_B}`, NAMEB = `600 12.5px ${FONT_B}`;
    const EVF = `italic 600 16px ${FONT_D}`;
    const meas = document.createElement("canvas").getContext("2d")!;
    const tw = (t: string, f: string) => { meas.font = f; return meas.measureText(t).width; };
    let wcache = new Map<string, number>();
    const nameW = (t: string) => { let v = wcache.get(t); if (v == null) { v = tw(t, NAMEF); wcache.set(t, v); } return v; };

    // ---- state --------------------------------------------------------------------------------
    let W = 0, H = 0, dpr = 1, A = -2900, S = 5;
    let sel: P | null = null, hov: P | null = null, evOn: number | null = null;
    // the filters: a tradition, women sages, a first idea, a country (all combine)
    const flt: { lane: string | null; f: boolean; idea: string | null; country: string | null } = { lane: null, f: false, idea: null, country: null };
    let hits: Set<number> | null = null, hitsLabel = "";
    let mx: number | null = null, my = 0, mouse = false;
    const pos = new Map<number, { y: number; ty: number }>();
    let rowH = 16, evRows: number[] = [], evH = 0, showEv = false;
    let threadHits: { x0: number; x1: number; y: number; k: string }[] = [], ideaHits: { x: number; y: number; k: string }[] = [], textHits: { x: number; y: number; id: string }[] = [];
    const threadPos = new Map<string, { y: number; ty: number }>();
    let focus: string | null = null, ideaHov: string | null = null;
    let linkHits: { x: number; y: number; i: number }[] = [];
    let stationHits: { i: number; x: number; y: number; w: number; h: number }[] = [];
    let labelOf = new Map<number, { x: number; y: number; w: number; h: number }>();
    let bg: HTMLCanvasElement | null = null, vig: HTMLCanvasElement | null = null, rays: { c: HTMLCanvasElement; w: number } | null = null;
    let dirty = true, anim = 0, raf = 0;
    let drag: { x: number } | null = null;
    const X = (y: number) => (u(y) - A) / S, Yr = (x: number) => uinv(A + x * S);
    const viewW = () => (!card.hidden && wide() ? Math.max(200, W - CARD) : W);
    const inFocus = (p: P) => (!flt.lane || p.l === flt.lane || !!ALSO[p.id]?.some((e) => e.lane === flt.lane)) && (!flt.f || !!p.f) && (!flt.idea || p.ideas.includes(flt.idea as never)) && (!flt.country || p.c.includes(flt.country));
    const filtered = () => !!(flt.lane || flt.f || flt.idea || flt.country);
    // the layers: when traditions and schools appear, temples and sacred sites, practices
    const lay = { lives: true, lanes: true, trad: true, sites: true, prac: true, ideas: true, texts: true };
    let fieldTop = 0, fieldBot = 0;
    // temples, practices and first ideas take their own place in the river, by age, like lives
    const nodePos = new Map<string, { y: number; ty: number }>();
    let IDF = `italic 600 12.5px ${FONT_D}`, SMF = `500 11px ${FONT_B}`, SITEF = `600 11.5px ${FONT_B}`, narrow = false;
    const setFonts = () => {
      const n2 = W > 0 && W < 600; if (n2 === narrow && NAMEF.includes(n2 ? "15px" : "12px")) return;
      narrow = n2;
      NAMEF = `500 ${narrow ? 15 : 12}px ${FONT_B}`; NAMEB = `600 ${narrow ? 15.5 : 12.5}px ${FONT_B}`;
      IDF = `italic 600 ${narrow ? 15.5 : 12.5}px ${FONT_D}`; SMF = `500 ${narrow ? 13.5 : 11}px ${FONT_B}`; SITEF = `600 ${narrow ? 14 : 11.5}px ${FONT_B}`;
      wcache = new Map();
    };
    const PID = new Map(P.map((p) => [p.id, p]));
    const SCHOOL_BY = new Map(SCHOOLS.map((x) => [x.id, x])), SITE_BY = new Map(SITES.map((x) => [x.id, x]));
    const fmtN = (n: number) => n >= 1e9 ? `${(n / 1e9).toFixed(1).replace(/\.0$/, "")} billion` : n >= 1e6 ? `${Math.round(n / 1e6)} million` : n >= 1e3 ? `${Math.round(n / 1e3)} thousand` : String(n);
    const THREADS = LANES.filter((l) => LANE_INFO[l.k]).map((l) => { const n = LANE_INFO[l.k].adherents?.n ?? 0; return { k: l.k, start: LANE_INFO[l.k].start, end: LANE_INFO[l.k].end ?? null, n, label: n ? `${fmtN(n)} today (est.)` : "" }; });
    const THREAD_W = new Map(THREADS.map((t) => [t.k, 1.2 + 0.42 * Math.log10(Math.max(1, t.n / 1e4))]));
    const strandOf = new Map<string, number>();
    for (const l of LANES) SCHOOLS.filter((x) => x.lane === l.k).forEach((x, j) => strandOf.set(x.id, j));
    const IDEA_FIRST = IDEAS.flatMap((d) => { const first = byBirth.find((p) => p.ideas.includes(d.k)); return first ? [{ k: d.k, n: d.n, y: first.b, p: first }] : []; });
    const PRAC_AT = new Map<string, { p: P | null; lane: string; y: number }>();
    for (const [pid, pr] of Object.entries(PRACTICE_INFO)) {
      const f = edgesIn(nkey("prac", pid)).find((e) => e.kind === "founded" && e.from.startsWith("life:"));
      PRAC_AT.set(pid, { p: f ? PID.get(nsplit(f.from)[1]) ?? null : null, lane: pr.l, y: yearOf(nkey("prac", pid)) });
    }
    // which temples stand on the axis: the widest impact first, or one group
    const SITE_MODES: Record<string, (r: (typeof RANKED)[number]) => boolean> = {
      top: () => true, all: () => true, egypt: (r) => r.s.country === "Egypt", living: (r) => !!r.s.active, ancient: (r) => r.s.built < -500,
    };
    // the top 30 by impact, and always the oldest (deep time would be empty without them)
    const HOME_SITES = new Set(["karnak", "luxor-temple", "medinet-habu", "deir-el-bahari", "philae", "edfu", "dendera", "abu-simbel"]);
    const topSites = () => RANKED.filter((r, i) => i < 30 || r.s.built < DEEP || HOME_SITES.has(r.s.id));
    let shownSites = topSites();
    const setSites = (m: string) => { const L2 = RANKED.filter(SITE_MODES[m] ?? (() => true)); shownSites = m === "top" ? topSites() : L2; dirty = true; };
    let siteHits: { x: number; y: number; id: string }[] = [], schoolHits: { x0: number; x1: number; y: number; id: string }[] = [], pracHits: { x: number; y: number; id: string }[] = [];
    const active = () => (R.dataset.view ?? "timeline") === "timeline";
    const toView = (v: string) => window.dispatchEvent(new CustomEvent("now:view", { detail: v }));

    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // the countless who lived in silence: faint, unnamed threads in every age and tradition
    const silent = Array.from({ length: 1100 }, () => {
      const r = rnd(); const y = -3000 + 5026 * (1 - (1 - r) ** 1.7); return { y, len: 18 + rnd() * 70, v: Math.min(1, Math.max(0, (y + 3000) / 5026 + (rnd() - 0.5) * 0.5)), a: 0.04 + rnd() * 0.07 };
    });
    const NOW = 2026;
    const motes = Array.from({ length: 42 }, () => ({ u: rnd(), v: rnd(), sp: 0.02 + rnd() * 0.05, ph: rnd() * 6.3, r: 0.6 + rnd() * 1.2 }));

    function off(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
      const g = c.getContext("2d")!; g.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, g];
    }
    function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
      g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
    }

    function makeArt() {
      // the night over the Nile: deep blue, with a field of quiet stars
      let [c, g] = off(W, H);
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#140d07"); gr.addColorStop(0.42, "#2d1d10"); gr.addColorStop(0.8, "#26180e"); gr.addColorStop(1, "#170f08");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      seed = 7;
      const n = Math.round((W * H) / 2300);
      for (let i = 0; i < n; i++) {
        const x = rnd() * W, y = rnd() * H, r = rnd() ** 3 * 1.4 + 0.25, a = (0.12 + rnd() * 0.55) * (1 - (y / H) * 0.55);
        g.fillStyle = `rgba(250,243,228,${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      bg = c;
      [c, g] = off(W, H);
      const vg = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.max(W, H) * 0.8);
      vg.addColorStop(0, "rgba(10, 6, 3,0)"); vg.addColorStop(1, "rgba(10, 6, 3,.36)");
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      vig = c;
      const w = Math.min(W * 2.2, 2800);
      [c, g] = off(w, H);
      const ox = w / 2, oy = TOP * 0.5, L = H * 1.5;
      const rg = g.createRadialGradient(ox, oy, 0, ox, oy, L);
      rg.addColorStop(0, "rgba(240,222,170,.2)"); rg.addColorStop(0.3, "rgba(229,212,170,.07)"); rg.addColorStop(1, "rgba(229,212,170,0)");
      g.fillStyle = rg; g.globalCompositeOperation = "lighter"; seed = 19;
      for (let i = 0; i < 15; i++) {
        const a = -1.25 + i * (2.5 / 14) + (rnd() - 0.5) * 0.08, sp = 0.02 + rnd() * 0.05;
        g.beginPath(); g.moveTo(ox, oy);
        g.lineTo(ox + Math.sin(a - sp) * L, oy + Math.cos(a - sp) * L); g.lineTo(ox + Math.sin(a + sp) * L, oy + Math.cos(a + sp) * L);
        g.closePath(); g.fill();
      }
      rays = { c, w };
    }

    function resize() {
      const r = stage.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return;
      const w0 = W; W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1); setFonts();
      sky.width = Math.round(W * dpr); sky.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sr = scrub.getBoundingClientRect();
      scrub.width = Math.round(sr.width * dpr); scrub.height = Math.round(sr.height * dpr); sx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (w0) { const c = A + (w0 * S) / 2; A = c - (W * S) / 2; }
      makeArt(); clampS(); clampA(); pack(true);
    }
    function clampS() { const vw = viewW(); S = Math.min(((UHI - ULO) * 1.12) / vw, Math.max(16 / vw, S)); }
    function clampA() {
      const span = viewW() * S;
      if (span >= UHI - ULO) { A = (ULO + UHI) / 2 - span / 2; return; }
      A = Math.min(UHI - span * 0.6, Math.max(ULO - span * 0.4, A));
    }

    // ---- layout: one river ordered by age, the oldest at the top -----------------------------
    // No columns of religions: every life and every tradition takes its place by when it began.
    // A tradition is its own thread, born where its founder's life touches it and flowing to now.
    let packedA = 0, packedS = 0, movedAt = 0;
    function pack(snap?: boolean) {
      showEv = W * S < 230;
      const ends: number[] = []; evRows = [];
      if (showEv) EV.forEach((e, i) => {
        const x = X(e[0]), w = tw(evLabel(e), EVF) + 26;
        let r = ends.findIndex((v) => v < x);
        if (r < 0) r = ends.length < 8 ? ends.length : ends.indexOf(Math.min(...ends));
        ends[r] = x + w; evRows[i] = r;
      });
      evH = showEv ? 20 + ends.length * 21 : 0;
      fieldTop = TOP + evH + 16;
      fieldBot = H - AX - 12;
      const avail = Math.max(80, fieldBot - fieldTop);
      const R = Math.max(12, Math.min(84, Math.floor(avail / (narrow ? 19 : 12))));
      rowH = avail / R;
      // everything by age: temples, traditions, lives, practices and first ideas in one order,
      // so the oldest known (the first temples, in deep time) stands at the very top
      type It = { y0: number; x0: number; x1: number; ord: number; p?: P; t?: string; n?: string };
      const items: It[] = [];
      const lw = (t: string, f = SMF) => Math.min(tw(t, f) + 14, 190);
      if (lay.lives) for (const p of P) { const x0 = X(p.b); items.push({ y0: p.b, x0, x1: Math.max(X(p.d), x0 + Math.min(nameW(p.n) + 12, 160)), ord: 2, p }); }
      if (lay.lanes) for (const t of THREADS) items.push({ y0: t.start, x0: X(t.start), x1: X(t.end ?? NOW) + 40, ord: 0, t: t.k });
      if (lay.sites) for (const r of shownSites) { const y = Math.max(LO + 60, r.s.built), x0 = X(y); items.push({ y0: y, x0: x0 - 8, x1: x0 + 16 + lw(r.s.n), ord: 1, n: `site:${r.s.id}` }); }
      if (lay.prac) for (const [pid, pa] of PRAC_AT) { const x0 = X(pa.y); items.push({ y0: pa.y, x0: x0 - 8, x1: x0 + 16 + lw(PRACTICE_INFO[pid].n), ord: 3, n: `prac:${pid}` }); }
      if (lay.ideas) for (const fi of IDEA_FIRST) { const x0 = X(fi.y); items.push({ y0: fi.y, x0: x0 - 8, x1: x0 + 16 + lw(fi.n, IDF), ord: 4, n: `idea:${fi.k}` }); }
      if (lay.texts) for (const tx of TEXTS) { const x0 = X(tx.from); items.push({ y0: tx.from, x0: x0 - 8, x1: x0 + 16 + lw(tx.n, IDF), ord: 5, n: `text:${tx.id}` }); }
      items.sort((a, b) => a.y0 - b.y0 || a.ord - b.ord);
      // on a phone the rows are shared only by what is in view (and a little around it), so the tall sky is used top to bottom
      const shown = narrow ? items.filter((it) => it.x1 > W * 0.02 && it.x0 < W * 0.98) : items;
      packedA = A; packedS = S;
      const end: number[] = new Array(R).fill(-Infinity), N = shown.length;
      shown.forEach((it, i) => {
        const want = Math.round((i / Math.max(1, N - 1)) * (R - 1));
        let r = -1;
        for (let k = 0; k < R * 2 && r < 0; k++) {
          const c = want + (k === 0 ? 0 : k % 2 ? (k + 1) / 2 : -k / 2);
          if (c >= 0 && c < R && end[c] < it.x0 - 6) r = c;
        }
        if (r < 0) { let best = Infinity; for (let c = 0; c < R; c++) { const v = end[c] + Math.abs(c - want) * 2; if (v < best) { best = v; r = c; } } }
        end[r] = Math.max(end[r], it.x1);
        const ty = fieldTop + (r + (it.p ? 0.62 : 0.5)) * rowH;
        const map = it.p ? pos : it.t ? threadPos : nodePos, id = it.p ? it.p.i : it.t ?? it.n!;
        const o = (map as Map<number | string, { y: number; ty: number }>).get(id);
        if (!o || snap) (map as Map<number | string, { y: number; ty: number }>).set(id, { y: ty, ty }); else o.ty = ty;
      });
      // what is out of view on a phone still needs a place: it keeps its last one, or takes its row by age
      if (shown !== items) items.forEach((it, i) => {
        const map = (it.p ? pos : it.t ? threadPos : nodePos) as Map<number | string, { y: number; ty: number }>, id = it.p ? it.p.i : it.t ?? it.n!;
        if (map.has(id)) return;
        const ty = fieldTop + (Math.round((i / Math.max(1, items.length - 1)) * (R - 1)) + 0.5) * rowH;
        map.set(id, { y: ty, ty });
      });
      dirty = true;
    }

    // ---- drawing ------------------------------------------------------------------------------
    function star(x: number, y: number, r: number, a: number) {
      cx.fillStyle = `rgba(229,212,170,${0.22 * a})`; cx.beginPath(); cx.arc(x, y, r * 2.2, 0, 7); cx.fill();
      cx.fillStyle = `rgba(253,246,226,${a})`; cx.beginPath();
      for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4, q2 = k % 2 ? r * 0.3 : r; cx.lineTo(x + Math.sin(t) * q2, y - Math.cos(t) * q2); }
      cx.closePath(); cx.fill();
    }
    // what is lit: the focused node, everything it gave light to (down) and what lit it (up)
    let fc: { k: string; down: Reach; up: Reach } | null = null;
    function lightOf(): { k: string; down: Reach; up: Reach; hover: boolean } | null {
      const k = focus ?? (hov ? nkey("life", hov.id) : null);
      if (!k) return null;
      const hover = !focus;
      if (!fc || fc.k !== k + (hover ? "~" : "")) fc = { k: k + (hover ? "~" : ""), down: downstream(k, hover ? 1 : 3), up: upstream(k, hover ? 1 : 2) };
      return { k, down: fc.down, up: fc.up, hover };
    }
    /** 3 the focus · 2 one step from it · 1 further · 0 not related · -1 nothing is focused */
    const levelIn = (L: ReturnType<typeof lightOf>, k: string) => {
      if (!L) return -1;
      if (k === L.k) return 3;
      const d = L.down.get(k)?.d ?? L.up.get(k)?.d;
      return d == null ? 0 : d === 1 ? 2 : 1;
    };
    const pAt = (p: P, y: number) => X(Math.max(p.b, Math.min(p.d, y)));
    function strandY(sc: (typeof SCHOOLS)[number]) {
      const tp = threadPos.get(sc.lane); if (!tp) return null;
      const j = strandOf.get(sc.id) ?? 0, cw = THREAD_W.get(sc.lane) ?? 1.4;
      return tp.y + (j % 2 ? 1 : -1) * (cw / 2 + 2.2 + Math.floor(j / 2) * 1.8);
    }
    /** Where a beam of light leaves (giving) or arrives (receiving) at a node. */
    function anchor(k: string, other: string, giving: boolean): [number, number] | null {
      const [kind, id] = nsplit(k);
      if (kind === "life") { const p = PID.get(id); if (!p || !lay.lives) return null; const o = pos.get(p.i); if (!o) return null; return [giving ? pAt(p, yearOf(other)) : X(p.b), o.y]; }
      if (kind === "lane") { const tp = threadPos.get(id); if (!tp || !lay.lanes) return null; const ys = LANE_INFO[id].start; return [X(giving ? Math.max(ys, yearOf(other)) : ys), tp.y]; }
      if (kind === "school") { const sc = SCHOOL_BY.get(id); if (!sc || !lay.lanes || !lay.trad) return null; const y = strandY(sc); if (y == null) return null; return [X(giving ? Math.max(sc.start, yearOf(other)) : sc.start), y]; }
      if (kind === "site") { const st = SITE_BY.get(id), o = nodePos.get(k); if (!st || !o || !lay.sites) return null; return [X(Math.max(LO + 60, st.built)), o.y]; }
      if (kind === "text") { const tx = textById(id), o = nodePos.get(k); if (!tx || !o || !lay.texts) return null; return [X(tx.from), o.y]; }
      const pa = PRAC_AT.get(id); if (!pa || !lay.prac) return null;
      { const o = nodePos.get(k); if (o) return [X(pa.y), o.y]; }
      if (pa.p && lay.lives) { const o = pos.get(pa.p.i)!; return [pAt(pa.p, pa.y), o.y]; }
      const tp = threadPos.get(pa.lane); return tp ? [X(pa.y), tp.y] : null;
    }
    function beam(a: [number, number], b: [number, number], col: string, al: number, sd: number, t: number) {
      const [x1, y1] = a, [x2, y2] = b;
      if ((x1 < -40 && x2 < -40) || (x1 > W + 40 && x2 > W + 40)) return;
      const dx = x2 - x1, c1 = x1 + dx * 0.45, c2 = x2 - dx * 0.45;
      const path = () => { cx.beginPath(); cx.moveTo(x1, y1); cx.bezierCurveTo(c1, y1, c2, y2, x2, y2); };
      cx.globalCompositeOperation = "lighter"; cx.strokeStyle = col; cx.lineCap = "round";
      cx.globalAlpha = 0.12 * al; cx.lineWidth = 8; path(); cx.stroke();
      cx.globalAlpha = 0.28 * al; cx.lineWidth = 3; path(); cx.stroke();
      cx.globalAlpha = 0.85 * al; cx.lineWidth = 1.2; path(); cx.stroke();
      if (!reduce) {
        const u = (t * 0.32 + sd) % 1, m = 1 - u;
        const px = m * m * m * x1 + 3 * m * m * u * c1 + 3 * m * u * u * c2 + u * u * u * x2;
        const py = m * m * m * y1 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y2;
        cx.globalAlpha = Math.min(1, al + 0.2); cx.fillStyle = "#FFF6DC"; cx.beginPath(); cx.arc(px, py, 1.9, 0, 7); cx.fill();
      }
      cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
    }

    function draw(now: number, dt: number) {
      dirty = false;
      if (!anim && W * S < 230 !== showEv) pack();
      cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; cx.shadowBlur = 0;
      const ox = -((((A / S) * 0.04) % W) + W) % W;
      cx.drawImage(bg!, ox, 0, W, H); cx.drawImage(bg!, ox + W, 0, W, H);
      const t = performance.now() / 1000;
      const L = lightOf();

      // ---- the ruler: to scale from 3000 BC; deep time before it is drawn closer -------------
      const span = W * S, steps = [1, 2, 5, 10, 20, 25, 50, 100, 250, 500, 1000];
      const step = steps.find((st) => span / st <= (W < 560 ? 5 : 9)) || 1000;
      const y0 = Yr(0), y1 = Yr(W);
      cx.font = NAMEF; cx.textAlign = "center"; cx.textBaseline = "alphabetic";
      const tick = (y: number) => {
        const x = X(y);
        cx.fillStyle = y === 0 ? "rgba(243,223,166,.18)" : "rgba(250,243,228,.05)"; cx.fillRect(x, TOP, 1, H - TOP - AX);
        cx.fillStyle = "rgba(250,243,228,.5)"; cx.fillRect(x, H - AX, 1, 8);
        cx.fillStyle = y === 0 ? "#E5C98A" : "rgba(250,243,228,.62)"; cx.fillText(tickLabel(y), x, H - 10);
        if (narrow && H > 700) { cx.globalAlpha = 0.55; cx.fillText(tickLabel(y), x, TOP - 8); cx.globalAlpha = 1; }
      };
      if (y1 > DEEP) {
        const a0 = Math.max(y0, DEEP), minor = step / (step % 5 === 0 ? 5 : 2);
        cx.fillStyle = "rgba(250,243,228,.22)";
        for (let y = Math.ceil(a0 / minor) * minor; y <= y1; y += minor) cx.fillRect(X(y), H - AX, 1, 4);
        for (let y = Math.ceil(a0 / step) * step; y <= y1; y += step) tick(y);
      }
      if (y0 < DEEP) {
        const ds = [1000, 2000, 5000, 10000].find((v) => v >= step * K) ?? 10000;
        for (let y = Math.ceil(y0 / ds) * ds; y < DEEP - ds * 0.4; y += ds) tick(y);
        const fx = X(DEEP);
        if (fx > -10 && fx < W + 10) {
          cx.strokeStyle = "rgba(243,223,166,.22)"; cx.lineWidth = 1; cx.setLineDash([2, 5]);
          cx.beginPath(); cx.moveTo(fx, TOP * 0.5); cx.lineTo(fx, H - AX); cx.stroke(); cx.setLineDash([]);
        }
      }
      cx.textAlign = "left";
      cx.fillStyle = "rgba(250,243,228,.18)"; cx.fillRect(0, H - AX, W, 1);
      {
        const per = Math.round(100 * S);
        const sc = y0 < DEEP ? "before 3000 BC drawn 4× closer" : per >= 1 ? `to scale · 100 px ≈ ${per.toLocaleString("en-GB")} ${per === 1 ? "year" : "years"}` : "to scale · 100 px ≈ less than a year";
        cx.font = `500 11px ${FONT_B}`; cx.fillStyle = "rgba(250,243,228,.5)";
        const t2 = `${yr(y0)} – ${yr(y1)} · ${sc}`, w2 = tw(t2, cx.font);
        if (!narrow) cx.fillText(t2, W - w2 - 12, TOP - 6 > 10 ? TOP - 6 : 12);
        cx.font = NAMEF;
      }

      // the pillar of light at the year of Christ
      const bx = X(0), bL = Math.min(X(C0) - 70, bx - 90), bR = Math.max(X(C1) + 70, bx + 90);
      const beamOn = bR > -600 && bL < W + 600;
      if (beamOn) {
        cx.globalCompositeOperation = "lighter";
        cx.drawImage(rays!.c, bx - rays!.w / 2, 0, rays!.w, H);
        const g = cx.createLinearGradient(bL, 0, bR, 0);
        g.addColorStop(0, "rgba(229,212,170,0)"); g.addColorStop(0.5, "rgba(240,224,180,.11)"); g.addColorStop(1, "rgba(229,212,170,0)");
        cx.fillStyle = g; cx.fillRect(bL, 0, bR - bL, H - AX);
        const lg = cx.createLinearGradient(0, TOP * 0.5, 0, H - AX);
        lg.addColorStop(0, "rgba(253,246,226,.95)"); lg.addColorStop(0.55, "rgba(233,210,160,.42)"); lg.addColorStop(1, "rgba(229,205,150,.1)");
        cx.fillStyle = lg; cx.fillRect(bx - 0.8, TOP * 0.5, 1.6, H - AX - TOP * 0.5);
        for (const d of motes) {
          if (!reduce) { d.v -= d.sp * dt; if (d.v < 0) { d.v = 1; d.u = Math.random(); } }
          const x = bL + 50 + d.u * (bR - bL - 100), y = TOP + d.v * (H - TOP - AX), a = 0.22 + 0.3 * Math.sin(d.ph + (now / 1000) * (1 + d.sp * 20));
          if (a <= 0) continue;
          cx.fillStyle = `rgba(250,236,205,${a})`; cx.beginPath(); cx.arc(x, y, d.r, 0, 7); cx.fill();
        }
        cx.globalCompositeOperation = "source-over";
      }

      stationHits = [];
      if (showEv) {
        const by = TOP + 6, xa = X(EV[0][0]), xb = X(EV[EV.length - 1][0]);
        cx.strokeStyle = "rgba(201,160,99,.7)"; cx.lineWidth = 1;
        cx.beginPath(); cx.moveTo(xa, by); cx.lineTo(xb, by); cx.stroke();
        cx.font = EVF;
        EV.forEach((e, i) => {
          const x = X(e[0]), ly = TOP + 26 + evRows[i] * 21, on = i === evOn;
          cx.strokeStyle = "rgba(201,160,99,.36)"; cx.beginPath(); cx.moveTo(x, by); cx.lineTo(x, ly - 6); cx.stroke();
          star(x, by, 3, 0.9); star(x, ly - 6, on ? 6.5 : 4.6, 1);
          cx.fillStyle = on ? "#FFF6DC" : "#E9D3A0"; cx.fillText(evLabel(e), x + 11, ly);
          stationHits.push({ i, x: x - 9, y: ly - 18, w: tw(evLabel(e), EVF) + 22, h: 22 });
        });
      }

      // the countless who lived in silence, never named
      cx.lineWidth = 1; cx.lineCap = "round";
      const dim = filtered() || L ? 0.5 : 1, fh = fieldBot - fieldTop;
      if (lay.lives) for (const sl of silent) {
        const x0 = X(sl.y), x1 = X(sl.y + sl.len); if (x1 < 0 || x0 > W) continue;
        const y = fieldTop + 3 + sl.v * (fh - 6);
        cx.strokeStyle = `rgba(250,243,228,${sl.a * dim})`; cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(Math.max(x1, x0 + 2), y); cx.stroke();
      }

      // ---- the traditions: each its own thread of light, from its beginning to now ----------
      threadHits = []; schoolHits = []; pracHits = []; siteHits = []; ideaHits = []; textHits = []; linkHits = [];
      const ease = (o: { y: number; ty: number }) => { o.y += (o.ty - o.y) * (reduce ? 1 : 0.2); if (Math.abs(o.ty - o.y) > 0.3) dirty = true; else o.y = o.ty; };
      for (const o of threadPos.values()) ease(o);
      if (lay.lanes) for (const th of THREADS) {
        const tp = threadPos.get(th.k); if (!tp) continue;
        const y = tp.y, x0 = X(th.start), x1 = X(th.end ?? NOW);
        if (x1 < -20 || x0 > W + 20) continue;
        const c = soften(LANE[th.k].c, 0.28), lv = levelIn(L, nkey("lane", th.k));
        const da = (flt.lane && flt.lane !== th.k) || lv === 0 ? 0.2 : 1, boost = lv >= 2 ? 1.9 : 1;
        const cw = THREAD_W.get(th.k)!, xa = Math.max(-10, x0), xb = Math.min(W + 10, x1);
        // the river: it rises softly where the tradition begins, and fades where it ended
        const g = cx.createLinearGradient(x0, 0, x1, 0), rise = Math.min(0.2, 180 / Math.max(1, x1 - x0));
        g.addColorStop(0, hexA(c, 0)); g.addColorStop(rise, hexA(c, 1)); g.addColorStop(th.end ? 0.88 : 1, hexA(c, 1)); g.addColorStop(1, hexA(c, th.end ? 0 : 1));
        cx.lineCap = "butt"; cx.strokeStyle = g;
        cx.globalCompositeOperation = "lighter";
        cx.globalAlpha = 0.09 * da * boost; cx.lineWidth = cw * 4 + 10; cx.beginPath(); cx.moveTo(xa, y); cx.lineTo(xb, y); cx.stroke();
        cx.globalAlpha = 0.2 * da * boost; cx.lineWidth = cw * 2 + 3; cx.beginPath(); cx.moveTo(xa, y); cx.lineTo(xb, y); cx.stroke();
        cx.globalCompositeOperation = "source-over";
        cx.globalAlpha = 0.85 * da; cx.lineWidth = cw; cx.beginPath(); cx.moveTo(xa, y); cx.lineTo(xb, y); cx.stroke();
        if (x0 > -12 && x0 < W + 12) { // the spring: a small light where it begins
          cx.globalCompositeOperation = "lighter";
          const sg = cx.createRadialGradient(x0, y, 0, x0, y, 12); sg.addColorStop(0, hexA(c, 0.7 * da)); sg.addColorStop(1, hexA(c, 0));
          cx.fillStyle = sg; cx.beginPath(); cx.arc(x0, y, 12, 0, 7); cx.fill();
          cx.globalCompositeOperation = "source-over";
        }
        cx.globalAlpha = 1;
        // its schools: fine strands braided along the river
        if (lay.trad) for (const sc of SCHOOLS) if (sc.lane === th.k) {
          const sy = strandY(sc)!, sx0 = X(sc.start), sx1 = X(sc.end ?? NOW);
          if (sx1 < -10 || sx0 > W + 10) continue;
          const sl = levelIn(L, nkey("school", sc.id)), sa = (sl === 0 || da < 1 ? 0.2 : sl >= 2 ? 1 : 0.6);
          const sxa = Math.max(-4, sx0), sxb = Math.min(W + 4, sx1);
          cx.globalCompositeOperation = "lighter"; cx.strokeStyle = c;
          cx.globalAlpha = 0.22 * sa; cx.lineWidth = sl >= 2 ? 6 : 4; cx.beginPath(); cx.moveTo(sxa, sy); cx.lineTo(sxb, sy); cx.stroke();
          cx.globalAlpha = 0.9 * sa; cx.lineWidth = sl >= 2 ? 1.5 : 1; cx.beginPath(); cx.moveTo(sxa, sy); cx.lineTo(sxb, sy); cx.stroke();
          if (sx0 > -10 && sx0 < W + 10) { const sg = cx.createRadialGradient(sx0, sy, 0, sx0, sy, 8); sg.addColorStop(0, hexA(c, 0.85 * sa)); sg.addColorStop(1, hexA(c, 0)); cx.fillStyle = sg; cx.globalAlpha = 1; cx.beginPath(); cx.arc(sx0, sy, 8, 0, 7); cx.fill(); }
          cx.globalCompositeOperation = "source-over";
          cx.globalAlpha = sa; cx.fillStyle = "#FFF8E6"; cx.beginPath(); cx.arc(sx0, sy, sl >= 2 ? 2.2 : 1.6, 0, 7); cx.fill();
          cx.globalAlpha = 1;
          schoolHits.push({ x0: sx0, x1: sx1, y: sy, id: sc.id });
        }
        threadHits.push({ x0: xa, x1: xb, y, k: th.k });
      }
      // how the traditions met: an arc of light from one river to another in the year it happened
      if (lay.lanes) for (let i = 0; i < LANE_LINKS.length; i++) {
        const ln = LANE_LINKS[i], A1 = threadPos.get(ln.from), B1 = threadPos.get(ln.to); if (!A1 || !B1) continue;
        const x = X(ln.year); if (x < -40 || x > W + 40) continue;
        const ya = A1.y, yb = B1.y, bow = Math.min(70, 18 + Math.abs(yb - ya) * 0.16);
        const lv = Math.max(levelIn(L, nkey("lane", ln.from)), 0) && Math.max(levelIn(L, nkey("lane", ln.to)), 0);
        const on = (!flt.lane || flt.lane === ln.from || flt.lane === ln.to) && (!L || lv > 0);
        const g = cx.createLinearGradient(0, ya, 0, yb); g.addColorStop(0, hexA(soften(LANE[ln.from].c), 1)); g.addColorStop(1, hexA(soften(LANE[ln.to].c), 1));
        const path = () => { cx.beginPath(); cx.moveTo(x, ya); cx.bezierCurveTo(x + bow, ya, x + bow, yb, x, yb); };
        cx.globalCompositeOperation = "lighter"; cx.strokeStyle = g; cx.lineCap = "round";
        cx.globalAlpha = on ? 0.16 : 0.03; cx.lineWidth = 7; path(); cx.stroke();
        cx.globalCompositeOperation = "source-over";
        cx.globalAlpha = on ? 0.8 : 0.12; cx.lineWidth = 1.2; if (ln.kind === "debated") cx.setLineDash([3, 4]); path(); cx.stroke(); cx.setLineDash([]);
        if (on && !reduce) {
          const u = (t * 0.22 + i * 0.137) % 1, m = 1 - u;
          const px = m * m * m * x + 3 * m * m * u * (x + bow) + 3 * m * u * u * (x + bow) + u * u * u * x;
          const py = m * m * m * ya + 3 * m * m * u * ya + 3 * m * u * u * yb + u * u * u * yb;
          cx.globalAlpha = 0.9; cx.fillStyle = "#FFF3D0"; cx.beginPath(); cx.arc(px, py, 1.8, 0, 7); cx.fill();
        }
        cx.globalAlpha = 1;
        linkHits.push({ x: x + bow * 0.75, y: (ya + yb) / 2, i });
      }
      // a founder's life gives birth to its tradition's river
      if (lay.lives && lay.lanes) for (const [ln, ids] of Object.entries(LANE_FOUNDERS)) {
        const tp = threadPos.get(ln); if (!tp) continue;
        const ys = LANE_INFO[ln]?.start ?? 0, xt = X(ys);
        if (xt < -60 || xt > W + 60) continue;
        for (const id of ids) {
          const p = PID.get(id); if (!p) continue;
          const o = pos.get(p.i)!, x = pAt(p, ys), my2 = (o.y + tp.y) / 2;
          const on = !L || levelIn(L, nkey("lane", ln)) > 0 || levelIn(L, nkey("life", id)) > 0;
          cx.globalCompositeOperation = "lighter"; cx.strokeStyle = hexA(soften(LANE[ln].c, 0.4), 1); cx.lineCap = "round";
          cx.globalAlpha = on ? 0.18 : 0.04; cx.lineWidth = 6;
          cx.beginPath(); cx.moveTo(x, o.y); cx.bezierCurveTo(x, my2, xt, my2, xt, tp.y); cx.stroke();
          cx.globalAlpha = on ? 0.7 : 0.12; cx.lineWidth = 1;
          cx.beginPath(); cx.moveTo(x, o.y); cx.bezierCurveTo(x, my2, xt, my2, xt, tp.y); cx.stroke();
          cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
        }
      }

      // now: the timeline does not end; it reaches the present
      const nx = X(NOW);
      if (nx > -40 && nx < W + 40) {
        const g = cx.createLinearGradient(0, TOP * 0.5, 0, H - AX);
        g.addColorStop(0, "rgba(253,246,226,.75)"); g.addColorStop(1, "rgba(229,205,150,.05)");
        cx.fillStyle = g; cx.fillRect(nx - 0.6, TOP * 0.5, 1.2, H - AX - TOP * 0.5);
      }

      // ---- the lives ----------------------------------------------------------------------------
      const hy = mouse && mx != null && !drag && !L ? Yr(mx) : null;
      const alpha = new Map<number, number>();
      if (lay.lives) for (const p of P) {
        const o = pos.get(p.i); if (!o) continue;
        ease(o);
        const x0 = X(p.b), x1 = Math.max(X(p.d), x0 + 3);
        if (x1 < -20 || x0 > W + 20) continue;
        let a = 0.82;
        if (!inFocus(p)) a = 0.12;
        if (hits && !hits.has(p.i)) a = Math.min(a, 0.12);
        if (hy != null && a > 0.5) a = p.b <= hy && p.d >= hy ? 1 : 0.4;
        const lv = levelIn(L, nkey("life", p.id));
        if (lv === 0) a = Math.min(a, L!.hover ? 0.35 : 0.13); else if (lv >= 2) a = 1; else if (lv === 1) a = Math.max(a, 0.75);
        if (p === sel || p === hov) a = 1;
        alpha.set(p.i, a);
        const y = o.y, big = p === JESUS, sh = shineOf(p.id, p === JESUS ? "#F3DFA6" : LANE[p.l].c), col = sh.soft;
        const gl = big ? 1 : lv >= 2 ? Math.max(sh.g, 0.85) : sh.g;
        cx.lineCap = "round";
        cx.globalCompositeOperation = "lighter";
        cx.globalAlpha = a * (0.06 + 0.12 * gl) * (p === sel || lv === 3 ? 1.7 : lv === 2 ? 1.4 : 1); cx.strokeStyle = col; cx.lineWidth = (big ? 16 : 7) + 14 * gl;
        cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x1, y); cx.stroke();
        cx.globalAlpha = a * (0.14 + 0.24 * gl); cx.lineWidth = (big ? 7 : 3) + 4 * gl;
        cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x1, y); cx.stroke();
        cx.globalCompositeOperation = "source-over";
        cx.globalAlpha = a; cx.lineWidth = big ? 2.8 : 1.4 + 0.8 * gl;
        if (p.k === 1 || p.k === 3) {
          const g = cx.createLinearGradient(x0, 0, x1, 0);
          g.addColorStop(0, hexA(col, p.k === 1 ? 0.25 : 1)); g.addColorStop(0.18, hexA(col, 1)); g.addColorStop(0.82, hexA(col, 1)); g.addColorStop(1, hexA(col, 0.25));
          cx.strokeStyle = g;
        } else cx.strokeStyle = col;
        if (p.k === 2) cx.setLineDash([3, 4]);
        cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x1, y); cx.stroke();
        cx.setLineDash([]);
        // every life begins with a small bright light, never a dark point
        if (x0 > -10 && x0 < W + 10) {
          cx.globalCompositeOperation = "lighter";
          const sg = cx.createRadialGradient(x0, y, 0, x0, y, big ? 12 : 7); sg.addColorStop(0, hexA(col, 0.75 * a)); sg.addColorStop(1, hexA(col, 0));
          cx.globalAlpha = 1; cx.fillStyle = sg; cx.beginPath(); cx.arc(x0, y, big ? 12 : 7, 0, 7); cx.fill();
          cx.globalCompositeOperation = "source-over";
          cx.globalAlpha = a; cx.fillStyle = "#FFF8E6"; cx.beginPath(); cx.arc(x0, y, big ? 3 : 1.9, 0, 7); cx.fill();
        }
      }
      cx.globalAlpha = 1;

      // practices: a ring on the life that first taught it, or on its tradition's river
      // a soft glowing mark: a halo, a bright core, a short tail of light (temples, practices, ideas)
      const glowMark = (x: number, y: number, c: string, a: number, r: number, tail: number) => {
        cx.globalCompositeOperation = "lighter";
        const g = cx.createRadialGradient(x, y, 0, x, y, r * 3.2); g.addColorStop(0, hexA(c, 0.8 * a)); g.addColorStop(0.4, hexA(c, 0.25 * a)); g.addColorStop(1, hexA(c, 0));
        cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r * 3.2, 0, 7); cx.fill();
        if (tail) { const tg = cx.createLinearGradient(x, 0, x + tail, 0); tg.addColorStop(0, hexA(c, 0.7 * a)); tg.addColorStop(1, hexA(c, 0)); cx.strokeStyle = tg; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + tail, y); cx.stroke(); }
        cx.globalCompositeOperation = "source-over";
      };
      for (const o of nodePos.values()) ease(o);
      // practices: a ring of light where each first appears, joined to the life that first taught it
      if (lay.prac) for (const [pid, pa] of PRAC_AT) {
        const o = nodePos.get(`prac:${pid}`); if (!o) continue;
        const x = X(pa.y), y = o.y; if (x < -10 || x > W + 10) continue;
        const lv = levelIn(L, nkey("prac", pid)), c = soften(LANE[pa.lane]?.c ?? "#F3DFA6", 0.35);
        const a = (flt.lane && flt.lane !== pa.lane) || lv === 0 ? 0.28 : 1;
        if (pa.p && lay.lives && lv !== 0) {
          const lo2 = pos.get(pa.p.i); if (lo2) { const lx2 = pAt(pa.p, pa.y); cx.globalCompositeOperation = "lighter"; cx.strokeStyle = c; cx.globalAlpha = 0.22 * a; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(lx2, lo2.y); cx.bezierCurveTo(lx2, (lo2.y + y) / 2, x, (lo2.y + y) / 2, x, y); cx.stroke(); cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; }
        }
        glowMark(x, y, c, a, lv >= 2 ? 4.4 : 3.4, 22);
        cx.globalAlpha = a; cx.strokeStyle = lv >= 2 ? "#FFFBEF" : "#FFF3D0"; cx.lineWidth = lv >= 2 ? 1.8 : 1.4; cx.beginPath(); cx.arc(x, y, lv >= 2 ? 4.6 : 3.6, 0, 7); cx.stroke();
        cx.globalAlpha = 1;
        pracHits.push({ x, y, id: pid });
      }

      // ---- the light of influence: from the focus to all it lit, and from all that lit it ---
      if (L) {
        let n = 0;
        const cap = L.hover ? 40 : 200;
        for (const [k, v] of L.down) {
          if (v.d > 2 || n > cap) continue;
          const a = anchor(v.via, k, true), b = anchor(k, v.via, false); if (!a || !b) continue;
          beam(a, b, "#F3DFA6", (L.hover ? 0.45 : 1) * (v.d === 1 ? 1 : 0.42), (n * 0.137) % 1, t); n++;
        }
        for (const [k, v] of L.up) {
          if (n > cap + 60) break;
          const a = anchor(k, v.via, true), b = anchor(v.via, k, false); if (!a || !b) continue;
          beam(a, b, "#cfe0ff", (L.hover ? 0.35 : 0.75) * (v.d === 1 ? 1 : 0.45), (n * 0.211) % 1, t); n++;
        }
      }

      // ---- temples on the axis itself: a point of light when each was raised -------------------
      if (lay.sites) {
        for (const r of shownSites) {
          const st = r.s, x = X(Math.max(LO + 60, st.built)), o = nodePos.get(`site:${st.id}`); if (!o || x < -14 || x > W + 14) continue;
          const siteY = o.y;
          const c = soften(LANE[st.lane].c, 0.3), q = r.score / 100, lv = levelIn(L, nkey("site", st.id));
          const dimS = (flt.lane && flt.lane !== st.lane) || lv === 0 ? 0.28 : 1, hh = 2.6 + 3.4 * q + (lv >= 2 ? 1.5 : 0), gr = 8 + 16 * q;
          glowMark(x, siteY, c, dimS * 0.6, 0, 26);
          cx.globalCompositeOperation = "lighter";
          const gg = cx.createRadialGradient(x, siteY, 0, x, siteY, gr);
          gg.addColorStop(0, hexA(c, 0.6 * dimS)); gg.addColorStop(0.35, hexA(c, 0.2 * dimS)); gg.addColorStop(1, hexA(c, 0));
          cx.fillStyle = gg; cx.beginPath(); cx.arc(x, siteY, gr, 0, 7); cx.fill();
          cx.globalCompositeOperation = "source-over";
          cx.globalAlpha = dimS; cx.fillStyle = c;
          cx.beginPath(); cx.moveTo(x, siteY - hh); cx.lineTo(x + hh * 0.8, siteY); cx.lineTo(x, siteY + hh); cx.lineTo(x - hh * 0.8, siteY); cx.closePath(); cx.fill();
          cx.fillStyle = "rgba(255,248,228,.92)"; cx.beginPath(); cx.arc(x, siteY, hh * 0.32, 0, 7); cx.fill();
          if (lv >= 2) { cx.strokeStyle = "#FFF3D0"; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(x, siteY, hh + 4, 0, 7); cx.stroke(); }
          cx.globalAlpha = 1;
          siteHits.push({ x, y: siteY, id: st.id });
        }
      }
      // first ideas: a star where each first appears on this timeline
      if (lay.ideas) for (const f of IDEA_FIRST) {
        const no = nodePos.get(`idea:${f.k}`); if (!no) continue;
        const x = X(f.y), ideaY = no.y; if (x < -10 || x > W + 10) continue;
        const on = flt.idea === f.k || ideaHov === f.k;
        glowMark(x, ideaY, "#F3DFA6", on ? 1 : 0.7, on ? 4.5 : 3.4, 0);
        star(x, ideaY, on ? 5.4 : 4, 1);
        const lo2 = lay.lives ? pos.get(f.p.i) : undefined;
        if (lo2) {
          cx.strokeStyle = on ? "rgba(243,223,166,.6)" : "rgba(243,223,166,.16)"; cx.lineWidth = 1; cx.setLineDash([2, 4]);
          cx.beginPath(); cx.moveTo(x, ideaY + (lo2.y > ideaY ? 6 : -6)); cx.lineTo(X(f.p.b), lo2.y); cx.stroke(); cx.setLineDash([]);
        }
        ideaHits.push({ x, y: ideaY, k: f.k });
      }
      // sacred texts: a small lit page where each took shape
      if (lay.texts) for (const tx of TEXTS) {
        const o = nodePos.get(`text:${tx.id}`); if (!o) continue;
        const x = X(tx.from), y = o.y; if (x < -10 || x > W + 10) continue;
        const lv = levelIn(L, nkey("text", tx.id)), c = soften(LANE[tx.lane]?.c ?? "#F3DFA6", 0.35);
        const a = (flt.lane && flt.lane !== tx.lane && !tx.lanes.includes(flt.lane)) || lv === 0 ? 0.28 : 1, h2 = lv >= 2 ? 5.6 : 4.4;
        glowMark(x, y, c, a, lv >= 2 ? 4.6 : 3.6, 18);
        cx.globalAlpha = a; cx.fillStyle = "rgba(255,248,228,.95)"; cx.strokeStyle = c; cx.lineWidth = 1.2;
        cx.beginPath(); cx.rect(x - h2 * 0.75, y - h2, h2 * 1.5, h2 * 2); cx.fill(); cx.stroke();
        cx.strokeStyle = hexA(c, 0.9); cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(x - h2 * 0.4, y - h2 * 0.3); cx.lineTo(x + h2 * 0.4, y - h2 * 0.3); cx.moveTo(x - h2 * 0.4, y + h2 * 0.25); cx.lineTo(x + h2 * 0.4, y + h2 * 0.25); cx.stroke();
        cx.globalAlpha = 1;
        textHits.push({ x, y, id: tx.id });
      }

      // ---- labels, by priority, never on top of each other ----------------------------------
      const RW = viewW(); // labels end before the side card when it is open
      const placed: { x: number; y: number; w: number; h: number }[] = [];
      const free = (r: { x: number; y: number; w: number; h: number }) => !placed.some((o) => r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h);
      const cands: { p: P; a: number; x0: number; x1: number; pr: number; len: number }[] = [];
      if (lay.lives) for (const p of P) {
        if (!alpha.has(p.i)) continue;
        const a = alpha.get(p.i)!, x0 = X(p.b), x1 = Math.max(X(p.d), x0 + 3);
        const lv = levelIn(L, nkey("life", p.id));
        const pr = p === sel || lv === 3 ? 0 : p === hov ? 1 : (hits && hits.has(p.i)) || lv === 2 ? 2 : p === JESUS ? 3 : 4;
        if (pr === 4 && a < 0.3) continue;
        cands.push({ p, a, x0, x1, pr, len: Math.min(x1, W) - Math.max(x0, 0) });
      }
      cands.sort((u2, v) => u2.pr - v.pr || v.len - u2.len);
      labelOf = new Map();
      // the rivers' names come right after the chosen lives: written along the water, not in a column
      const TF = `italic 600 14px ${FONT_D}`;
      const threadLabels = () => {
        cx.font = TF;
        for (const h of threadHits) {
          const th = THREADS.find((x) => x.k === h.k)!, nm = LANE[h.k].n, w = tw(nm, TF), y = h.y - 6;
          const x0 = X(th.start), lv = levelIn(L, nkey("lane", h.k));
          const xs: number[] = [];
          if (x0 > -w * 0.4 && x0 < RW - w - 6) xs.push(Math.max(6, x0 + 8));
          const stagger = 90 + ((LANE[h.k].i * 157) % 360);
          for (let xx = Math.max(x0 + 8 + 560, stagger); xx < Math.min(h.x1, RW) - w - 10; xx += 620) if (xx > 6) xs.push(xx);
          for (const lx of xs) {
            const r = { x: lx - 3, y: y - 12, w: w + 6, h: 15 };
            if (!free(r)) continue;
            placed.push(r);
            cx.globalAlpha = (flt.lane && flt.lane !== h.k) || lv === 0 ? 0.3 : 0.95;
            cx.shadowColor = "rgba(10,6,3,.95)"; cx.shadowBlur = 7;
            cx.fillStyle = LANE[h.k].c; cx.fillText(nm, lx, y);
            cx.shadowBlur = 0; cx.globalAlpha = 1;
          }
          // at now: how many keep this light today (est.)
          if (th.n && !th.end && !narrow && nx > 60 && nx < W + 2) {
            const lbl = th.label, f2 = `500 10.5px ${FONT_B}`, w2 = tw(lbl, f2), r = { x: Math.min(nx, RW) - w2 - 10, y: h.y + 3, w: w2 + 4, h: 12 };
            if (free(r)) { placed.push(r); cx.font = f2; cx.globalAlpha = lv === 0 ? 0.3 : 0.7; cx.fillStyle = LANE[h.k].c; cx.fillText(lbl, r.x + 2, h.y + 13); cx.globalAlpha = 1; cx.font = TF; }
          }
        }
      };
      let threadsDone = false;
      for (const c of cands) {
        if (c.pr > 2 && !threadsDone) { threadLabels(); threadsDone = true; }
        const bold = c.p === sel || c.p === JESUS, w = bold ? tw(c.p.n, NAMEB) : nameW(c.p.n);
        const lx = Math.max(c.x0 + 7, Math.min(8, c.x1 - w - 4));
        const y = pos.get(c.p.i)!.y;
        if (c.pr > 2 && lx + w > RW - 4) continue;
        const r = { x: lx - 3, y: y - (narrow ? 18 : 16), w: w + 6, h: narrow ? 16 : 14 };
        if (c.pr > 1 && !free(r)) continue;
        placed.push(r); labelOf.set(c.p.i, r);
        cx.globalAlpha = Math.max(0.6, c.a);
        cx.font = bold ? NAMEB : NAMEF;
        cx.fillStyle = bold ? "#F3DFA6" : c.p === hov ? "#ffffff" : "#EFE8DA";
        cx.fillText(c.p.n, lx, y - 5);
      }
      if (!threadsDone) threadLabels();
      cx.globalAlpha = 1;
      // temples, first ideas and practices: their names beside their light, in their own row
      const nodeLabel = (x: number, y: number, nm: string, font: string, col: string, a: number) => {
        const w = tw(nm, font), r = { x: x + 8, y: y - (narrow ? 8 : 7), w: w + 4, h: narrow ? 13 : 11 };
        if (r.x + r.w > RW - 4 || r.x < -w || !free(r)) return;
        placed.push(r); cx.font = font; cx.globalAlpha = a; cx.fillStyle = col; cx.fillText(nm, x + 10, y + 4); cx.globalAlpha = 1;
      };
      if (lay.sites) for (const h of [...siteHits].sort((a2, b2) => (SITE_SCORE.get(b2.id) ?? 0) - (SITE_SCORE.get(a2.id) ?? 0))) {
        const st = SITE_BY.get(h.id)!, lv = levelIn(L, nkey("site", st.id));
        nodeLabel(h.x, h.y, st.built < LO ? `${st.n} ←` : st.n, SITEF, lv >= 2 ? "#FFF3D0" : soften(LANE[st.lane].c, 0.55), (flt.lane && flt.lane !== st.lane) || lv === 0 ? 0.35 : 0.95);
      }
      if (lay.ideas) for (const h of ideaHits) {
        const fi = IDEA_FIRST.find((x) => x.k === h.k)!;
        nodeLabel(h.x, h.y, fi.n, IDF, flt.idea === fi.k || ideaHov === fi.k ? "#FFF3D0" : "#F0D9A0", 0.95);
      }
      if (lay.texts) for (const h of textHits) {
        const tx = textById(h.id)!, lv = levelIn(L, nkey("text", h.id));
        nodeLabel(h.x, h.y, tx.n, IDF, lv >= 2 ? "#FFFBEF" : soften(LANE[tx.lane]?.c ?? "#F3DFA6", 0.6), lv === 0 ? 0.35 : 0.95);
      }
      if (lay.prac) for (const h of pracHits) {
        const pr = PRACTICE_INFO[h.id], lv = levelIn(L, nkey("prac", h.id));
        nodeLabel(h.x, h.y, pr.n, SMF, lv >= 2 ? "#FFFBEF" : "rgba(253,246,226,.85)", (flt.lane && flt.lane !== pr.l) || lv === 0 ? 0.35 : 0.9);
      }
      const SF = "italic 600 12px " + FONT_D;
      if (lay.trad) for (const h of schoolHits) {
        const sc = SCHOOL_BY.get(h.id)!; cx.font = SF;
        const lx = Math.max(h.x0 + 6, 8), w = tw(sc.n, SF), r = { x: lx - 2, y: h.y + 2, w: w + 4, h: 13 };
        if (lx + w > Math.min(RW - 4, h.x1 + 400) || !free(r)) continue;
        placed.push(r); cx.globalAlpha = (flt.lane && flt.lane !== sc.lane) || levelIn(L, nkey("school", sc.id)) === 0 ? 0.3 : 0.85;
        cx.fillStyle = LANE[sc.lane].c; cx.fillText(sc.n, lx, h.y + 12); cx.globalAlpha = 1;
      }
      if (lay.prac && W * S < 1400) for (const h of pracHits) {
        const pr = PRACTICE_INFO[h.id]; cx.font = "500 11px " + FONT_B;
        const w = tw(pr.n, cx.font), r = { x: h.x + 6, y: h.y - 15, w: w + 4, h: 13 };
        if (r.x + r.w > RW - 4 || !free(r)) continue;
        placed.push(r); cx.fillStyle = "rgba(253,250,243,.8)"; cx.fillText(pr.n, h.x + 8, h.y - 5);
      }

      // two lights of the same size: the time of Christ, and now
      const halo = (hx: number, hy2: number, tl: string, sub: string, cross: boolean, quiet = false) => {
        cx.globalCompositeOperation = "lighter";
        const HR = narrow ? 64 : 110;
        const hg = cx.createRadialGradient(hx, hy2, 0, hx, hy2, HR);
        hg.addColorStop(0, "rgba(253,246,222,.9)"); hg.addColorStop(0.16, "rgba(233,208,150,.38)"); hg.addColorStop(1, "rgba(229,200,140,0)");
        cx.fillStyle = hg; cx.beginPath(); cx.arc(hx, hy2, HR, 0, 7); cx.fill();
        cx.globalCompositeOperation = "source-over";
        cx.strokeStyle = "rgba(240,220,165,.95)"; cx.lineWidth = 1.3;
        cx.beginPath(); cx.arc(hx, hy2, 15, 0, 7); cx.stroke();
        cx.lineWidth = 1.1;
        if (cross) for (let k = 0; k < 4; k++) { const a2 = (k * Math.PI) / 2; cx.beginPath(); cx.moveTo(hx + Math.cos(a2) * 4, hy2 + Math.sin(a2) * 4); cx.lineTo(hx + Math.cos(a2) * 15, hy2 + Math.sin(a2) * 15); cx.stroke(); }
        else { cx.fillStyle = "rgba(255,248,228,.95)"; cx.beginPath(); cx.arc(hx, hy2, 4.5, 0, 7); cx.fill(); }
        const rot = reduce ? 0 : (now / 1000) * (cross ? 0.06 : -0.06);
        cx.strokeStyle = "rgba(240,224,190,.4)"; cx.lineWidth = 1;
        for (let k = 0; k < 24; k++) { const a2 = rot + (k * Math.PI) / 12, r2 = k % 2 ? 26 : 32; cx.beginPath(); cx.moveTo(hx + Math.cos(a2) * 19, hy2 + Math.sin(a2) * 19); cx.lineTo(hx + Math.cos(a2) * r2, hy2 + Math.sin(a2) * r2); cx.stroke(); }
        if (quiet) return;
        const HF = `italic 600 ${narrow ? 17 : 21}px ${FONT_D}`;
        const wl = Math.max(tw(tl, HF), tw(sub, NAMEF));
        // the words stay inside the canvas even when the light itself is just beyond the edge
        const hw = viewW();
        const lx = Math.max(8, Math.min(hw - wl - 8, hx + 40 + wl < hw - 8 ? hx + 40 : hx - 40 - wl));
        cx.font = HF; cx.fillStyle = "#F3DFA6"; cx.fillText(tl, lx, hy2 + 2);
        cx.font = NAMEF; cx.fillStyle = "rgba(240,224,190,.8)"; cx.fillText(sub, lx, hy2 + 18);
      };
      // the sky line: one horizon from the first temples to now, with the time of Christ and now
      {
        const xa = Math.max(-10, X(LO)), xb = Math.min(W + 10, X(NOW)), hy0 = TOP * 0.5;
        if (xb > xa) {
          const g = cx.createLinearGradient(xa, 0, xb, 0); g.addColorStop(0, "rgba(243,223,166,.08)"); g.addColorStop(0.5, "rgba(243,223,166,.3)"); g.addColorStop(1, "rgba(243,223,166,.45)");
          cx.fillStyle = g; cx.fillRect(xa, hy0 - 0.5, xb - xa, 1);
        }
      }
      {
        // when the two lights stand close (zoomed far out, or on a phone) only "Now" keeps its words
        const nx2 = X(NOW), close = Math.abs(nx2 - bx) < (narrow ? 190 : 260);
        if (beamOn) halo(bx, TOP * 0.5, "Time of Christ", "c. 4 BC – AD 30/33", true, close && nx2 > -120 && nx2 < W + 120);
        if (nx2 > -120 && nx2 < W + 120) halo(nx2, TOP * 0.5, "Now", `AD ${NOW} · today`, false);
      }

      cx.drawImage(vig!, 0, 0, W, H);

      if (hy != null && mx != null) {
        const g = cx.createLinearGradient(0, TOP, 0, H - AX);
        g.addColorStop(0, "rgba(240,224,190,0)"); g.addColorStop(0.25, "rgba(240,224,190,.5)"); g.addColorStop(1, "rgba(240,224,190,.15)");
        cx.fillStyle = g; cx.fillRect(mx - 0.5, TOP, 1, H - AX - TOP);
        const tt = yr(hy), PF = `600 12px ${FONT_B}`;
        const w = tw(tt, PF) + 18, px = Math.min(W - w - 4, Math.max(4, mx - w / 2));
        cx.fillStyle = "#C9A063"; rr(cx, px, H - AX + 5, w, 21, 10.5); cx.fill();
        cx.font = PF; cx.fillStyle = "#2A1C10"; cx.fillText(tt, px + 9, H - AX + 19.5);
      }
      drawScrub();
    }

    const sXof = (y: number) => ((u(y) - ULO) / (UHI - ULO)) * scrub.clientWidth;
    const sUof = (v: number) => ((v - ULO) / (UHI - ULO)) * scrub.clientWidth;
    function drawScrub() {
      const w = scrub.clientWidth, h = scrub.clientHeight;
      sx.clearRect(0, 0, w, h);
      sx.fillStyle = "#241810"; rr(sx, 0, 0, w, h, 10); sx.fill();
      sx.font = `500 12px ${FONT_B}`; sx.textBaseline = "alphabetic";
      for (const y of [-10000, -5000, -2000, 0, 1000, 2000]) {
        const x = sXof(y);
        sx.fillStyle = "rgba(250,243,228,.1)"; sx.fillRect(x, 0, 1, h);
        if (w > 420 || y === 0 || y === -5000) { sx.fillStyle = "rgba(250,243,228,.45)"; sx.fillText(tickLabel(y), x + 4, h - 5); }
      }
      byBirth.forEach((p, i) => {
        const y = 3 + (i / (byBirth.length - 1)) * (h - 18);
        sx.globalAlpha = !inFocus(p) ? 0.2 : hits && !hits.has(p.i) ? 0.2 : 0.9;
        sx.fillStyle = p === JESUS ? "#F3DFA6" : LANE[p.l].c;
        const x0 = sXof(p.b); sx.fillRect(x0, y, Math.max(1.6, sXof(p.d) - x0), 1.8);
      });
      sx.globalAlpha = 1;
      const zx = sXof(0), zg = sx.createLinearGradient(zx - 14, 0, zx + 14, 0);
      zg.addColorStop(0, "rgba(229,200,140,0)"); zg.addColorStop(0.5, "rgba(229,200,140,.35)"); zg.addColorStop(1, "rgba(229,200,140,0)");
      sx.fillStyle = zg; sx.fillRect(zx - 14, 0, 28, h); sx.fillStyle = "#F3DFA6"; sx.fillRect(zx - 0.75, 0, 1.5, h);
      const a = sUof(A), b = sUof(A + viewW() * S), ww = Math.max(8, b - a);
      sx.fillStyle = "rgba(201,160,99,.16)"; rr(sx, a, 1, ww, h - 2, 7); sx.fill();
      sx.strokeStyle = "#C9A063"; sx.lineWidth = 1.5; rr(sx, a, 1, ww, h - 2, 7); sx.stroke();
    }

    // ---- moving through time --------------------------------------------------------------
    function cancelFly() { if (anim) { cancelAnimationFrame(anim); anim = 0; } }
    function fly(a: number, b: number, ms = 1000) {
      cancelFly();
      const a0 = A, s0 = S;
      S = (b - a) / W; clampS(); const s1 = S; A = a; clampA(); const a1 = A; // a, b in drawn (u) years
      pack();
      A = a0; S = s0;
      if (reduce) { A = a1; S = s1; pack(); dirty = true; return; }
      const c0 = a0 + (W * s0) / 2, c1 = a1 + (W * s1) / 2, t0 = performance.now();
      const go = (now: number) => {
        const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
        S = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * e);
        A = c0 + (c1 - c0) * e - (W * S) / 2; dirty = true;
        if (k < 1) anim = requestAnimationFrame(go); else { anim = 0; A = a1; S = s1; pack(); }
      };
      anim = requestAnimationFrame(go);
    }
    function flyToRange(a: number, b: number) { const ua = u(a), vw = viewW(), pad = vw * 0.04, padR = narrow ? vw * 0.26 : pad, s1 = (u(b) - ua) / Math.max(100, vw - pad - padR); fly(ua - pad * s1, ua - pad * s1 + W * s1); }
    function flyToLife(p: P) {
      if (p === JESUS) { flyToRange(...VIEWS["life-of-christ"].r); return; }
      const span = Math.min(900, Math.max(70, (p.d - p.b) * 3.2)), c = (p.b + p.d) / 2;
      flyToRange(c - span * 0.5, c + span * 0.5);
    }
    let zt = 0;
    function zoomAt(k: number, px: number) {
      cancelFly(); stopPlay();
      const yc = A + px * S; S *= k; clampS(); A = yc - px * S; clampA(); dirty = true;
      clearTimeout(zt); zt = window.setTimeout(() => pack(), 170);
    }
    const eraBtns = () => R.querySelectorAll<HTMLButtonElement>("[data-era]");
    function setView(v: string) {
      const r = VIEWS[v]; if (!r) return;
      stopPlay();
      eraBtns().forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.era === v)));
      if (v === "life-of-christ") select(JESUS);
      flyToRange(r.r[0], r.r[1]);
    }
    function clearEra() { eraBtns().forEach((b) => b.setAttribute("aria-pressed", "false")); }

    const FLABEL: Record<string, string> = { lane: "Tradition", idea: "First idea", country: "Country", f: "Women sages" };
    function setFilter(kind: "lane" | "idea" | "country" | "f", v: string | null, travel = true) {
      if (kind === "f") flt.f = !!v; else flt[kind] = v;
      R.querySelectorAll<HTMLButtonElement>("[data-f]").forEach((b) => {
        const [fk, fv] = b.dataset.f!.split(":"), cur = fk === "f" ? (flt.f ? "1" : "") : (flt[fk as "lane"] ?? "");
        b.setAttribute("aria-pressed", String(fv === "" ? !cur : cur === fv));
      });
      R.querySelectorAll<HTMLElement>("[data-tabbtn]").forEach((b) => {
        const fk = b.dataset.tabbtn!, on = fk === "f" ? flt.f : !!flt[fk as "lane"];
        b.classList.toggle(s.on, on);
        const v2 = b.querySelector("em"); if (v2) v2.textContent = fk === "lane" && flt.lane ? LANE[flt.lane].n : fk === "idea" && flt.idea ? IDEA[flt.idea] : fk === "country" && flt.country ? flt.country : "";
      });
      const act = q1<HTMLDivElement>("active"), list = visibleList();
      const chips = (["lane", "idea", "country", "f"] as const).filter((k2) => (k2 === "f" ? flt.f : flt[k2])).map((k2) =>
        `<button data-unf="${k2}" aria-label="Remove ${esc(FLABEL[k2])} filter">${esc(k2 === "f" ? "Women sages" : k2 === "lane" ? LANE[flt.lane!].n : k2 === "idea" ? IDEA[flt.idea!] : flt.country!)} <b aria-hidden="true">×</b></button>`);
      act.hidden = !chips.length;
      act.innerHTML = chips.length ? `<span>${list.length} ${list.length === 1 ? "life" : "lives"}</span>${chips.join("")}${chips.length > 1 ? '<button data-unf="all" class="all">Clear all</button>' : ""}` : "";
      pack();
      if (travel && filtered() && list.length) { const lo = Math.min(...list.map((p) => p.b)), hi = Math.max(...list.map((p) => p.d)); const pad = Math.max(40, (hi - lo) * 0.1); flyToRange(lo - pad, Math.min(2060, hi + pad)); clearEra(); }
      if (sel && !inFocus(sel) && filtered()) { if (wide()) intro(); else closeCard(); }
      window.dispatchEvent(new CustomEvent("now:flt", { detail: { ...flt } }));
    }
    function setHits(ids: number[] | null, label = "") {
      hits = ids ? new Set(ids) : null; hitsLabel = label; dirty = true;
      const chip = q1<HTMLDivElement>("hits");
      if (ids && label) { chip.hidden = false; chip.querySelector("span")!.textContent = `${label} · ${ids.length}`; } else chip.hidden = true;
    }

    const panel = q1<HTMLDivElement>("panel"), scrim = q1<HTMLDivElement>("scrim");
    function openPanel(tab: string) {
      panel.hidden = false; scrim.hidden = wide(); panel.dataset.tab = tab;
      panel.querySelectorAll<HTMLButtonElement>("[data-ptab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.ptab === tab)));
      R.querySelectorAll<HTMLElement>("[data-tabbtn]").forEach((b) => b.setAttribute("aria-expanded", String(b.dataset.tabbtn === tab)));
    }
    function closePanel() {
      panel.hidden = true; scrim.hidden = true;
      R.querySelectorAll<HTMLElement>("[data-tabbtn]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
    const onDocDown = (e: PointerEvent) => {
      if (panel.hidden) return;
      const t = e.target as HTMLElement;
      if (!panel.contains(t) && !t.closest("[data-tabbtn]")) closePanel();
    };
    document.addEventListener("pointerdown", onDocDown);

    const visibleList = () => byBirth.filter((p) => inFocus(p) && (!hits || hits.has(p.i)));
    function step(dir: number) {
      const L = visibleList(); if (!L.length) return;
      let i = sel ? L.indexOf(sel) : -1;
      if (i < 0) {
        const cy = Yr(viewW() / 2), f = L.findIndex((p) => p.b >= cy);
        i = dir > 0 ? (f < 0 ? L.length - 1 : f - 1) : f < 0 ? L.length : f;
      }
      const n = L[(i + dir + L.length) % L.length];
      evOn = null; select(n); flyToLife(n); clearEra();
    }
    let playT = 0;
    function setPlay(on: boolean) {
      clearInterval(playT); playT = 0;
      playB.setAttribute("aria-pressed", String(on)); playB.textContent = on ? "Pause" : "Walk through time";
      if (on) { step(1); playT = window.setInterval(() => step(1), 5200); }
    }
    function stopPlay() { if (playT) setPlay(false); }

    // ---- the card ---------------------------------------------------------------------------
    function relation(p: P) {
      if (p === JESUS) return "The centre of this timeline";
      if (p.b <= 33 && p.d >= -5) return "Alive in the lifetime of Christ";
      const mid = (p.b + p.d) / 2, n = Math.round(Math.abs(mid) / 10) * 10;
      return mid < 0 ? `About ${n.toLocaleString("en-US")} years before Christ` : `About ${n.toLocaleString("en-US")} years after Christ`;
    }
    const contemporaries = (p: P) => byBirth.filter((o) => o !== p && o.b <= p.d && o.d >= p.b);
    const medallion = (p: P) => {
      const im = LIFE_IMG[p.id];
      const init = esc(p.n.replace(/^The /, "").charAt(0));
      if (im?.src) return `<div class="init has"><img src="${esc(im.src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('has');this.remove()"><span>${init}</span></div>`;
      return `<div class="init"><span>${init}</span></div>`;
    };
    function openKind(kind: string, id: string) {
      if (kind === "life") { const p = P.find((x) => x.id === id); if (p) { evOn = null; select(p); if (active()) flyToLife(p); } return; }
      const html = kind === "site" ? siteCard(id) : kind === "school" ? schoolCard(id) : kind === "practice" ? practiceCard(id) : kind === "place" ? placeCard(id) : kind === "idea" ? ideaCard(id) : kind === "lane" ? laneCard(id) : kind === "text" ? textCard(id) : "";
      if (!html) return;
      sel = null; dirty = true; card.classList.remove(s.full);
      focus = kind === "site" ? nkey("site", id) : kind === "school" ? nkey("school", id) : kind === "practice" ? nkey("prac", id) : kind === "lane" ? nkey("lane", id) : kind === "text" ? nkey("text", id) : null;
      card.innerHTML = html.replace('<h3', lightHTML(focus) + '<h3'); card.hidden = false; card.scrollTop = 0;
    }
    const flyToSet = (L: P[]) => { if (L.length < 2) { if (L[0]) flyToLife(L[0]); return; } const lo = Math.min(...L.map((p) => p.b)), hi = Math.max(...L.map((p) => p.d)); const pad = Math.max(40, (hi - lo) * 0.12); flyToRange(lo - pad, hi + pad); clearEra(); };
    const nameOf = (k: string) => { const [kind, id] = nsplit(k); return kind === "life" ? PID.get(id)?.n : kind === "lane" ? LANE[id]?.n : kind === "school" ? SCHOOL_BY.get(id)?.n : kind === "site" ? SITE_BY.get(id)?.n : kind === "text" ? textById(id)?.n : PRACTICE_INFO[id]?.n; };
    const openOf = (k: string) => { const [kind, id] = nsplit(k); return `${kind === "prac" ? "practice" : kind}:${id}`; };
    /** What a node lit on the timeline, counted, and what lit it. */
    function lightHTML(k: string | null) {
      if (!k) return "";
      const i2 = influenceOf(k), up = [...upstream(k, 1).keys()].filter((x) => nameOf(x));
      const pl = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : "");
      const parts = [pl(i2.lives, "life", "lives"), pl(i2.lanes.length, "tradition", "traditions"), pl(i2.schools, "school", "schools"), pl(i2.practices, "practice", "practices"), pl(i2.sites, "temple", "temples"), pl(i2.texts, "text", "texts")].filter(Boolean);
      const firsts = [...downstream(k, 1).keys()].filter((x) => nameOf(x)).slice(0, 10);
      if (!parts.length && !up.length) return "";
      return `<div class="light"><h3>The light that flowed on</h3>${parts.length ? `<p class="body">On this timeline it lit ${parts.join(" · ")}${i2.people ? `; the traditions it flowed into hold about ${fmtN(i2.people)} people today (est.)` : ""}.</p>` : '<p class="body">No sourced thread leads on from here yet.</p>'}${firsts.length ? `<div class="chips">${firsts.map((x) => `<button data-open="${openOf(x)}">${esc(nameOf(x)!)}</button>`).join("")}</div>` : ""}${up.length ? `<p class="lit">Lit by</p><div class="chips">${up.slice(0, 8).map((x) => `<button data-open="${openOf(x)}">${esc(nameOf(x)!)}</button>`).join("")}</div>` : ""}<p class="note">On the timeline, gold beams run to what it lit, pale blue ones from what lit it. Counted only from sourced links.</p></div>`;
    }
    function select(p: P) {
      sel = p; dirty = true; focus = nkey("life", p.id);
      const L = LANE[p.l], w = contemporaries(p), im = LIFE_IMG[p.id];
      let h = `<button class="grab" data-grab aria-label="Expand or shrink"></button><button class="x" data-x aria-label="Close">×</button>
        ${medallion(p)}
        <p class="trad"><i style="background:${L.c}"></i>${esc(L.n)} · ${esc(p.p)}</p>
        <h2>${esc(p.n)}</h2>
        <p class="dates">${esc(dates(p))}</p>
        <p class="about">${esc(p.s)}</p>
        <p class="rel">${esc(relation(p))}</p>
        <h3>Creation</h3><p class="body">${esc(p.cr || p.w)}</p>
        ${p.ol ? `<h3>Outlook on life</h3><p class="body">${esc(p.ol)}</p>` : ""}
        ${p.ideas.length ? `<h3>First ideas</h3><div class="chips ideas">${p.ideas.map((d) => `<button data-f="idea:${d}" title="Show everyone who saw this">${esc(IDEA[d])}</button>`).join("")}</div>` : ""}
        <h3>Where their influence was felt</h3><p class="body">${esc(p.m)}</p>
        ${lightHTML(focus)}
        ${lifeExtras(p.id)}`;
      if (p.at?.length) {
        h += `<h3>Places and temples</h3><div class="chips">${p.at.map((a) => {
          const pl = PLACES[a], n = LIVES.filter((l) => l.at?.includes(a)).length;
          return `<button data-place="${a}" title="Show everyone remembered at ${esc(pl.n)}">${esc(pl.n)}${n > 1 ? ` <b>${n}</b>` : ""}</button>`;
        }).join("")}</div>`;
        const visit = p.at.map((a) => PLACES[a]).filter((pl) => pl.exp || pl.near);
        if (visit.length) h += `<div class="visit">${visit.map((pl) => pl.exp
          ? `<a href="${experienceHref(pl.exp)}">Visit ${esc(pl.n)} with Luxor Rising →</a>`
          : `<a href="${experienceHref(pl.near!.exp)}">Near ${esc(pl.n)}: visit ${esc(pl.near!.label)} with Luxor Rising →</a>`).join("")}</div>`;
      }
      { const pk = practicesOf(p.id), pl = practiceLinksOf(p.id);
        if (pk.length) h += `<h3>Practices</h3><div class="chips">${pk.map((t) => `<button data-open="practice:${t}" title="${esc(pl.find((x) => x.practice === t)?.line ?? PRACTICE_INFO[t].s ?? "")}">${esc(PRACTICE_INFO[t].n)}</button>`).join("")}</div>`; }
      if (p === JESUS) h += `<h3>The life of Christ</h3><ol>${EV.map((e, i) => `<li data-ev="${i}" class="${i === evOn ? "on" : ""}"><span class="y">${e[0] < 0 ? `c. ${-Math.round(e[0])} BC` : `AD ${Math.round(e[0])}`}</span><span class="t">${esc(e[1])}</span><span class="d">${esc(e[2])}</span></li>`).join("")}</ol>`;
      h += `<div class="acts"><button data-go>Go to this life</button><button data-step="-1" aria-label="Earlier life">‹</button><button data-step="1" aria-label="Later life">›</button></div>`;
      h += `<a class="more" href="${PROFILE(p.id)}" data-more>Read the full profile →</a>`;
      if (p.c.length) h += `<h3>Lived and taught in</h3><div class="chips">${p.c.map((c) => `<button data-f="country:${esc(c)}" title="Show everyone from ${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
      h += `<h3>${w.length ? `Alive at the same time · ${w.length}` : "No one else here lived at the same time"}</h3><div class="chips">${w.map((o) => `<button data-i="${o.i}">${esc(o.n)}</button>`).join("")}</div>`;
      h += `<p class="note">${p.k === 2 ? "These dates are uncertain, traditional or legendary; scholars disagree. " : p.k === 1 ? "Dates marked c. are approximate. " : ""}“Holy, awakened or wise” here means remembered so by a living tradition, not a judgement between traditions.${im?.src ? ` Portrait: ${esc(im.artist)}, ${esc(im.licence)}, <a href="${esc(im.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>.` : ""}</p>`;
      card.innerHTML = h; card.hidden = false; card.scrollTop = 0;
      const on = card.querySelector("li.on"); if (on) on.scrollIntoView({ block: "nearest" });
    }
    function intro() {
      sel = null; focus = null; dirty = true;
      const line = (d: string, o = "") => `<svg width="46" height="10" aria-hidden="true"><line x1="4" y1="5" x2="42" y2="5" stroke="#A07E45" stroke-width="2" stroke-linecap="round" ${d}/>${o}</svg>`;
      const begin = ["Jesus of Nazareth", "The Virgin Mary", "Siddhartha Gautama, the Buddha", "Imhotep", "Rumi", "Hildegard of Bingen", "María Sabina", "Ramana Maharshi"];
      card.innerHTML = `<button class="grab" data-grab aria-label="Expand or shrink"></button><button class="x" data-x aria-label="Close">×</button>
        <p class="trad">The Timeline of Christ</p><h2>A river of light</h2>
        <p class="about">One river, read by age: the oldest at the top, the newest below. Each thin thread is a life; each broad river is a tradition, born where its founder's life touches it and flowing on to now. Temples, practices and first ideas take their place by age too, so the oldest known, the first temples of deep time, stands first. Choose anything and the light it passed on lights up.</p>
        <ul class="legend">
          <li>${line("", '<circle cx="4" cy="5" r="2.4" fill="#A07E45"/>')} Dates well known</li>
          <li>${line('stroke-opacity=".5"', '<circle cx="4" cy="5" r="2.4" fill="#A07E45"/>')} Dates approximate</li>
          <li>${line('stroke-dasharray="3 4"')} Uncertain, traditional or legendary</li>
          <li><svg width="46" height="10" aria-hidden="true"><line x1="4" y1="3" x2="20" y2="3" stroke="#A07E45" stroke-opacity=".35"/><line x1="14" y1="7" x2="40" y2="7" stroke="#A07E45" stroke-opacity=".35"/></svg> The countless who lived in silence, never named</li>
          <li><svg width="46" height="12" aria-hidden="true"><line x1="2" y1="6" x2="44" y2="6" stroke="#A07E45" stroke-width="4" stroke-opacity=".5"/><line x1="10" y1="9" x2="44" y2="9" stroke="#A07E45" stroke-width=".8"/></svg> A tradition's river, with its schools as fine strands</li>
          <li><svg width="46" height="12" aria-hidden="true"><path d="M23 1l5 5-5 5-5-5z" fill="#A07E45"/></svg> A temple, where it was raised</li>
          <li><svg width="46" height="12" aria-hidden="true"><path d="M23 1l1.4 3.6L28 6l-3.6 1.4L23 11l-1.4-3.6L18 6l3.6-1.4z" fill="#A07E45"/></svg> A first idea, where it first appears</li>
          <li><svg width="46" height="10" aria-hidden="true"><path d="M4 8C18 8 26 2 42 2" stroke="#A07E45" stroke-width="1.6" fill="none"/></svg> The light passed on: gold to what it lit, blue from what lit it</li>
          <li><svg width="46" height="10" aria-hidden="true"><circle cx="23" cy="5" r="3.6" fill="none" stroke="#A07E45" stroke-width="1.4"/></svg> A practice, where it first appears</li>
          <li><svg width="46" height="12" aria-hidden="true"><rect x="19.5" y="1.5" width="7" height="9" rx="1" fill="#FFF8E4" stroke="#A07E45" stroke-width="1.1"/></svg> A sacred text, where it took shape</li>
        </ul>
        <p class="keys">${wide() ? "Drag to travel · click the sky, then scroll to zoom · ← → step from life to life · click a life, a river or a temple to see the light it passed on" : "Swipe sideways to travel · pinch to zoom · tap a thread to open a life · filter by tradition, first idea or country above"}</p>
        <h3>Begin with</h3>
        <div class="chips">${begin.map((n) => { const p = P.find((x) => x.n === n)!; return `<button data-i="${p.i}">${esc(n)}</button>`; }).join("")}</div>
        <button class="walk" data-walk>Walk through time</button>
        <p class="note">${P.length} named lives across ${LANES.length} traditions. For every name here, countless others lived in silence, never written down and never heard of; the faint threads are for them.</p>`;
      card.hidden = false; card.scrollTop = 0;
    }
    function closeCard() { card.hidden = true; sel = null; focus = null; evOn = null; dirty = true; }

    const onCard = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest("button,li,a") as HTMLElement | null; if (!t) return;
      if (t.hasAttribute("data-more")) return; // a normal anchor link to the index below
      if (t.tagName === "A") return;
      if (t.dataset.vote) { lightLamp(t, t.dataset.vote, card.querySelector("h2")?.textContent ?? ""); return; }
      if (t.dataset.postcard) { const [kind, id] = t.dataset.postcard.split(":"); openPostcard({ kind: kind as CardKind, id, name: card.querySelector("h2")?.textContent ?? "", lit: false }); return; }
      if (t.dataset.open) { const [k2, id] = t.dataset.open.split(":"); openKind(k2, id); return; }
      if (t.dataset.life) { stopPlay(); const p = P.find((x) => x.id === t.dataset.life); if (p) { toView("timeline"); evOn = null; select(p); flyToLife(p); clearEra(); } return; }
      if (t.dataset.hits) { const ids = t.dataset.hits.split(","), L = P.filter((p) => ids.includes(p.id)); setHits(L.map((p) => p.i), t.dataset.label || "Selected lives"); toView("timeline"); stopPlay(); flyToSet(L); return; }
      if (t.dataset.view) { toView(t.dataset.view); return; }
      if (t.dataset.problem) { toView("practices"); window.dispatchEvent(new CustomEvent("now:problem", { detail: t.dataset.problem })); return; }
      if (t.dataset.gosite) { const st = SITES.find((x) => x.id === t.dataset.gosite); if (st) { toView("timeline"); stopPlay(); clearEra(); flyToRange(st.built - 350, st.built + 350); } return; }
      if (t.dataset.mapto) { toView("map"); window.dispatchEvent(new CustomEvent("now:mapto", { detail: t.dataset.mapto })); return; }
      if (t.hasAttribute("data-x")) { closeCard(); return; }
      if (t.hasAttribute("data-grab")) { card.classList.toggle(s.full); return; }
      if (t.hasAttribute("data-walk")) { setPlay(true); return; }
      if (t.hasAttribute("data-go")) { if (sel) { stopPlay(); flyToLife(sel); clearEra(); } return; }
      if (t.dataset.step) { stopPlay(); step(+t.dataset.step); return; }
      if (t.dataset.f) { stopPlay(); toView("timeline"); const [fk, fv] = t.dataset.f.split(":") as ["idea" | "country" | "lane", string]; setFilter(fk, flt[fk] === fv ? null : fv); return; }
      if (t.dataset.place) {
        const a = t.dataset.place, ids = P.filter((p) => p.at?.includes(a)).map((p) => p.i);
        setHits(ids, `Remembered at ${PLACES[a].n}`); stopPlay();
        if (ids.length > 1) { const L = P.filter((p) => ids.includes(p.i)); const lo = Math.min(...L.map((p) => p.b)), hi = Math.max(...L.map((p) => p.d)); const pad = Math.max(40, (hi - lo) * 0.12); flyToRange(lo - pad, hi + pad); clearEra(); }
        return;
      }
      if (t.dataset.practice) {
        const k = t.dataset.practice, ids = P.filter((p) => p.t?.includes(k)).map((p) => p.i);
        setHits(ids, PRACTICES[k].n); stopPlay();
        if (ids.length > 1) { const L = P.filter((p) => ids.includes(p.i)); const lo = Math.min(...L.map((p) => p.b)), hi = Math.max(...L.map((p) => p.d)); const pad = Math.max(40, (hi - lo) * 0.12); flyToRange(lo - pad, hi + pad); clearEra(); }
        return;
      }
      if (t.dataset.i) { stopPlay(); evOn = null; const p = P[+t.dataset.i]; select(p); flyToLife(p); clearEra(); return; }
      if (t.dataset.ev) {
        stopPlay(); evOn = +t.dataset.ev;
        card.querySelectorAll("li").forEach((li) => li.classList.toggle("on", li === t));
        if (!showEv) setView("life-of-christ"); else dirty = true;
      }
    };
    card.addEventListener("click", onCard);

    // ---- the hand ---------------------------------------------------------------------------
    const inR = (r: { x: number; y: number; w: number; h: number }, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    type Hit = { p?: P; ev?: number; lane?: string; site?: string; school?: string; prac?: string; link?: number; idea?: string; text?: string } | null;
    function hit(x: number, y: number): Hit {
      for (const r of stationHits) if (inR(r, x, y)) return { ev: r.i };
      const tol = mouse ? 8 : 13;
      for (const h of siteHits) if (Math.abs(h.x - x) < tol && Math.abs(h.y - y) < tol + 2) return { site: h.id };
      for (const h of ideaHits) if (Math.abs(h.x - x) < tol && Math.abs(h.y - y) < tol) return { idea: h.k };
      for (const h of textHits) if (Math.abs(h.x - x) < tol && Math.abs(h.y - y) < tol) return { text: h.id };
      for (const h of pracHits) if (Math.abs(h.x - x) < tol - 1 && Math.abs(h.y - y) < tol - 1) return { prac: h.id };
      for (const h of linkHits) if (Math.abs(h.x - x) < tol + 2 && Math.abs(h.y - y) < tol + 6) return { link: h.i };
      let best: P | null = null, bd = 1e9;
      if (lay.lives) for (const p of P) {
        const lr = labelOf.get(p.i); if (lr && inR(lr, x, y)) return { p };
        const o = pos.get(p.i)!, x0 = X(p.b), x1 = Math.max(X(p.d), x0 + 3);
        if (x < x0 - 6 || x > x1 + 6) continue;
        const d = Math.abs(y - o.y);
        if (d < Math.max(mouse ? 7 : 11, rowH * 0.55) && d < bd) { bd = d; best = p; }
      }
      if (best) return { p: best };
      for (const h of schoolHits) if (x >= h.x0 - 4 && x <= h.x1 && Math.abs(h.y - y) < (mouse ? 3 : 6)) return { school: h.id };
      for (const h of threadHits) if (x >= h.x0 && x <= h.x1 && Math.abs(h.y - y) < (mouse ? 6 : 10)) return { lane: h.k };
      return null;
    }
    function showTip(h: Hit) {
      let html: string;
      const lit = (k: string) => { const i = influenceOf(k); const n = i.lives + i.lanes.length + i.schools + i.practices + i.sites + i.texts; return n ? ` · lit ${n} on this timeline` : ""; };
      if (h && h.p) html = `<strong>${esc(h.p.n)}</strong>${esc(dates(h.p))} · ${esc(LANE[h.p.l].n)}${lit(nkey("life", h.p.id))}`;
      else if (h && h.site) { const st = SITE_BY.get(h.site)!; html = `<strong>✦ ${esc(st.n)}</strong>${esc(st.builtLabel)} · ${esc(st.country)} · impact ${SITE_SCORE.get(st.id) ?? "–"}/100`; }
      else if (h && h.school) { const sc = SCHOOL_BY.get(h.school)!; html = `<strong>${esc(sc.n)}</strong>${esc(sc.startLabel)} · a school of ${esc(LANE[sc.lane].n)}`; }
      else if (h && h.prac) { const pr = PRACTICE_INFO[h.prac], pa = PRAC_AT.get(h.prac); html = `<strong>${esc(pr.n)}</strong>Practice · ${esc(pa?.p ? `first taught here by ${pa.p.n}` : pr.startLabel || LANE[pr.l].n)}`; }
      else if (h && h.link != null) { const ln = LANE_LINKS[h.link]; html = `<strong>${esc(LANE[ln.from].n)} → ${esc(LANE[ln.to].n)}</strong>${esc(ln.label)} · ${esc(ln.kind)}<br>${esc(ln.line)}`; }
      else if (h && h.ev != null) html = `<strong>${esc(EV[h.ev][1])}</strong>${esc(EV[h.ev][2])}`;
      else if (h && h.text) { const tx = textById(h.text)!; html = `<strong>${esc(tx.n)}</strong>${esc(tx.when)} · ${esc(tx.place)}${lit(nkey("text", tx.id))}`; }
      else if (h && h.idea) { const f = IDEA_FIRST.find((x) => x.k === h.idea)!; html = `<strong>✧ ${esc(f.n)}</strong>First on this timeline with ${esc(f.p.n)} · ${esc(dates(f.p))}`; }
      else if (h && h.lane) { const th = THREADS.find((x) => x.k === h.lane)!; html = `<strong>${esc(LANE[h.lane].n)}</strong>From ${esc(LANE_INFO[h.lane].startLabel)}${th.label ? ` · ${esc(th.label)}` : ""}${lit(nkey("lane", h.lane))}`; }
      else {
        const y = Yr(mx!), al = byBirth.filter((p) => p.b <= y && p.d >= y && inFocus(p));
        html = `<strong>${yr(y)}</strong>${al.length ? `Alive then: ${al.slice(0, 5).map((p) => esc(p.n)).join(", ")}${al.length > 5 ? ` and ${al.length - 5} more` : ""}` : "No one on this timeline was alive then"}`;
      }
      tip.innerHTML = html; tip.hidden = false;
      const r = tip.getBoundingClientRect();
      let x = mx! + 16, y = my + 18;
      if (x + r.width > W - 8) x = mx! - r.width - 16;
      if (y + r.height > H - 8) y = my - r.height - 14;
      tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
    }
    function click(x: number, y: number) {
      stopPlay();
      const h = hit(x, y);
      if (!h) { if (focus) closeCard(); else if (!wide()) closeCard(); return; }
      if (h.lane) { openKind("lane", h.lane); return; }
      if (h.link != null) { openKind("lane", LANE_LINKS[h.link].to); return; }
      if (h.ev != null) { evOn = h.ev; select(JESUS); return; }
      if (h.idea) { const ids = P.filter((p) => p.ideas.includes(h.idea as never)).map((p) => p.i); setHits(ids, IDEA[h.idea]); openKind("idea", h.idea); return; }
      if (h.site) { openKind("site", h.site); return; }
      if (h.school) { openKind("school", h.school); return; }
      if (h.prac) { openKind("practice", h.prac); return; }
      if (h.text) { openKind("text", h.text); return; }
      evOn = null; select(h.p!);
    }

    // the timeline sits in a scrolling page: plain wheel scrolls the page until the
    // visitor has clicked into the sky (or holds Ctrl), then it zooms
    let engaged = false, hintT = 0;
    const flashHint = () => { hint.hidden = false; clearTimeout(hintT); hintT = window.setTimeout(() => (hint.hidden = true), 1400); };

    const pts = new Map<number, { x: number; y: number }>();
    let moved = 0, pinch: { d: number; A: number; S: number; c: number } | null = null;
    const onDown = (e: PointerEvent) => {
      engaged = true;
      sky.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (pts.size === 1) { drag = { x: e.offsetX }; moved = 0; cancelFly(); }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.abs(a.x - b.x) || 1, A, S, c: (a.x + b.x) / 2 }; drag = null; }
    };
    const onMove = (e: PointerEvent) => {
      const x = e.offsetX, y = e.offsetY;
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x, y });
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.abs(a.x - b.x) || 1, yc = pinch.A + pinch.c * pinch.S;
        S = (pinch.S * pinch.d) / d; clampS(); A = yc - pinch.c * S; clampA(); dirty = true; stopPlay(); clearEra();
        clearTimeout(zt); zt = window.setTimeout(() => pack(), 170);
        return;
      }
      if (drag) {
        const dx = x - drag.x; drag.x = x; moved += Math.abs(dx);
        if (moved > 3) { A -= dx * S; clampA(); dirty = true; stopPlay(); clearEra(); sky.classList.add(s.drag); tip.hidden = true; }
      }
      mouse = e.pointerType === "mouse";
      if (mouse && !(drag && moved > 3)) { mx = x; my = y; const h = hit(x, y); hov = h && h.p ? h.p : null; ideaHov = h && h.idea ? h.idea : null; sky.classList.toggle(s.pt, !!h); showTip(h); dirty = true; }
    };
    const onUp = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) {
        if (drag && moved <= 3 && e.type === "pointerup") click(e.offsetX, e.offsetY);
        drag = null; sky.classList.remove(s.drag);
      }
    };
    const onLeave = () => { mx = null; hov = null; tip.hidden = true; dirty = true; };
    const onStageLeave = () => { engaged = false; };
    const onWheel = (e: WheelEvent) => {
      const sideways = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!sideways && !engaged && !e.ctrlKey) { flashHint(); return; } // let the page scroll
      e.preventDefault(); clearEra();
      if (sideways) { cancelFly(); stopPlay(); A += (e.shiftKey ? e.deltaY || e.deltaX : e.deltaX) * S; clampA(); dirty = true; return; }
      zoomAt(Math.exp(Math.max(-0.4, Math.min(0.4, e.deltaY * (e.ctrlKey ? 0.012 : 0.0018)))), e.offsetX);
    };
    const onDbl = (e: MouseEvent) => { clearEra(); zoomAt(e.shiftKey ? 2 : 0.5, e.offsetX); };
    sky.addEventListener("pointerdown", onDown); sky.addEventListener("pointermove", onMove);
    sky.addEventListener("pointerup", onUp); sky.addEventListener("pointercancel", onUp);
    sky.addEventListener("pointerleave", onLeave); sky.addEventListener("wheel", onWheel, { passive: false });
    sky.addEventListener("dblclick", onDbl); stage.addEventListener("pointerleave", onStageLeave);

    let sdrag: { x: number } | null = null;
    const sDown = (e: PointerEvent) => {
      stopPlay(); cancelFly(); clearEra(); scrub.setPointerCapture(e.pointerId);
      const x = e.offsetX, a = sUof(A), b = sUof(A + viewW() * S);
      if (x < a - 4 || x > b + 4) { A = ULO + (x / scrub.clientWidth) * (UHI - ULO) - (viewW() * S) / 2; clampA(); dirty = true; }
      sdrag = { x };
    };
    const sMove = (e: PointerEvent) => {
      if (!sdrag) return;
      const dx = e.offsetX - sdrag.x; sdrag.x = e.offsetX;
      A += (dx * (UHI - ULO)) / scrub.clientWidth; clampA(); dirty = true;
    };
    const sUp = () => { sdrag = null; };
    scrub.addEventListener("pointerdown", sDown); scrub.addEventListener("pointermove", sMove);
    scrub.addEventListener("pointerup", sUp); scrub.addEventListener("pointercancel", sUp);

    const onControls = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null; if (!b) return;
      if (b.dataset.era) setView(b.dataset.era);
      else if (b.dataset.f) {
        stopPlay();
        const [fk, fv] = b.dataset.f.split(":") as ["lane" | "idea" | "country" | "f", string];
        if (fk === "f") setFilter("f", flt.f ? null : "1");
        else setFilter(fk, fv === "" || flt[fk] === fv ? null : fv);
        if (fk !== "f") closePanel();
      }
      else if (b.dataset.unf) { stopPlay(); if (b.dataset.unf === "all") { flt.lane = flt.idea = flt.country = null; flt.f = false; setFilter("f", null, false); } else setFilter(b.dataset.unf as "lane", null, false); }
      else if (b.dataset.tabbtn) { if (b.dataset.tabbtn === "f") { stopPlay(); setFilter("f", flt.f ? null : "1"); } else openPanel(b.dataset.tabbtn); }
      else if (b.dataset.k === "closepanel") closePanel();
      else if (b.dataset.ptab) openPanel(b.dataset.ptab);
      else if (b.dataset.k === "prev") { stopPlay(); step(-1); }
      else if (b.dataset.k === "next") { stopPlay(); step(1); }
      else if (b.dataset.k === "play") setPlay(!playT);
      else if (b.dataset.k === "zin") { clearEra(); zoomAt(0.6, viewW() / 2); }
      else if (b.dataset.k === "zout") { clearEra(); zoomAt(1 / 0.6, viewW() / 2); }
      else if (b.dataset.k === "clearhits") setHits(null);
      else if (b.dataset.layer) { const k2 = b.dataset.layer as keyof typeof lay; lay[k2] = !lay[k2]; b.setAttribute("aria-pressed", String(lay[k2])); pack(); }
      else if (b.dataset.sites) { setSites(b.dataset.sites); R.querySelectorAll<HTMLButtonElement>("[data-sites]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); if (!lay.sites) { lay.sites = true; R.querySelector('[data-layer="sites"]')?.setAttribute("aria-pressed", "true"); pack(); } }
    };
    R.addEventListener("click", onControls);

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input")) return;
      const k = e.key;
      if (k === "ArrowRight" || k === "ArrowLeft") {
        if (e.shiftKey) { A += (k === "ArrowRight" ? 1 : -1) * W * S * 0.2; clampA(); dirty = true; clearEra(); }
        else { stopPlay(); step(k === "ArrowRight" ? 1 : -1); }
        e.preventDefault();
      } else if (k === "+" || k === "=") { clearEra(); zoomAt(0.7, viewW() / 2); }
      else if (k === "-" || k === "_") { clearEra(); zoomAt(1 / 0.7, viewW() / 2); }
      else if (k === "Escape") { stopPlay(); if (!panel.hidden) closePanel(); else closeCard(); }
      else if (k === "/") { e.preventDefault(); qi.focus(); }
    };
    R.addEventListener("keydown", onKey);

    // ---- search: names, places, practices and traditions --------------------------------------
    let matches: P[] = [], rsel = 0, q = "";
    const hay = (p: P) => [p.n, p.p, LANE[p.l].n, ...p.c, ...p.ideas.map((d) => IDEA[d]), ...(p.at ?? []).map((a) => PLACES[a].n), ...(p.t ?? []).map((t) => PRACTICES[t].n)].join(" | ").toLowerCase();
    const HAY = new Map(P.map((p) => [p.i, hay(p)]));
    function showRes() {
      if (!q) { res.hidden = true; return; }
      res.hidden = false;
      res.innerHTML = matches.length
        ? matches.slice(0, 8).map((p, i) => `<button data-i="${p.i}" class="${i === rsel ? "on" : ""}">${esc(p.n)}<small>${esc(dates(p))} · ${esc(LANE[p.l].n)}</small></button>`).join("")
        : `<p class="none">No one by that name, place, idea or practice on this timeline</p>`;
    }
    function clearSearch() { qi.value = ""; q = ""; matches = []; res.hidden = true; if (hitsLabel.startsWith("Search")) setHits(null); }
    function pick(p: P) { clearSearch(); qi.blur(); evOn = null; select(p); flyToLife(p); clearEra(); }
    const onInput = () => {
      q = qi.value.trim().toLowerCase(); stopPlay();
      matches = q ? byBirth.filter((p) => HAY.get(p.i)!.includes(q)) : [];
      if (q) setHits(matches.map((p) => p.i), `Search “${qi.value.trim()}”`); else setHits(null);
      rsel = 0; showRes();
    };
    const onQKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") { rsel = Math.min(rsel + 1, Math.min(7, matches.length - 1)); showRes(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { rsel = Math.max(0, rsel - 1); showRes(); e.preventDefault(); }
      else if (e.key === "Enter") { const p = matches[rsel]; if (p) pick(p); }
      else if (e.key === "Escape") { clearSearch(); qi.blur(); }
    };
    const onBlur = () => setTimeout(() => (res.hidden = true), 160);
    const onRes = (e: PointerEvent) => { const b = (e.target as HTMLElement).closest("[data-i]") as HTMLElement | null; if (b) { e.preventDefault(); pick(P[+b.dataset.i!]); } };
    qi.addEventListener("input", onInput); qi.addEventListener("keydown", onQKey);
    qi.addEventListener("focus", showRes); qi.addEventListener("blur", onBlur);
    res.addEventListener("pointerdown", onRes);

    // a life opened from the index below ("Show on the timeline")
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail, p = P.find((x) => x.id === id); if (!p) return;
      stopPlay(); evOn = null; select(p); flyToLife(p); clearEra();
    };
    window.addEventListener("timeline:open", onOpen);
    const onFilt = (e: Event) => {
      const d = (e as CustomEvent<{ kind: "lane" | "idea" | "country"; v: string }>).detail; if (!d) return;
      stopPlay(); flt.lane = flt.idea = flt.country = null; flt.f = false; setFilter(d.kind, d.v);
    };
    window.addEventListener("timeline:filter", onFilt);
    const onShow = (e: Event) => { const d = (e as CustomEvent<{ kind: string; id: string }>).detail; if (d) { stopPlay(); openKind(d.kind, d.id); } };
    window.addEventListener("now:show", onShow);
    // the welcome card belongs to the timeline; other views start clean
    const onView = (e: Event) => { if ((e as CustomEvent<string>).detail !== "timeline" && !card.hidden && card.querySelector("h2")?.textContent === "A river of light") closeCard(); };
    window.addEventListener("now:view", onView);
    if (location.hash && location.hash !== "#timeline" && ["#map", "#ideas", "#practices", "#impact", "#vote", ...(SHOW_GAME ? ["#journey"] : [])].includes(location.hash)) setTimeout(() => onView(new CustomEvent("now:view", { detail: location.hash.slice(1) })), 0);
    loadCounts();
    const unsubVotes = subscribe(() => refreshVoteHTML(card));
    let wasActive = true;

    let lastDraw = 0;
    function frame(now: number) {
      if (!alive) return;
      const bx = X(0), beamOn = bx > -400 && bx < W + 400;
      const on = active(); if (on && !wasActive) { dirty = true; resize(); } wasActive = on;
      // phones: once a drag or zoom has settled, the rows are shared again by what is now in view
      if (narrow && on && !anim && (A !== packedA || S !== packedS)) { if (!movedAt) movedAt = now; else if (now - movedAt > 260) { movedAt = 0; pack(); dirty = true; } } else movedAt = 0;
      if (W && on && (dirty || (beamOn && !reduce && now - lastDraw > 32))) {
        const dt = Math.min(0.1, (now - (lastDraw || now)) / 1000); lastDraw = now; draw(now, dt);
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      // on a phone the timeline opens calm: lives, rivers, temples and texts; schools, practices and first ideas wait behind their buttons
      if (matchMedia("(max-width: 599px)").matches) for (const k of ["trad", "prac", "ideas"] as const) { lay[k] = false; R.querySelector(`[data-layer="${k}"]`)?.setAttribute("aria-pressed", "false"); }
      resize();
      const v = location.hash.slice(1), view = VIEWS[v] ? v : W < 600 ? "ancient-wisdom" : "all-of-history";
      const want = new URLSearchParams(location.search).get("life"), wp = want ? P.find((x) => x.id === want) : undefined;
      if (view === "life-of-christ") select(JESUS);
      else if (wide()) intro();
      const r = VIEWS[view].r, pad0 = viewW() * 0.04, padR0 = narrow ? viewW() * 0.26 : pad0; S = (u(r[1]) - u(r[0])) / Math.max(100, viewW() - pad0 - padR0); A = u(r[0]) - pad0 * S;
      R.querySelector(`[data-era="${view}"]`)?.setAttribute("aria-pressed", "true");
      clampS(); clampA(); pack(true);
      if (wp) { select(wp); flyToLife(wp); }
      raf = requestAnimationFrame(frame);
    }
    const ro = new ResizeObserver(() => { if (W) resize(); }); ro.observe(stage);
    start();
    document.fonts?.ready.then(() => { if (!alive) return; wcache = new Map(); pack(); });
    // on a phone the card is a sheet over the screen: once the timeline is scrolled away, it closes
    const io = new IntersectionObserver(([en]) => { if (!en.isIntersecting && !card.hidden && !wide()) closeCard(); }, { threshold: 0.12 });
    io.observe(R);

    return () => {
      alive = false; io.disconnect(); cancelAnimationFrame(raf); cancelFly(); clearInterval(playT); clearTimeout(zt); clearTimeout(hintT);
      ro.disconnect(); unsubVotes(); window.removeEventListener("now:show", onShow); window.removeEventListener("now:view", onView); window.removeEventListener("timeline:open", onOpen); window.removeEventListener("timeline:filter", onFilt); document.removeEventListener("pointerdown", onDocDown);
      card.removeEventListener("click", onCard); R.removeEventListener("click", onControls); R.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className={s.app} ref={root} id="timeline" data-view={view}>
      <div className={s.views} role="tablist" aria-label="Ways to explore">
        {VIEW_TABS.map((t) => (
          <button key={t.k} role="tab" aria-selected={view === t.k} onClick={() => setView(t.k)}>{t.n}</button>
        ))}
      </div>
      <div className={s.bar}>
        <div className={s.find}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input data-k="q" type="search" placeholder="Find a life, a place or a practice" autoComplete="off" aria-label="Find a life, a place or a practice" />
          <div data-k="results" className={s.results} hidden />
        </div>
        <div className={s.filters} role="group" aria-label="Filter the timeline">
          <button data-tabbtn="lane" aria-haspopup="true" aria-expanded="false">Tradition<em /></button>
          <button data-tabbtn="idea" aria-haspopup="true" aria-expanded="false">First idea<em /></button>
          <button data-tabbtn="country" aria-haspopup="true" aria-expanded="false">Country<em /></button>
          <button data-tabbtn="f" aria-pressed="false" data-f="f:1">Women sages</button>
          <span className={s.layers} role="group" aria-label="Show on the timeline">
            <button data-layer="lives" aria-pressed="true" title="Lives: saints, sages and teachers"><i className={s.lgLife} />Lives</button>
            <button data-layer="sites" aria-pressed="true" title="Temples and sacred sites"><i className={s.lgSite} />Temples</button>
            <button data-layer="lanes" aria-pressed="true" title="Traditions, each a river from its beginning to now"><i className={s.lgLane} />Traditions</button>
            <button data-layer="trad" aria-pressed="true" title="Schools and movements, as strands along their tradition"><i className={s.lgSchool} />Schools</button>
            <button data-layer="prac" aria-pressed="true" title="Practices, where each first appears"><i className={s.lgPrac} />Practices</button>
            <button data-layer="ideas" aria-pressed="true" title="First ideas, where each first appears"><i className={s.lgIdea} />First ideas</button>
            <button data-layer="texts" aria-pressed="true" title="Sacred texts, where each took shape"><i className={s.lgText} />Texts</button>
          </span>
          <span className={s.siteSet} role="group" aria-label="Which temples stand on the time line">
            <button data-sites="top" aria-pressed="true">Top 30</button>
            <button data-sites="all" aria-pressed="false">All {RANKED.length}</button>
            <button data-sites="egypt" aria-pressed="false">Egypt</button>
            <button data-sites="ancient" aria-pressed="false">Before 500 BC</button>
            <button data-sites="living" aria-pressed="false">Living</button>
          </span>
        </div>
      </div>
      <div data-k="active" className={s.active} hidden aria-live="polite" />

      <div data-k="scrim" className={s.scrim} hidden />
      <div data-k="panel" className={s.panel} hidden data-tab="lane" role="dialog" aria-label="Filters">
        <div className={s.panelHead}>
          <div role="tablist" aria-label="Filter by">
            <button role="tab" data-ptab="lane" aria-selected="true">Tradition</button>
            <button role="tab" data-ptab="idea" aria-selected="false">First idea</button>
            <button role="tab" data-ptab="country" aria-selected="false">Country</button>
          </div>
          <button data-k="closepanel" className={s.done}>Done</button>
        </div>
        <div className={s.pane} data-pane="lane">
          <button data-f="lane:" aria-pressed="true">Every tradition</button>
          {LANES.map((l) => (
            <button key={l.k} data-f={`lane:${l.k}`} aria-pressed="false"><i style={{ background: l.c }} />{l.n}<small>{SAGES.filter((x) => x.l === l.k).length}</small></button>
          ))}
        </div>
        <div className={`${s.pane} ${s.ideaPane}`} data-pane="idea">
          <p className={s.paneLead}>What they saw about creation and about life, beyond the names they gave it.</p>
          {IDEAS.map((d) => (
            <button key={d.k} data-f={`idea:${d.k}`} aria-pressed="false"><b>{d.n}</b><span>{d.line}</span><small>{SAGES.filter((x) => x.ideas.includes(d.k)).length}</small></button>
          ))}
        </div>
        <div className={s.pane} data-pane="country">
          <p className={s.paneLead}>Where they lived and taught, in today&apos;s countries.</p>
          {COUNTRIES.map((c) => (
            <button key={c.n} data-f={`country:${c.n}`} aria-pressed="false">{c.n}<small>{c.count}</small></button>
          ))}
        </div>
      </div>

      <div className={s.stage} data-k="stage">
        <canvas data-k="sky" className={s.sky} tabIndex={0} aria-label="Timeline of lives as threads of light. Drag to travel through time, pinch or click and scroll to zoom, arrow keys step from life to life." />
        <div data-k="tip" className={s.tip} hidden />
        <div data-k="hint" className={s.hint} hidden>Click the timeline first, or hold Ctrl, to zoom with the wheel</div>
        <div data-k="hits" className={s.hitsChip} hidden><span /> <button data-k="clearhits" aria-label="Show everyone again">×</button></div>
        {view !== "timeline" ? <Views view={view} /> : null}
        <aside data-k="card" className={s.card} hidden aria-live="polite" />
      </div>

      <div className={s.controls}>
        <div className={s.row}>
          <div className={s.eras}>
            {Object.entries(VIEWS).map(([k, v]) => (
              <button key={k} data-era={k} aria-pressed="false">{v.n}</button>
            ))}
          </div>
          <div className={s.nav}>
            <button className={s.ic} data-k="prev" aria-label="Earlier life">‹</button>
            <button data-k="play" className={s.play} aria-pressed="false">Walk through time</button>
            <button className={s.ic} data-k="next" aria-label="Later life">›</button>
            <button className={s.ic} data-k="zout" aria-label="Zoom out">−</button>
            <button className={s.ic} data-k="zin" aria-label="Zoom in">+</button>
          </div>
        </div>
        <canvas data-k="scrub" className={s.scrub} aria-label="All of history at a glance: drag the bright window to move through time" />
      </div>
    </div>
  );
}

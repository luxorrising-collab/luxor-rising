"use client";

// Reality as they agreed on it, laid as a mosaic of faience tesserae.
// The scene is painted once at full resolution, then cut into thousands of
// irregular tiles. Every tile belongs to one first idea and shines as brightly
// as the agreement behind it. The less agreement you require, the more of the
// picture is lit; at zero nothing is held back and the whole picture bursts
// into light.
//   one: the sun · mind: the sky, the field of light over everything ·
//   within: the seated one with light at the heart · spirits: the tree of lights ·
//   order: the rings of the heavens · word: waves of sound around the sun ·
//   justice: two who share one lamp · silence: the still lake ·
//   eternal: the door of light at the foot of the mountain · peace: the dove and the lotus ·
//   love: threads that join everything · empty: drifting clouds and petals ·
//   cycle: the phases of the moon · unity: many paths up one mountain ·
//   feminine: the full moon and the mother river

import { useEffect, useMemo, useRef, useState } from "react";
import s from "./consensus.module.css";

export type Strength = { v: number; rel: number; on: boolean };
const SW = 1600, SH = 1000, HZ = 700;
const SUN = { x: 800, y: 230 };
const KEYS = ["mind", "one", "order", "word", "feminine", "cycle", "peace", "empty", "eternal", "unity", "silence", "spirits", "within", "justice", "love", "presence", "surrender", "self", "freedom"] as const;
/** a colour for each idea, for the legend */
export const IDEA_COLOUR: Record<string, string> = {
  mind: "#6b5fd0", one: "#ffd86b", order: "#3fd0c0", word: "#fff1c9", feminine: "#f6efe0", cycle: "#d8d2ff", peace: "#f4a7b9",
  empty: "#e7b8d8", eternal: "#fff3d0", unity: "#f2c14e", silence: "#2f8fd0", spirits: "#46b37a", within: "#ffe7a8", justice: "#f08a3c", love: "#e0485a",
  presence: "#ffb347", surrender: "#8ec5e8", self: "#fff0b8", freedom: "#cfe9ff",
};
/** each idea's code in the hidden id map is a step of red; 12 leaves room for 21 ideas */
const ID_STEP = 12;
const code = (k: string) => KEYS.indexOf(k as (typeof KEYS)[number]) + 1;

function hash(i: number, j: number, k = 0) {
  let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

type Paint = (c: CanvasRenderingContext2D, id: boolean) => void;

/** the painting, layer by layer; each layer also paints its code into the id map */
function paintScene(cc: CanvasRenderingContext2D, ic: CanvasRenderingContext2D) {
  const L = (k: string | null, fn: Paint) => {
    cc.save(); fn(cc, false); cc.restore();
    ic.save(); const cd = k ? code(k) : 0; ic.fillStyle = ic.strokeStyle = `rgb(${cd * ID_STEP},0,0)`; fn(ic, true); ic.restore();
  };
  const fill = (c: CanvasRenderingContext2D, id: boolean, style: () => string | CanvasGradient) => { if (!id) c.fillStyle = style(); c.fill(); };
  const stroke = (c: CanvasRenderingContext2D, id: boolean, style: () => string | CanvasGradient, w: number) => { if (!id) c.strokeStyle = style(); c.lineWidth = id ? Math.max(18, w * 3) : w; c.lineCap = "round"; c.stroke(); };
  const lin = (c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const rad = (c: CanvasRenderingContext2D, x: number, y: number, r: number, stops: [number, string][]) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };

  // the sky: consciousness first, the field of light over everything
  L("mind", (c, id) => {
    c.beginPath(); c.rect(0, 0, SW, HZ + 4);
    fill(c, id, () => lin(c, 0, 0, 0, HZ, [[0, "#0b1033"], [0.3, "#1f2a7a"], [0.55, "#5a3a9e"], [0.78, "#c4567a"], [0.92, "#f08a3c"], [1, "#f6c15a"]]));
    if (!id) {
      c.globalCompositeOperation = "lighter";
      c.fillStyle = rad(c, SUN.x, SUN.y, 760, [[0, "rgba(255,230,170,.55)"], [0.5, "rgba(255,170,120,.12)"], [1, "rgba(0,0,0,0)"]]); c.fillRect(0, 0, SW, HZ);
      for (let i = 0; i < 260; i++) { const x = hash(i, 1) * SW, y = hash(i, 2) * HZ * 0.62; c.fillStyle = `rgba(255,248,225,${0.25 + hash(i, 3) * 0.6})`; c.beginPath(); c.arc(x, y, 1 + hash(i, 4) * 2.4, 0, 7); c.fill(); }
    }
  });
  // the word: waves of sound and light around the source
  L("word", (c, id) => { [150, 195, 245].forEach((r) => { c.beginPath(); c.arc(SUN.x, SUN.y, r, 0, 7); stroke(c, id, () => "rgba(255,241,201,.8)", 5); }); });
  // cosmic order: the rings of the heavens
  L("order", (c, id) => {
    [[330, 105, -0.12], [450, 150, 0.06], [590, 200, -0.04]].forEach(([rx, ry, rot], j) => { c.beginPath(); c.ellipse(SUN.x, SUN.y, rx, ry, rot, 0, 7); stroke(c, id, () => (j === 1 ? "#f2c14e" : "#3fd0c0"), 6); });
    [0.4, 2.1, 3.6, 5.2].forEach((a, j) => { const rx = [330, 450, 590][j % 3], ry = [105, 150, 200][j % 3]; c.beginPath(); c.arc(SUN.x + Math.cos(a) * rx, SUN.y + Math.sin(a) * ry, 13, 0, 7); fill(c, id, () => (j % 2 ? "#3fd0c0" : "#ffd86b")); });
  });
  // the sacred feminine: the full moon
  L("feminine", (c, id) => {
    c.beginPath(); c.arc(230, 175, 78, 0, 7); fill(c, id, () => rad(c, 210, 160, 90, [[0, "#ffffff"], [0.7, "#f6efe0"], [1, "#d9cfe8"]]));
    if (!id) { c.globalCompositeOperation = "lighter"; c.fillStyle = rad(c, 230, 175, 190, [[0, "rgba(246,239,224,.4)"], [1, "rgba(0,0,0,0)"]]); c.fillRect(30, 0, 400, 380); }
  });
  // rebirth and cycles: the phases of the moon
  L("cycle", (c, id) => {
    [-34, -18, 0, 18, 34].forEach((d, j) => {
      const x = 1180 + j * 70, y = 130 + Math.abs(j - 2) * 18;
      c.beginPath(); c.arc(x, y, 28, 0, 7); fill(c, id, () => "#f3eeff");
      if (!id && d) { c.beginPath(); c.arc(x + d, y, 28, 0, 7); c.fillStyle = "#24306f"; c.fill(); }
    });
    c.beginPath(); c.moveTo(1150, 150); c.bezierCurveTo(1260, 70, 1380, 70, 1490, 150); stroke(c, id, () => "rgba(216,210,255,.6)", 3);
  });
  // non-violence: the dove
  L("peace", (c, id) => {
    c.translate(1250, 330); c.scale(2.6, 2.6); c.beginPath();
    c.moveTo(0, 0); c.quadraticCurveTo(18, -16, 36, -4); c.quadraticCurveTo(46, -22, 66, -18); c.quadraticCurveTo(52, -10, 48, 2); c.quadraticCurveTo(58, 6, 64, 14); c.quadraticCurveTo(42, 14, 30, 8); c.quadraticCurveTo(14, 16, 0, 0);
    fill(c, id, () => "#fffaf2");
  });
  // impermanence: clouds that drift
  L("empty", (c, id) => {
    [[470, 430, 120, 24], [560, 410, 80, 22], [1120, 480, 110, 20], [1200, 468, 60, 16], [300, 520, 70, 14]].forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); fill(c, id, () => lin(c, 0, y - ry, 0, y + ry, [[0, "#ffd6ea"], [1, "#b98ad0"]])); });
  });
  // one source: the sun all light comes from
  L("one", (c, id) => {
    if (!id) { c.globalCompositeOperation = "lighter"; c.fillStyle = rad(c, SUN.x, SUN.y, 260, [[0, "rgba(255,250,235,1)"], [0.3, "rgba(255,216,107,.8)"], [0.6, "rgba(240,138,60,.3)"], [1, "rgba(0,0,0,0)"]]); c.fillRect(SUN.x - 260, SUN.y - 260, 520, 520); c.globalCompositeOperation = "source-over"; }
    c.beginPath(); c.arc(SUN.x, SUN.y, 96, 0, 7); fill(c, id, () => rad(c, SUN.x, SUN.y, 96, [[0, "#ffffff"], [0.5, "#fff3c4"], [1, "#ffd86b"]]));
    if (!id) for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, r1 = 110, r2 = i % 2 ? 150 : 190; c.beginPath(); c.moveTo(SUN.x + Math.cos(a) * r1, SUN.y + Math.sin(a) * r1); c.lineTo(SUN.x + Math.cos(a) * r2, SUN.y + Math.sin(a) * r2); c.strokeStyle = "rgba(255,236,170,.85)"; c.lineWidth = 5; c.stroke(); }
  });
  // freedom: birds let out into the open sky
  L("freedom", (c, id) => {
    [[330, 330, 1], [392, 298, 0.85], [446, 344, 0.95], [300, 384, 0.7], [470, 296, 0.6]].forEach(([x, y, sc]) => {
      c.beginPath(); c.moveTo(x - 30 * sc, y - 4 * sc); c.quadraticCurveTo(x - 14 * sc, y - 20 * sc, x, y); c.quadraticCurveTo(x + 14 * sc, y - 20 * sc, x + 30 * sc, y - 4 * sc);
      stroke(c, id, () => "rgba(240,248,255,.95)", 5);
    });
  });
  // the mountain, always there
  L(null, (c, id) => {
    c.beginPath(); c.moveTo(120, HZ); c.lineTo(520, 450); c.lineTo(640, 500); c.lineTo(800, 330); c.lineTo(930, 470); c.lineTo(1080, 410); c.lineTo(1460, HZ); c.closePath();
    fill(c, id, () => lin(c, 0, 330, 0, HZ, [[0, "#f6d8a8"], [0.12, "#8b5fc4"], [0.5, "#4b2c8a"], [1, "#1f2f7a"]]));
    if (!id) { c.beginPath(); c.moveTo(800, 330); c.lineTo(930, 470); c.lineTo(1080, 410); c.lineTo(1460, HZ); c.lineTo(980, HZ); c.closePath(); c.fillStyle = "rgba(15,20,60,.35)"; c.fill(); }
  });
  // life beyond death: a door of light at the foot of the mountain
  L("eternal", (c, id) => {
    c.beginPath(); c.moveTo(430, HZ); c.lineTo(430, 600); c.quadraticCurveTo(470, 540, 510, 600); c.lineTo(510, HZ); c.closePath();
    fill(c, id, () => lin(c, 0, 560, 0, HZ, [[0, "#ffffff"], [0.5, "#fff3d0"], [1, "#f6c15a"]]));
  });
  // many paths, one truth: paths from everywhere to one summit
  L("unity", (c, id) => {
    [[200, 1000], [520, 1000], [800, 1000], [1080, 1000], [1400, 1000]].forEach(([x, y], j) => {
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + (800 - x) * 0.25, 760 - j * 6, 800 + (x - 800) * 0.25, 520, 800, 336);
      if (!id) c.setLineDash([16, 12]); stroke(c, id, () => "#ffd86b", 6); c.setLineDash([]);
    });
    c.beginPath(); c.arc(800, 334, 14, 0, 7); fill(c, id, () => "#fff7da");
  });
  // the ground
  L(null, (c, id) => { c.beginPath(); c.rect(0, HZ, SW, SH - HZ); fill(c, id, () => lin(c, 0, HZ, 0, SH, [[0, "#e3a24a"], [0.35, "#b8642c"], [1, "#4a2414"]])); });
  // the sacred feminine again: the mother river
  L("feminine", (c, id) => {
    c.beginPath(); c.moveTo(0, 900); c.bezierCurveTo(200, 860, 330, 950, 520, 930); c.bezierCurveTo(700, 912, 760, 980, 820, SH); c.lineTo(0, SH); c.closePath();
    fill(c, id, () => lin(c, 0, 860, 0, SH, [[0, "#5fe0d0"], [1, "#127a8a"]]));
  });
  // trust and surrender: a boat given to the river's current
  L("surrender", (c, id) => {
    c.beginPath(); c.moveTo(232, 930); c.lineTo(352, 930); c.quadraticCurveTo(340, 954, 300, 956); c.lineTo(262, 956); c.quadraticCurveTo(240, 952, 232, 930); c.closePath(); fill(c, id, () => "#3a2a4a");
    c.beginPath(); c.moveTo(294, 926); c.lineTo(294, 846); c.quadraticCurveTo(336, 880, 344, 924); c.closePath(); fill(c, id, () => lin(c, 0, 846, 0, 926, [[0, "#ffffff"], [1, "#8ec5e8"]]));
  });
  // stillness and silence: the still lake mirroring the light
  L("silence", (c, id) => {
    c.beginPath(); c.ellipse(560, 805, 370, 62, 0, 0, 7); fill(c, id, () => lin(c, 0, 745, 0, 870, [[0, "#7fc8ff"], [0.5, "#2f8fd0"], [1, "#163f8a"]]));
    if (!id) { c.beginPath(); c.ellipse(700, 790, 120, 10, 0, 0, 7); c.fillStyle = "rgba(255,236,170,.7)"; c.fill(); }
  });
  // know yourself: the light seen again in the still water
  L("self", (c, id) => {
    [[680, 772, 30, 5], [680, 790, 46, 6], [680, 810, 36, 5], [680, 828, 22, 4]].forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); fill(c, id, () => "rgba(255,240,184,.92)"); });
  });
  // non-violence blooms: the lotus on the lake
  L("peace", (c, id) => {
    c.translate(420, 808); [-2, -1, 0, 1, 2].forEach((i) => { c.save(); c.rotate(i * 0.38); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-16, -26, -10, -52, 0, -66); c.bezierCurveTo(10, -52, 16, -26, 0, 0); fill(c, id, () => lin(c, 0, -66, 0, 0, [[0, "#fff0f4"], [1, "#f06a9a"]])); c.restore(); });
  });
  // a living, ensouled world: the tree of lights
  L("spirits", (c, id) => {
    c.beginPath(); c.moveTo(1336, 900); c.bezierCurveTo(1330, 800, 1360, 720, 1346, 640); c.lineTo(1372, 640); c.bezierCurveTo(1384, 720, 1360, 800, 1372, 900); c.closePath(); fill(c, id, () => "#5a3118");
    [[1360, 560, 150], [1260, 610, 96], [1460, 606, 100], [1360, 470, 96]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); fill(c, id, () => rad(c, x - r * 0.3, y - r * 0.3, r * 1.2, [[0, "#7fe0a0"], [0.6, "#2e8b57"], [1, "#145c3a"]])); });
    if (!id) for (let i = 0; i < 46; i++) { const x = 1200 + hash(i, 7) * 320, y = 400 + hash(i, 8) * 280; if (Math.hypot(x - 1360, y - 560) > 190) continue; c.beginPath(); c.arc(x, y, 4 + hash(i, 9) * 6, 0, 7); c.fillStyle = hash(i, 10) > 0.5 ? "#fff6c8" : "#ffd86b"; c.fill(); }
  });
  // the divine within: one seated in stillness, light at the heart
  L("within", (c, id) => {
    c.beginPath(); c.moveTo(760, 930); c.bezierCurveTo(770, 860, 810, 820, 850, 820); c.bezierCurveTo(890, 820, 930, 860, 940, 930); c.closePath(); fill(c, id, () => "#1c1650");
    c.beginPath(); c.arc(850, 786, 30, 0, 7); fill(c, id, () => "#1c1650");
    c.beginPath(); c.arc(850, 866, 30, 0, 7); fill(c, id, () => rad(c, 850, 866, 30, [[0, "#ffffff"], [0.5, "#ffe7a8"], [1, "#f2c14e"]]));
  });
  // justice and compassion: two who share one lamp
  L("justice", (c, id) => {
    const body = (x: number, y: number, sc: number) => { c.beginPath(); c.moveTo(x - 36 * sc, y + 80 * sc); c.bezierCurveTo(x - 32 * sc, y + 20 * sc, x - 16 * sc, y, x, y); c.bezierCurveTo(x + 16 * sc, y, x + 32 * sc, y + 20 * sc, x + 36 * sc, y + 80 * sc); c.closePath(); fill(c, id, () => "#3a1a10"); c.beginPath(); c.arc(x, y - 22 * sc, 18 * sc, 0, 7); fill(c, id, () => "#3a1a10"); };
    body(1080, 850, 1.1); body(1170, 862, 1);
    c.beginPath(); c.arc(1124, 846, 22, 0, 7); fill(c, id, () => rad(c, 1124, 846, 22, [[0, "#ffffff"], [0.5, "#ffd27a"], [1, "#f08a3c"]]));
  });
  // love as the way: threads that join everything
  L("love", (c, id) => {
    const t = (pts: number[]) => { c.beginPath(); c.moveTo(pts[0], pts[1]); c.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); stroke(c, id, () => "rgba(240,90,110,.95)", 4); };
    t([850, 866, 850, 700, 800, 480, SUN.x, SUN.y + 100]);
    t([850, 866, 950, 800, 1040, 830, 1124, 846]);
    t([850, 866, 1000, 720, 1200, 640, 1300, 600]);
    t([850, 866, 700, 860, 560, 840, 420, 760]);
    t([1124, 846, 1220, 760, 1300, 700, 1346, 650]);
  });
  // presence: one small lamp, lit here and now
  L("presence", (c, id) => {
    c.beginPath(); c.moveTo(958, 952); c.quadraticCurveTo(990, 980, 1022, 952); c.closePath(); fill(c, id, () => "#7a3e1c");
    c.beginPath(); c.moveTo(990, 950); c.bezierCurveTo(974, 934, 984, 914, 990, 900); c.bezierCurveTo(996, 914, 1006, 934, 990, 950); fill(c, id, () => lin(c, 0, 900, 0, 950, [[0, "#ffffff"], [0.5, "#ffd27a"], [1, "#ffb347"]]));
  });
}

type Tile = { p: number[]; id: number; r: number; g: number; b: number; v: number; cx: number; cy: number };

/** cut the painting into irregular tesserae, sharing jittered corners so they tessellate */
function cutTiles(col: Uint8ClampedArray, ids: Uint8ClampedArray, size: number): Tile[] {
  const nx = Math.ceil(SW / size), ny = Math.ceil(SH / size);
  const V = (i: number, j: number) => {
    const edgeX = i === 0 || i === nx, edgeY = j === 0 || j === ny;
    return [i * size + (edgeX ? 0 : (hash(i, j, 1) - 0.5) * size * 0.72), j * size + (edgeY ? 0 : (hash(i, j, 2) - 0.5) * size * 0.72)];
  };
  const tiles: Tile[] = [];
  const push = (pts: number[][], i: number, j: number, k: number) => {
    const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
    const sx = Math.min(SW - 1, Math.max(0, Math.round(cx))), sy = Math.min(SH - 1, Math.max(0, Math.round(cy))), o = (sy * SW + sx) * 4;
    const g = 0.9; // grout
    const p = pts.flatMap(([x, y]) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; return [x - (dx / d) * g, y - (dy / d) * g]; });
    tiles.push({ p, id: Math.round(ids[o] / ID_STEP), r: col[o], g: col[o + 1], b: col[o + 2], v: (hash(i, j, 3 + k) - 0.5) * 0.2, cx, cy });
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), d = V(i, j + 1);
    if (hash(i, j, 5) < 0.28) { if (hash(i, j, 6) < 0.5) { push([a, b, c], i, j, 0); push([a, c, d], i, j, 1); } else { push([a, b, d], i, j, 0); push([b, c, d], i, j, 1); } }
    else push([a, b, c, d], i, j, 0);
  }
  return tiles;
}

const clamp = (x: number) => (x < 0 ? 0 : x > 255 ? 255 : x);

export default function MosaicScene({ st, names, pick, picked, bar }: { st: Record<string, Strength>; names: Record<string, string>; pick: (k: string) => void; picked: string | null; bar: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<{ k: string; x: number; y: number } | null>(null);
  const live = useRef({ st, picked, hover: null as string | null, glow: 0, dirty: true });
  const glow = Math.max(0, 1 - bar / 0.6);
  useEffect(() => { live.current.st = st; live.current.picked = picked; live.current.glow = glow; live.current.dirty = true; }, [st, picked, glow]);
  useEffect(() => { live.current.hover = hover?.k ?? null; live.current.dirty = true; }, [hover?.k]);
  const legend = useMemo(() => KEYS.filter((k) => st[k]).map((k) => ({ k, ...st[k] })).sort((a, b) => b.v - a.v), [st]);

  useEffect(() => {
    const cv = cvRef.current, wrap = wrapRef.current; if (!cv || !wrap) return;
    // paint once at scene resolution
    const mk = () => { const c = document.createElement("canvas"); c.width = SW; c.height = SH; return c; };
    const colC = mk(), idC = mk();
    const cc = colC.getContext("2d")!, ic = idC.getContext("2d", { willReadFrequently: true })!;
    ic.imageSmoothingEnabled = false;
    paintScene(cc, ic);
    const col = cc.getImageData(0, 0, SW, SH).data, ids = ic.getImageData(0, 0, SW, SH).data;
    const idAt = (x: number, y: number) => { const sx = Math.min(SW - 1, Math.max(0, Math.round(x))), sy = Math.min(SH - 1, Math.max(0, Math.round(y))); return KEYS[Math.round(ids[(sy * SW + sx) * 4] / ID_STEP) - 1] ?? null; };
    (cv as HTMLCanvasElement & { idAt?: typeof idAt }).idAt = idAt;
    let tiles: Tile[] = [];
    const mosaic = document.createElement("canvas");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scale = 1, raf = 0, visible = true, t0 = performance.now(), lastGlow = live.current.glow;
    type P = { x: number; y: number; vx: number; vy: number; life: number; c: string; r: number };
    let parts: P[] = [];
    const COLS = ["#ffd86b", "#3fd0c0", "#f4a7b9", "#fff3d0", "#e0485a", "#6b5fd0", "#46b37a", "#f08a3c"];
    const burst = (n: number) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 9; parts.push({ x: SUN.x, y: SUN.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: COLS[i % COLS.length], r: 2 + Math.random() * 5 }); } };

    const size = () => {
      const w = wrap.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round((w * SH / SW) * dpr);
      scale = cv.width / SW; mosaic.width = cv.width; mosaic.height = cv.height;
      tiles = cutTiles(col, ids, w < 560 ? 15 : 11);
      live.current.dirty = true;
    };
    const build = () => {
      const m = mosaic.getContext("2d")!, L = live.current, g = L.glow;
      m.setTransform(1, 0, 0, 1, 0, 0); m.fillStyle = "#120c22"; m.fillRect(0, 0, mosaic.width, mosaic.height);
      m.setTransform(scale, 0, 0, scale, 0, 0);
      const focus = L.hover ?? L.picked;
      for (const t of tiles) {
        const k = KEYS[t.id - 1]; const x = k ? L.st[k] : undefined;
        let f = 0.62, sat = 1;
        if (x) { f = x.on ? 0.62 + 0.6 * x.rel : 0.42 + 0.2 * x.rel; sat = x.on ? 1.05 : 0.5; }
        if (focus) f *= k === focus ? 1.35 : 0.72;
        f *= 1 + t.v + 0.45 * g;
        const lum = 0.3 * t.r + 0.59 * t.g + 0.11 * t.b;
        let r = lum + (t.r - lum) * sat * (1 + 0.35 * g), gg = lum + (t.g - lum) * sat * (1 + 0.35 * g), b = lum + (t.b - lum) * sat * (1 + 0.35 * g);
        r = r * f + 40 * g * g; gg = gg * f + 34 * g * g; b = b * f + 24 * g * g;
        m.fillStyle = `rgb(${clamp(r) | 0},${clamp(gg) | 0},${clamp(b) | 0})`;
        m.beginPath(); m.moveTo(t.p[0], t.p[1]); for (let i = 2; i < t.p.length; i += 2) m.lineTo(t.p[i], t.p[i + 1]); m.closePath(); m.fill();
      }
      L.dirty = false;
    };
    const frame = (now: number) => {
      const L = live.current, ctx = cv.getContext("2d")!, tt = Math.max(0, now - t0) / 1000, g = L.glow;
      if (L.dirty) build();
      if (g > 0.97 && lastGlow <= 0.97) burst(520);
      lastGlow = g;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(mosaic, 0, 0);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      const one = L.st.one, sunI = (one?.on ? 0.35 + 0.5 * one.rel : 0.1) + 0.6 * g;
      // rays from the source
      ctx.save(); ctx.translate(SUN.x, SUN.y); ctx.rotate(tt * 0.04);
      for (let i = 0; i < 28; i++) { ctx.rotate((Math.PI * 2) / 28); ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(1400, -26 - 30 * g); ctx.lineTo(1400, 26 + 30 * g); ctx.closePath(); ctx.fillStyle = `rgba(255,230,160,${(0.012 + 0.035 * g) * sunI * (i % 2 ? 0.6 : 1)})`; ctx.fill(); }
      ctx.restore();
      const glowAt = (x: number, y: number, r: number, a: number, rgb: string) => { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
      glowAt(SUN.x, SUN.y, 260 + 220 * g + Math.sin(tt * 1.3) * 12, 0.3 * sunI, "255,236,180");
      const lit = (k: string) => { const x = L.st[k]; return (x?.on ? 0.25 + 0.6 * x.rel : 0.05) + 0.5 * g; };
      glowAt(850, 866, 110 + 30 * Math.sin(tt * 1.6), 0.45 * lit("within"), "255,231,168");
      glowAt(470, 630, 150, 0.35 * lit("eternal"), "255,243,208");
      glowAt(1124, 846, 90, 0.4 * lit("justice"), "255,190,110");
      glowAt(230, 175, 170, 0.25 * lit("feminine"), "246,239,224");
      glowAt(990, 930, 70 + 8 * Math.sin(tt * 5.3) + 5 * Math.sin(tt * 8.1), 0.5 * lit("presence"), "255,200,120");
      glowAt(680, 800, 70, (0.22 + 0.1 * Math.sin(tt * 1.1)) * lit("self"), "255,240,184");
      // waves of the word
      const w = lit("word");
      for (let i = 0; i < 3; i++) { const ph = (((tt * 0.25 + i / 3) % 1) + 1) % 1; ctx.beginPath(); ctx.arc(SUN.x, SUN.y, 110 + ph * 620, 0, 7); ctx.strokeStyle = `rgba(255,241,201,${(1 - ph) * 0.35 * w})`; ctx.lineWidth = 3; ctx.stroke(); }
      // the tree's lights and stars twinkle
      const sp = lit("spirits");
      for (let i = 0; i < 40; i++) { const x = 1200 + hash(i, 7) * 320, y = 400 + hash(i, 8) * 280; if (Math.hypot(x - 1360, y - 560) > 190) continue; const a = (0.5 + 0.5 * Math.sin(tt * 2 + i)) * sp; glowAt(x, y, 16, 0.6 * a, "255,246,200"); }
      for (let i = 0; i < 60; i++) { const x = hash(i, 1) * SW, y = hash(i, 2) * HZ * 0.62, a = (0.5 + 0.5 * Math.sin(tt * 1.5 + i * 1.7)) * lit("mind"); glowAt(x, y, 10, 0.5 * a, "255,248,225"); }
      // the burst, when nothing is held back
      if (g > 0.97 && parts.length < 900 && !reduce) burst(5);
      parts = parts.filter((p) => (p.life -= 0.006) > 0);
      for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vx *= 0.992; p.vy *= 0.992; ctx.globalAlpha = p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (!reduce && visible) raf = requestAnimationFrame(frame);
    };
    size();
    const ro = new ResizeObserver(() => { size(); if (reduce) frame(performance.now()); });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was && !reduce) { t0 = performance.now() - 1000; raf = requestAnimationFrame(frame); } });
    io.observe(cv);
    raf = requestAnimationFrame(frame);
    const redraw = setInterval(() => { if (reduce && live.current.dirty) frame(performance.now()); }, 200);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearInterval(redraw); };
  }, []);

  const at = (e: React.PointerEvent<HTMLCanvasElement> | React.MouseEvent<HTMLCanvasElement>) => {
    const cv = e.currentTarget as HTMLCanvasElement & { idAt?: (x: number, y: number) => string | null }, r = cv.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * SW, y = ((e.clientY - r.top) / r.height) * SH;
    return { k: cv.idAt?.(x, y) ?? null, px: e.clientX - r.left, py: e.clientY - r.top };
  };

  return (
    <div className={s.mosaic}>
      <div ref={wrapRef} className={s.mosaicFrame}>
        <canvas ref={cvRef} className={s.mosaicCv} role="img"
          aria-label={`A mosaic of reality by consensus. Brightest: ${legend.slice(0, 4).map((x) => `${names[x.k]} ${Math.round(x.v * 100)}%`).join(", ")}`}
          onPointerMove={(e) => { const h = at(e); setHover(h.k ? { k: h.k, x: h.px, y: h.py } : null); }}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => { const h = at(e); if (h.k) pick(h.k); }} />
        {hover && hover.x >= 0 ? <span className={s.tip} style={{ left: hover.x, top: hover.y }}>{names[hover.k]} · {Math.round((st[hover.k]?.v ?? 0) * 100)}%</span> : null}
        {glow > 0.97 ? <span className={s.burstNote}>Nothing held back: every part of the picture is lit</span> : null}
      </div>
      <ul className={s.mosaicKey} aria-label="The parts of the picture">
        {legend.map((x) => (
          <li key={x.k}>
            <button type="button" className={`${x.on ? s.keyOn : ""} ${picked === x.k ? s.keyPicked : ""}`} onClick={() => pick(x.k)}
              onMouseEnter={() => setHover({ k: x.k, x: -999, y: -999 })} onMouseLeave={() => setHover(null)} onFocus={() => setHover({ k: x.k, x: -999, y: -999 })} onBlur={() => setHover(null)}>
              <i style={{ background: IDEA_COLOUR[x.k] }} />{names[x.k]}<small>{Math.round(x.v * 100)}%</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

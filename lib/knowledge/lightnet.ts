// The light net: letters joined by threads of attention, after our artwork
// "Constellation of attention" (public/dev-art/pozornost). Here it is fully
// deterministic, with no time and no randomness, so a postcard looks exactly
// the same for everyone who opens it, on any device, today and next year.

export type NetNode = { ch: string; x: number; y: number; r: number; hue: number; word: number };
export type NetThread = { a: number; b: number; w: number; cx: number; cy: number; head: 0 | 1 | 2 };
export type Net = { nodes: NetNode[]; threads: NetThread[] };

function hsh(a: number, b: number, c: number) {
  let h = (2166136261 ^ a) >>> 0;
  h = Math.imul(h ^ b, 16777619); h = Math.imul(h ^ c, 16777619);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const VOW = new Set("aáäàâeéèêëiíìîïoóòôöuúùûüyý");
const strip = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * Build the net for a title (the name: the bright letters) and an echo (a few
 * words of wisdom: fainter letters that answer the name).
 * Coordinates are in a box of width w and height h centred on (cx, cy).
 */
export function lightNet(title: string, echo: string, box: { cx: number; cy: number; r: number }): Net {
  const words = [title, echo].map((t) => t.replace(/[^\p{L}\p{N} ]/gu, "").trim()).filter(Boolean);
  const letters: { ch: string; low: string; code: number; msg: number; word: number; wpos: number }[] = [];
  words.forEach((m, mi) => {
    let word = 0, wpos = 0;
    for (const ch of m.slice(0, mi === 0 ? 40 : 46)) {
      if (ch === " ") { word++; wpos = 0; continue; }
      const low = strip(ch.toLowerCase());
      letters.push({ ch, low, code: low.codePointAt(0) ?? 0, msg: mi, word, wpos: wpos++ });
    }
  });
  const N = letters.length || 1;
  const GA = Math.PI * (3 - Math.sqrt(5));
  const s = box.r / Math.sqrt(N);
  // the name sits at the heart of the spiral, the echo around it
  const nodes: NetNode[] = letters.map((l, i) => {
    const r = s * Math.sqrt(i + 0.6), th = i * GA + 0.6;
    const jx = (hsh(i, l.code, 7) - 0.5) * s * 0.5, jy = (hsh(l.code, i, 11) - 0.5) * s * 0.5;
    return { ch: l.ch, x: box.cx + r * Math.cos(th) + jx, y: box.cy + r * Math.sin(th) * 0.92 + jy, r: l.msg === 0 ? 1 : 0.62, hue: l.msg === 0 ? 0 : 1, word: l.word };
  });
  // three heads of attention, as in the artwork: sound, nearness, echo
  const threads: NetThread[] = [];
  const K = 2;
  for (let h = 0 as 0 | 1 | 2; h < 3; h = (h + 1) as 0 | 1 | 2) {
    for (let a = 0; a < N; a++) {
      const A = letters[a];
      const sc: [number, number][] = [];
      for (let b = 0; b < N; b++) {
        if (b === a) continue;
        const B = letters[b];
        let v = hsh(h * 7 + 1, A.code * 31 + B.code, a * 131 + b) * 1.2;
        if (h === 0) { if (A.low === B.low) v += 3; if (VOW.has(A.low) && VOW.has(B.low)) v += 0.9; }
        else if (h === 1) { if (A.msg === B.msg) { v += 2.4 - Math.min(2.4, Math.abs(a - b) / 3); if (A.word === B.word) v += 1; } else v -= 1; }
        else { if (A.msg !== B.msg) { v += 1; if (A.low === B.low) v += 2.6; if (A.wpos === B.wpos) v += 0.8; } else v -= 0.6; }
        sc.push([b, v]);
      }
      sc.sort((x, y) => y[1] - x[1]);
      const top = sc.slice(0, K), mx = top[0]?.[1] ?? 0;
      let z = 0; const ws = top.map((t) => { const e = Math.exp((t[1] - mx) * 1.6); z += e; return e; });
      top.forEach((t, i) => {
        const w = ws[i] / z; if (w < 0.22) return;
        const P = nodes[a], Q = nodes[t[0]], bend = (hsh(a, t[0], 99 + h) - 0.5) * 0.7;
        const mx2 = (P.x + Q.x) / 2, my2 = (P.y + Q.y) / 2, dx = Q.x - P.x, dy = Q.y - P.y;
        threads.push({ a, b: t[0], w, cx: mx2 - dy * bend, cy: my2 + dx * bend, head: h });
      });
    }
  }
  return { nodes, threads };
}

/** Brand colours of the threads: gold (sound), rose gold (nearness), the tradition's own colour (echo). */
export const HEAD_COLOURS = ["#E5C98A", "#E8B49A", null] as const;

/** The threads and glows as an SVG string (no text, so any renderer draws it the same). */
export function netSVG(net: Net, w: number, h: number, accent: string, bg = "#1a120b") {
  const col = (k: 0 | 1 | 2) => HEAD_COLOURS[k] ?? accent;
  const f = (n: number) => n.toFixed(1);
  const threads = net.threads.map((t) => {
    const A = net.nodes[t.a], B = net.nodes[t.b];
    return `<path d="M${f(A.x)} ${f(A.y)}Q${f(t.cx)} ${f(t.cy)} ${f(B.x)} ${f(B.y)}" stroke="${col(t.head)}" stroke-opacity="${(0.12 + t.w * 0.38).toFixed(2)}" stroke-width="${(0.7 + t.w * 1.5).toFixed(2)}" fill="none" stroke-linecap="round"/>`;
  }).join("");
  const glows = net.nodes.map((n) => `<circle cx="${f(n.x)}" cy="${f(n.y)}" r="${f(n.r * 17)}" fill="url(#${n.hue ? "g2" : "g1"})"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
<radialGradient id="bg" cx="70%" cy="45%" r="75%"><stop offset="0" stop-color="#3a2614"/><stop offset="0.55" stop-color="${bg}"/><stop offset="1" stop-color="#0f0904"/></radialGradient>
<radialGradient id="g1"><stop offset="0" stop-color="#FFF3CF" stop-opacity="0.95"/><stop offset="0.35" stop-color="#E5C98A" stop-opacity="0.45"/><stop offset="1" stop-color="#C9A063" stop-opacity="0"/></radialGradient>
<radialGradient id="g2"><stop offset="0" stop-color="${accent}" stop-opacity="0.7"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
${stars(w, h)}${threads}${glows}
</svg>`;
}

function stars(w: number, h: number) {
  let out = "";
  for (let i = 0; i < 70; i++) {
    const x = hsh(i, 3, 5) * w, y = hsh(i, 9, 2) * h, o = 0.08 + hsh(i, 1, 1) * 0.22;
    out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="1.4" height="1.4" fill="#F3E6C8" fill-opacity="${o.toFixed(2)}"/>`;
  }
  return out;
}

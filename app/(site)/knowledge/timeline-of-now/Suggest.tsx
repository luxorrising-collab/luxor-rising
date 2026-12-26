"use client";

// Open nominations: write a name, see it join the light net. The names most
// often written glow brightest. Names show publicly only once three different
// people wrote them (server side); your own name shows to you at once.
// In development, before counting is live, a labelled sample fills the net.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CHANNELS } from "./votes";
import { lightNet, HEAD_COLOURS } from "@/lib/knowledge/lightnet";

type Name = { n: string; people: number; on?: { kind: "life" | "nominee"; id: string; n: string } | null; mine?: boolean };
const DEV = process.env.NODE_ENV !== "production";
const SAMPLE: Name[] = [
  ["Ramana Maharshi", 41], ["Thich Nhat Hanh", 37], ["Ram Dass", 33], ["Mother Teresa", 29], ["Rumi", 26], ["Eckhart Tolle", 22], ["Paramahansa Yogananda", 19],
  ["Hildegard of Bingen", 15], ["Francis of Assisi", 14], ["Sadhguru", 12], ["Anandamayi Ma", 9], ["Richard Rohr", 8], ["Black Elk", 6], ["Osho", 6], ["Teresa of Avila", 5], ["Milarepa", 4], ["Kabir", 4], ["Lalla", 3],
].map(([n, people]) => ({ n: n as string, people: people as number }));
const KEY = "lr-suggested";

const W = 900, H = 560;
/** Each name becomes its own small light net of letters; the most named sit at the heart and shine brightest. */
function layout(names: Name[]) {
  const N = names.length, cx = W / 2, cy = H / 2 - 30;
  const max = Math.max(1, ...names.map((x) => x.people));
  const placed = names.map((x, i) => {
    const w = 0.3 + 0.7 * Math.sqrt(x.people / max);
    const rr = i === 0 ? 0 : 70 + 330 * Math.sqrt(i / Math.max(1, N)), a = i * 2.39996323 + 0.4;
    const px = cx + Math.cos(a) * rr * 1.08, py = cy + Math.sin(a) * rr * 0.56;
    const net = lightNet(x.n, "", { cx: px, cy: py, r: 16 + 34 * w });
    return { ...x, w, x: px, y: py, net };
  });
  // uneven threads between neighbouring names: from a letter of one to the same or nearest letter of the other
  const links: { x1: number; y1: number; x2: number; y2: number; c: number; w: number }[] = [];
  placed.forEach((p, i) => {
    placed.map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 })).filter((o) => o.j !== i).sort((m, n) => m.d - n.d).slice(0, 2).forEach((o) => {
      if (o.j < i && placed[o.j]) return;
      const q = placed[o.j], A = p.net.nodes, B = q.net.nodes; if (!A.length || !B.length) return;
      let best = { a: 0, b: 0, s: -1 };
      A.forEach((na, ia) => B.forEach((nb, ib) => { const same = na.ch.toLowerCase() === nb.ch.toLowerCase() ? 1 : 0; const sc = same * 2 - Math.hypot(na.x - nb.x, na.y - nb.y) / 300; if (sc > best.s) best = { a: ia, b: ib, s: sc }; }));
      const P = A[best.a], Q = B[best.b], bend = ((i * 7 + o.j * 3) % 10) / 10 - 0.5;
      links.push({ x1: P.x, y1: P.y, x2: Q.x, y2: Q.y, c: bend, w: Math.min(p.w, q.w) });
    });
  });
  return { placed, links };
}

export default function Suggest({ initial }: { initial?: string }) {
  const [names, setNames] = useState<Name[]>([]);
  const [sample, setSample] = useState(false);
  const [val, setVal] = useState(initial ?? "");
  const [msg, setMsg] = useState<{ t: string; ok: boolean; on?: Name["on"]; n?: string } | null>(null);
  const [mine, setMine] = useState<string[]>([]);
  useEffect(() => {
    queueMicrotask(() => { try { setMine(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* private mode */ } });
    fetch("/api/knowledge/suggest").then((r) => r.json()).then((j: { live: boolean; names: Name[] }) => {
      if (j.live) setNames(j.names); else if (DEV) { setNames(SAMPLE); setSample(true); }
    }).catch(() => { if (DEV) { setNames(SAMPLE); setSample(true); } });
  }, []);
  const shown = useMemo(() => {
    const out = [...names];
    for (const m of mine) if (!out.some((x) => x.n.toLowerCase() === m.toLowerCase())) out.push({ n: m, people: 1, mine: true });
    return out.map((x) => ({ ...x, mine: x.mine || mine.some((m) => m.toLowerCase() === x.n.toLowerCase()) })).sort((a, b) => b.people - a.people).slice(0, 60);
  }, [names, mine]);
  const { placed, links } = layout(shown.slice(0, 40));
  const preview = val.trim().length >= 2 ? lightNet(val.trim(), "", { cx: W / 2, cy: H - 78, r: 46 }) : null;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = val.replace(/\s+/g, " ").trim();
    if (name.length < 3) { setMsg({ t: "Write a person's full name.", ok: false }); return; }
    try {
      const r = await fetch("/api/knowledge/suggest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
      const j = await r.json();
      if (!j.ok) { setMsg({ t: j.error ?? "That did not work. Please try again.", ok: false }); return; }
      const next = [...new Set([...mine, name])].slice(-12); setMine(next);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
      setMsg({ t: j.on ? `${j.on.n} is already ${j.on.kind === "life" ? "on the timeline" : "under review"}. Your nomination still counts.` : `Thank you. ${name} is in the net. Names written by three or more people appear for everyone.`, ok: true, on: j.on, n: name });
      setVal("");
    } catch { setMsg({ t: "No connection. Please try again.", ok: false }); }
  };
  const link = (n: string) => `${location.origin}/knowledge/timeline-of-now/vote?nominate=${encodeURIComponent(n)}#nominate`;
  const shareText = (n: string) => `I nominated ${n} for the Timeline of Now, a timeline of saints, sages and teachers. Who would you add?`;

  return (
    <div className="sgBox">
      <figure className="sgNet">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Names nominated so far: ${shown.slice(0, 10).map((x) => x.n).join(", ")}`}>
          <defs>
            <radialGradient id="sgG"><stop offset="0" stopColor="#FFF3CF" stopOpacity=".95" /><stop offset=".35" stopColor="#E5C98A" stopOpacity=".45" /><stop offset="1" stopColor="#C9A063" stopOpacity="0" /></radialGradient>
            <radialGradient id="sgW"><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".4" stopColor="#fff3d0" stopOpacity=".4" /><stop offset="1" stopColor="#fff3d0" stopOpacity="0" /></radialGradient>
          </defs>
          {links.map((l, i) => { const mx = (l.x1 + l.x2) / 2, my = (l.y1 + l.y2) / 2, dx = l.x2 - l.x1, dy = l.y2 - l.y1; return <path key={i} d={`M${l.x1} ${l.y1}Q${mx - dy * l.c} ${my + dx * l.c} ${l.x2} ${l.y2}`} stroke="#E8B49A" strokeOpacity={0.1 + 0.22 * l.w} strokeWidth={0.6 + l.w} fill="none" />; })}
          {placed.map((p, i) => (
            <g key={p.n} className={`sgName ${p.mine ? "sgMine" : ""}`} style={{ animationDelay: `${i * 40}ms` }}>
              {p.net.threads.map((t, j) => { const A = p.net.nodes[t.a], B = p.net.nodes[t.b]; return <path key={j} d={`M${A.x} ${A.y}Q${t.cx} ${t.cy} ${B.x} ${B.y}`} stroke={HEAD_COLOURS[t.head] ?? "#C9A063"} strokeOpacity={(0.14 + t.w * 0.4) * (0.5 + 0.5 * p.w)} strokeWidth={0.6 + t.w * 1.3 * p.w} fill="none" strokeLinecap="round" />; })}
              {p.net.nodes.map((n, j) => <circle key={j} cx={n.x} cy={n.y} r={6 + 12 * p.w} fill={p.mine ? "url(#sgW)" : "url(#sgG)"} opacity={0.35 + 0.6 * p.w} />)}
              {p.net.nodes.map((n, j) => <text key={`t${j}`} x={n.x} y={n.y + 3.5} textAnchor="middle" fontSize={8 + 7 * p.w} fill={p.mine ? "#ffffff" : "#2a1c10"} fillOpacity={0.55 + 0.45 * p.w} fontFamily="var(--font-display), Georgia, serif" fontWeight={600}>{n.ch}</text>)}
              <text x={p.x} y={p.y + 30 + 34 * p.w} textAnchor="middle" fontSize={11 + 7 * p.w} fill={i < 3 ? "#fff3d0" : "rgba(250,243,228,.75)"} fontFamily="var(--font-display), Georgia, serif" fontStyle="italic">{p.n}<tspan fill="#e5c98a" fontStyle="normal" fontSize={10}>{sample || p.people > 1 ? `  ${p.people}` : ""}</tspan></text>
            </g>
          ))}
          {preview ? (
            <g className="sgPreview">
              {preview.threads.map((t, j) => { const A = preview.nodes[t.a], B = preview.nodes[t.b]; return <path key={j} d={`M${A.x} ${A.y}Q${t.cx} ${t.cy} ${B.x} ${B.y}`} stroke={HEAD_COLOURS[t.head] ?? "#ffffff"} strokeOpacity={0.3 + t.w * 0.5} strokeWidth={0.8 + t.w * 1.4} fill="none" />; })}
              {preview.nodes.map((n, j) => <circle key={j} cx={n.x} cy={n.y} r={14} fill="url(#sgW)" />)}
              {preview.nodes.map((n, j) => <text key={`p${j}`} x={n.x} y={n.y + 4} textAnchor="middle" fontSize={13} fill="#2a1c10" fontWeight={700} fontFamily="var(--font-display), Georgia, serif">{n.ch}</text>)}
            </g>
          ) : <text x={W / 2} y={H - 72} textAnchor="middle" fontSize={14} fill="rgba(250,243,228,.5)" fontStyle="italic" fontFamily="var(--font-display), Georgia, serif">Write a name and watch it form in the net</text>}
        </svg>
        <form className="sgForm" onSubmit={send}>
          <label htmlFor="sg-name">Who else belongs on the timeline?</label>
          <div>
            <input id="sg-name" value={val} onChange={(e) => setVal(e.target.value)} placeholder="A saint, sage or teacher, by full name" maxLength={60} autoComplete="off" />
            <button type="submit">Nominate</button>
          </div>
          <p className="sgHelp">Anyone a living tradition remembers as holy, awakened or wise, past or present. One nomination per name per day. Private people are removed.</p>
        </form>
        <figcaption>{sample ? <em className="vpSample">sample</em> : null} Every name is drawn from its own letters, joined by threads of attention. The more people write a name, the larger and brighter it shines. {shown.length ? `Most named: ${shown.slice(0, 3).map((x) => x.n).join(", ")}.` : "Be the first to nominate."}</figcaption>
      </figure>
      {msg ? (
        <div className={`sgMsg ${msg.ok ? "ok" : ""}`} role="status">
          <p>{msg.t}{msg.on ? <> <Link href={msg.on.kind === "life" ? `/knowledge/timeline-of-now/${msg.on.id}` : `/knowledge/timeline-of-now/vote#nomination-${msg.on.id}`}>Open their page</Link></> : null}</p>
          {msg.ok && msg.n ? (
            <p className="sgShare">Ask others to nominate too:{" "}
              {CHANNELS.map((c) => <a key={c.k} href={c.url(link(msg.n!), shareText(msg.n!))} target="_blank" rel="noopener">{c.n}</a>)}
              <button type="button" onClick={() => navigator.clipboard?.writeText(link(msg.n!)).catch(() => {})}>Copy link</button>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

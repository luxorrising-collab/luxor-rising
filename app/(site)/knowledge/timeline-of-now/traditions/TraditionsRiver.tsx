import { LANES } from "@/lib/knowledge/sages";
import { LANE_INFO, SCHOOLS } from "@/lib/knowledge/now";
import { LANE_LINKS } from "@/lib/knowledge/lane-links";
import { SCHOOL_LINKS } from "@/lib/knowledge/influence";
import k from "../../knowledge.module.css";

// Every tradition as a river from where it begins to now, its schools as strands
// branching off in the year they began, and the documented influences as arcs of
// gold between them. Server-rendered SVG, from the same sourced data as the timeline.

const W = 1240, L = 18, R = 120, TOP = 34, AXIS = 30, LANE_H = 30, STRAND_H = 17;
const NOW = 2026, LO = -3200, DEEP = -1000, K = 2.4;
const u = (y: number) => (y >= DEEP ? y : DEEP + (y - DEEP) / K);
const X = (y: number) => L + ((u(Math.max(LO, Math.min(NOW, y))) - u(LO)) / (u(NOW) - u(LO))) * (W - L - R);
const soft = (h: string, t = 0.35) => { const n = parseInt(h.slice(1), 16), m = [255, 243, 208]; return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (m[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const yr = (y: number) => (y < 0 ? `${-y} BC` : y === 0 ? "AD 1" : y < 1000 ? `AD ${y}` : `${y}`);

// layout once at module level: each river, then its strands stacked under it
const LAYOUT = (() => {
  const lanes = LANES.filter((l) => LANE_INFO[l.k]).sort((a, b) => LANE_INFO[a.k].start - LANE_INFO[b.k].start);
  const pos = new Map<string, { y: number; start: number; end: number }>();
  let y = TOP;
  const rows = lanes.map((l) => {
    const info = LANE_INFO[l.k], ly = y + 14;
    pos.set(`lane:${l.k}`, { y: ly, start: info.start, end: info.end ?? NOW });
    const schools = SCHOOLS.filter((s) => s.lane === l.k).sort((a, b) => a.start - b.start).map((s, j) => {
      const sy = ly + 18 + j * STRAND_H;
      pos.set(`school:${s.id}`, { y: sy, start: s.start, end: s.end ?? NOW });
      return { s, y: sy };
    });
    y = ly + 18 + schools.length * STRAND_H + (LANE_H - 18);
    return { l, info, ly, schools };
  });
  return { rows, pos, H: y + AXIS };
})();

export default function TraditionsRiver() {
  const { rows, pos, H } = LAYOUT;
  const ticks = [-3000, -2000, -1000, -500, 1, 500, 1000, 1500, 2000];
  const at = (key: string, year: number) => { const p = pos.get(key); return p ? { x: X(Math.max(p.start, Math.min(p.end, year))), y: p.y } : null; };
  const arcs = [
    ...SCHOOL_LINKS.filter((x) => x.kind !== "branched").map((x) => ({ from: x.from, to: x.to, year: x.year, debated: x.kind === "debated", lane: false, t: x.how })),
    ...LANE_LINKS.map((x) => ({ from: `lane:${x.from}`, to: `lane:${x.to}`, year: x.year, debated: x.kind === "debated", lane: true, t: x.line })),
  ];
  return (
    <div className={k.trScroll}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className={k.trSvg} role="img" aria-label="The traditions as rivers through time, their schools as strands, and the documented influences between them as arcs">
        <defs>
          <filter id="trGlow" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <rect x="0" y="0" width={W} height={H} rx="18" fill="#1d140c" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={TOP - 10} y2={H - AXIS + 4} stroke={t === 1 ? "rgba(243,223,166,.18)" : "rgba(250,243,228,.06)"} />
            <text x={X(t)} y={H - 10} textAnchor="middle" fontSize="12" fill="rgba(250,243,228,.55)">{yr(t)}</text>
          </g>
        ))}
        <text x={X(DEEP) - 6} y={TOP - 14} textAnchor="end" fontSize="11" fontStyle="italic" fill="rgba(243,223,166,.45)">before 1000 BC drawn closer</text>
        {/* rivers and strands */}
        {rows.map(({ l, info, ly, schools }) => {
          const c = soft(l.c, 0.3), x0 = X(info.start), x1 = X(info.end ?? NOW);
          return (
            <g key={l.k}>
              <line x1={x0} x2={x1} y1={ly} y2={ly} stroke={c} strokeWidth="9" strokeOpacity=".22" strokeLinecap="round" filter="url(#trGlow)" />
              <line x1={x0} x2={x1} y1={ly} y2={ly} stroke={c} strokeWidth="3" strokeLinecap="round" />
              <circle cx={x0} cy={ly} r="4" fill="#FFF8E6" />
              <a href={`#tradition-${l.k}`}><text x={x0 + 8} y={ly - 7} fontSize="14" fontStyle="italic" fontWeight="600" fill={soft(l.c, 0.15)} className={k.trName}>{l.n}</text></a>
              {info.adherents?.label ? <text x={x1 + 8} y={ly + 4} fontSize="10.5" fill="rgba(250,243,228,.55)">{info.adherents.label.replace(/^Est\.\s*/i, "").replace(/\s*\(.*$/, "")} est.</text> : null}
              {schools.map(({ s, y: sy }) => {
                const sx = X(s.start), ex = X(s.end ?? NOW), right = sx > W - R - 170;
                return (
                  <g key={s.id}>
                    <path d={`M${sx - 14},${ly} C${sx - 4},${ly} ${sx - 6},${sy} ${sx + 4},${sy}`} stroke={c} strokeOpacity=".55" strokeWidth="1.2" fill="none" />
                    <line x1={sx} x2={ex} y1={sy} y2={sy} stroke={c} strokeWidth="1.4" strokeOpacity=".9" strokeLinecap="round" />
                    <circle cx={sx} cy={sy} r="2.4" fill="#FFF8E6" />
                    <a href={`#school-${s.id}`}><text x={right ? sx - 6 : sx + 7} y={sy - 4} textAnchor={right ? "end" : "start"} fontSize="11" fill="#EFE8DA" className={k.trName}>{s.n}</text></a>
                  </g>
                );
              })}
            </g>
          );
        })}
        {/* the documented influences: arcs of gold, dashed where debated */}
        {arcs.map((a, i) => {
          const p = at(a.from, a.year), q = at(a.to, a.year); if (!p || !q) return null;
          const bow = Math.min(60, 12 + Math.abs(q.y - p.y) * 0.12);
          const d = `M${p.x},${p.y} C${p.x + bow},${p.y} ${q.x + bow},${q.y} ${q.x},${q.y}`;
          return (
            <g key={i}>
              <title>{a.t}</title>
              <path d={d} stroke="#F3DFA6" strokeOpacity={a.lane ? 0.18 : 0.12} strokeWidth="6" fill="none" />
              <path d={d} stroke={a.lane ? "#cfe0ff" : "#F3DFA6"} strokeOpacity={a.lane ? 0.55 : 0.75} strokeWidth="1.2" fill="none" strokeDasharray={a.debated ? "3 4" : undefined} />
              <circle cx={q.x} cy={q.y} r="2.6" fill="#F3DFA6" />
            </g>
          );
        })}
        <circle cx={X(NOW)} cy={TOP - 14} r="4" fill="#FFF8E6" />
        <text x={X(NOW) - 8} y={TOP - 10} textAnchor="end" fontSize="12" fontStyle="italic" fill="#F3DFA6">now</text>
      </svg>
      <p className={k.trKey}><span><i className={k.trKeyRiver} /> a tradition, from where it begins to now</span><span><i className={k.trKeyStrand} /> a school, branching off in the year it began</span><span><i className={k.trKeyGold} /> one shaped another</span><span><i className={k.trKeyBlue} /> two traditions met</span><span><i className={k.trKeyDash} /> debated</span></p>
    </div>
  );
}

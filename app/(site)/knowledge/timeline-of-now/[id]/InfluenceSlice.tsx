import Link from "next/link";
import { SAGES } from "@/lib/knowledge/atlas";
import { LANES } from "@/lib/knowledge/sages";
import { LANE_INFO, SCHOOLS, PRACTICE_INFO, SITES, profileHref, practiceHref, TIMELINE } from "@/lib/knowledge/now";
import { downstream, upstream, influenceOf, split, key } from "@/lib/knowledge/influence";
import { textById } from "@/lib/knowledge/texts";
import k from "../../knowledge.module.css";

// A slice of the Timeline of Now around one life, temple or practice: what lit it (blue,
// above), its own thread (gold), and the lives and traditions it lit (gold, below).
// Server-rendered SVG, from the same sourced graph as the interactive timeline.

const W = 1100, L = 24, RH = 30, TOPPAD = 18, AXIS = 34;
const NOW = 2026;
const yr = (y: number) => (y < 0 ? `${-y} BC` : `AD ${y}`);
const soft = (h: string, t = 0.35) => { const n = parseInt(h.slice(1), 16), m = [255, 243, 208]; return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (m[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

type Row = { id: string; n: string; b: number; d: number; c: string; href: string; kind: "up" | "me" | "down" | "lane"; d2?: boolean };
/** A life by id, or any other node of the graph ("site:karnak", "prac:zazen") with its own span. */
type Props = { id: string } | { node: string; name: string; from: number; to?: number; href: string };

export default function InfluenceSlice(props: Props) {
  const isLife = "id" in props, life0 = isLife ? SAGES.find((s) => s.id === props.id) : undefined;
  if (isLife && !life0) return null;
  const id = isLife ? props.id : split(props.node)[1];
  const me = life0 ? { n: life0.n, b: life0.b, d: life0.d } : { n: (props as { name: string }).name, b: (props as { from: number }).from, d: (props as { to?: number }).to ?? NOW };
  const K = isLife ? key("life", id) : (props as { node: string }).node, up = upstream(K, 1), down = downstream(K, 2), sum = influenceOf(K);
  const meHref = isLife ? profileHref(id) : (props as { href: string }).href;
  const lane = (l: string) => LANES.find((x) => x.k === l)!;
  const life = (n: string, kind: Row["kind"], d2 = false): Row | null => {
    const [t, i] = split(n); if (t !== "life") return null;
    const p = SAGES.find((s) => s.id === i); if (!p) return null;
    return { id: p.id, n: p.n, b: p.b, d: Math.min(p.d, NOW), c: soft(lane(p.l).c), href: profileHref(p.id), kind, d2 };
  };
  const upLane = (n: string): Row | null => {
    const [t, l] = split(n); if (t !== "lane" || isLife) return null; const li = LANE_INFO[l];
    return { id: l, n: `${lane(l).n} (tradition)`, b: li?.start ?? me.b, d: li?.end ?? NOW, c: soft(lane(l).c, 0.25), href: `${TIMELINE}/traditions#tradition-${l}`, kind: "up" };
  };
  const ups = [...up.keys()].map((n) => life(n, "up") ?? upLane(n)).filter((x): x is Row => !!x).sort((a, b) => a.b - b.b).slice(0, 8);
  const downs = [...down.entries()].map(([n, v]) => life(n, "down", v.d > 1)).filter((x): x is Row => !!x)
    .sort((a, b) => Number(a.d2) - Number(b.d2) || a.b - b.b).slice(0, 16).sort((a, b) => a.b - b.b);
  const lanes: Row[] = [...down.entries()].filter(([n, v]) => n.startsWith("lane:") && v.d <= 2).map(([n]) => {
    const l = split(n)[1], li = LANE_INFO[l];
    return { id: l, n: lane(l).n, b: li?.start ?? me.b, d: li?.end ?? NOW, c: soft(lane(l).c, 0.25), href: `${TIMELINE}/traditions#tradition-${l}`, kind: "lane" as const };
  });
  if (!ups.length && !downs.length && !lanes.length) return null;
  const meRow: Row = { id, n: me.n, b: me.b, d: Math.min(me.d, NOW), c: "#F3DFA6", href: meHref, kind: "me" };
  const rows = [...ups, meRow, ...downs, ...lanes];
  const pts = rows.flatMap((r) => (r.kind === "lane" ? [r.b] : [r.b, r.d]));
  let lo = Math.min(...pts), hi = Math.max(...pts);
  const pad = Math.max(20, (hi - lo) * 0.06); lo -= pad; hi = Math.min(NOW + 10, hi + pad);
  const X = (y: number) => L + ((y - lo) / (hi - lo)) * (W - L * 2);
  const Y = (i: number) => TOPPAD + i * RH + 16;
  const H = TOPPAD + rows.length * RH + AXIS;
  const mi = ups.length, my = Y(mi);
  const at = (r: Row, y: number) => X(Math.max(r.b, Math.min(r.d, y)));
  const step = [10, 25, 50, 100, 250, 500, 1000].find((s) => (hi - lo) / s <= 9) ?? 1000;
  const ticks: number[] = []; for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) ticks.push(y);
  const curve = (x1: number, y1: number, x2: number, y2: number) => { const dx = (x2 - x1) * 0.45; return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`; };
  const practices = [...down.keys()].filter((n) => n.startsWith("prac:")).map((n) => split(n)[1]).filter((p) => PRACTICE_INFO[p]);
  const textsOf = (r: Map<string, unknown>) => [...r.keys()].filter((n) => n.startsWith("text:")).map((n) => textById(split(n)[1])).filter((t): t is NonNullable<typeof t> => !!t);
  const textsDown = textsOf(down), textsUp = textsOf(up);
  const schools = [...down.keys()].filter((n) => n.startsWith("school:")).map((n) => SCHOOLS.find((s) => s.id === split(n)[1])).filter((s): s is NonNullable<typeof s> => !!s);
  const temples = [...down.keys()].filter((n) => n.startsWith("site:")).map((n) => SITES.find((s) => s.id === split(n)[1])).filter((s): s is NonNullable<typeof s> => !!s);
  const parts = [sum.lives && `${sum.lives} ${sum.lives === 1 ? "life" : "lives"}`, sum.lanes.length && `${sum.lanes.length} ${sum.lanes.length === 1 ? "tradition" : "traditions"}`, sum.schools && `${sum.schools} ${sum.schools === 1 ? "school" : "schools"}`, sum.practices && `${sum.practices} ${sum.practices === 1 ? "practice" : "practices"}`, sum.sites && `${sum.sites} ${sum.sites === 1 ? "temple" : "temples"}`, sum.texts && `${sum.texts} ${sum.texts === 1 ? "text" : "texts"}`].filter(Boolean);

  return (
    <section id="light" className={k.sliceSec}>
      <div className="wrap">
        <span className="eyebrow">On the timeline</span>
        <h2 className="display">The light <em>passed on</em></h2>
        <p className={k.sliceLead}>
          {parts.length ? <>Through sourced links, {me.n.replace(/^The /, "the ")} lit {parts.join(", ")} on this timeline{sum.people ? <>; the traditions within two steps hold about {sum.people >= 1e9 ? `${(sum.people / 1e9).toFixed(1).replace(/\.0$/, "")} billion` : `${Math.round(sum.people / 1e6)} million`} people today (est.)</> : null}.</> : <>What lit {me.n.replace(/^The /, "the ")}, from sourced links.</>}
          {" "}Blue threads run from what lit {isLife ? "them" : "it"}; gold ones to what {isLife ? "they" : "it"} lit. <Link href={isLife ? `${TIMELINE}?life=${id}#timeline` : `${TIMELINE}#timeline`}>See it on the whole timeline →</Link>
        </p>
        <div className={k.sliceScroll}>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Who lit ${me.n} and whom ${me.n} lit, on a timeline`} className={k.sliceSvg}>
            <rect x="0" y="0" width={W} height={H} rx="18" fill="#1d140c" />
            {ticks.map((t) => (
              <g key={t}><line x1={X(t)} x2={X(t)} y1={TOPPAD} y2={H - AXIS + 4} stroke="rgba(250,243,228,.07)" /><text x={X(t)} y={H - 12} textAnchor="middle" fontSize="12" fill="rgba(250,243,228,.55)">{yr(t)}</text></g>
            ))}
            {ups.map((r, i) => <path key={"u" + r.id} d={curve(at(r, me.b), Y(i), X(me.b), my)} stroke="#cfe0ff" strokeOpacity=".6" strokeWidth="1.4" fill="none" />)}
            {downs.map((r, j) => <path key={"d" + r.id} d={curve(at(meRow, r.b), my, X(r.b), Y(mi + 1 + j))} stroke="#F3DFA6" strokeOpacity={r.d2 ? 0.3 : 0.7} strokeWidth={r.d2 ? 1 : 1.6} fill="none" />)}
            {lanes.map((r, j) => <path key={"l" + r.id} d={curve(at(meRow, r.b), my, X(Math.max(r.b, lo)), Y(mi + 1 + downs.length + j))} stroke={r.c} strokeOpacity=".55" strokeWidth="1.4" strokeDasharray="4 4" fill="none" />)}
            {rows.map((r, i) => {
              const y = Y(i), x0 = X(Math.max(r.b, lo)), x1 = Math.max(X(r.d), x0 + 4), big = r.kind === "me", band = r.kind === "lane";
              const tw = r.n.length * (big ? 8.4 : 7) + (band ? 70 : 0), over = x0 + 6 + tw > W - 12, lx = over ? x0 - 8 : x0 + 6, anchor = over ? "end" : "start";
              return (
                <g key={r.kind + r.id}>
                  {band ? <line x1={x0} x2={x1} y1={y} y2={y} stroke={r.c} strokeOpacity=".22" strokeWidth="10" strokeLinecap="round" /> : null}
                  <line x1={x0} x2={x1} y1={y} y2={y} stroke={r.c} strokeWidth={big ? 4 : band ? 2.4 : 2.2} strokeLinecap="round" strokeOpacity={r.d2 ? 0.6 : 1} />
                  {band ? null : <circle cx={x0} cy={y} r={big ? 4 : 2.6} fill="#FDFAF3" />}
                  <Link href={r.href}><text x={lx} y={y - 7} fontSize={big ? 15 : 12.5} fontWeight={big ? 700 : 500} textAnchor={anchor} fill={big ? "#F3DFA6" : band ? r.c : "#EFE8DA"} fontStyle={band ? "italic" : "normal"}>{r.n}{band ? " (tradition)" : ""}</text></Link>
                </g>
              );
            })}
          </svg>
        </div>
        {practices.length || schools.length || temples.length || textsDown.length || textsUp.length ? (
          <div className={k.sliceMore}>
            {schools.length ? <p><b>Schools</b> {schools.map((s, j) => <span key={s.id}>{j ? " · " : ""}<Link href={`${TIMELINE}/traditions#school-${s.id}`}>{s.n}</Link></span>)}</p> : null}
            {practices.length ? <p><b>Practices</b> {practices.map((p, j) => <span key={p}>{j ? " · " : ""}<Link href={PRACTICE_INFO[p].deep ? practiceHref(p) : `${TIMELINE}/practices#practice-${p}`}>{PRACTICE_INFO[p].n}</Link></span>)}</p> : null}
            {textsUp.length ? <p><b>Shaped by</b> {textsUp.map((t, j) => <span key={t.id}>{j ? " · " : ""}<Link href={`${TIMELINE}/texts#text-${t.id}`}>{t.n}</Link></span>)}</p> : null}
            {textsDown.length ? <p><b>Texts</b> {textsDown.map((t, j) => <span key={t.id}>{j ? " · " : ""}<Link href={`${TIMELINE}/texts#text-${t.id}`}>{t.n}</Link></span>)}</p> : null}
            {temples.length ? <p><b>Temples</b> {temples.slice(0, 12).map((s, j) => <span key={s.id}>{j ? " · " : ""}<Link href={`${TIMELINE}/temples/${s.id}`}>{s.n}</Link></span>)}</p> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

import { HEAD_COLOURS, lightNet } from "@/lib/knowledge/lightnet";

/** A name drawn as its own small light net of letters, for hero cards. */
export default function NetMark({ name, accent = "#E5C98A", size = 220, className }: { name: string; accent?: string; size?: number; className?: string }) {
  const net = lightNet(name, "", { cx: size / 2, cy: size / 2, r: size * 0.36 });
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden="true">
      <defs><radialGradient id={`nm-${size}`}><stop offset="0" stopColor="#fff8e0" /><stop offset=".4" stopColor={accent} stopOpacity=".55" /><stop offset="1" stopColor={accent} stopOpacity="0" /></radialGradient></defs>
      {net.threads.map((t, j) => { const A = net.nodes[t.a], B = net.nodes[t.b]; return <path key={j} d={`M${A.x} ${A.y}Q${t.cx} ${t.cy} ${B.x} ${B.y}`} stroke={HEAD_COLOURS[t.head] ?? accent} strokeOpacity={0.25 + t.w * 0.5} strokeWidth={0.8 + t.w * 1.6} fill="none" strokeLinecap="round" />; })}
      {net.nodes.map((n, j) => <circle key={j} cx={n.x} cy={n.y} r={9} fill={`url(#nm-${size})`} />)}
      {net.nodes.map((n, j) => <text key={`t${j}`} x={n.x} y={n.y + 3.5} textAnchor="middle" fontSize={10} fontWeight={700} fill="#2a1c10" fontFamily="var(--font-display), Georgia, serif">{n.ch}</text>)}
    </svg>
  );
}

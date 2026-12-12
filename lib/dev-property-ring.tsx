// The Value Score ring for satori images, in the v19 brand style
// (ink disc, thin gold ring filled to the score; Superb gets a second hairline).
export function ScoreRing({ score, size, superb }: { score: number; size: number; superb: boolean }) {
  const sw = Math.max(3, Math.round(size * 0.045));
  const r = size / 2 - sw - (superb ? 6 : 2);
  const c = 2 * Math.PI * r;
  const gold = superb ? "#D8B46A" : "#C9A063";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {superb && <circle cx={size / 2} cy={size / 2} r={size / 2 - 1.5} fill="none" stroke="rgba(201,160,99,0.8)" strokeWidth={1.5} />}
      <circle cx={size / 2} cy={size / 2} r={r + sw / 2} fill="#2A1C10" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(201,160,99,0.22)" strokeWidth={sw} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={gold} strokeWidth={sw} strokeDasharray={`${(c * Math.min(100, score)) / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  );
}

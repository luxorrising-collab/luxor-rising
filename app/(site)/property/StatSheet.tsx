import type { Stat } from "@/lib/dev-property";
import { BANDS, OUTSIDE_SCORE, STAT_WEIGHTS } from "@/lib/dev-property";
import s from "./property.module.css";

// The Luxor Rising Value Score: one number 0–100, its band (Superb 90+,
// A 80+, B 70+, C 60+, D below) and the ten readings behind it (plus an estimated investment potential kept out of the score), each with
// how it is worked out and from what data.
const tier = (v: number) => (v >= 80 ? "t5" : v >= 65 ? "t4" : v >= 50 ? "t3" : v >= 35 ? "t2" : "t1");
const bandOf = (letter: string) => BANDS.find((b) => b.letter === letter)?.name ?? "";

export function Grade({ letter, overall, size = "md" }: { letter: string; overall: number; size?: "sm" | "md" | "lg" }) {
  // Our filled circle: the score fills the ring; Superb glows. No letters.
  return (
    <span className={`${s.grade} ${s[`grade_${letter}`]} ${s[`grade_${size}`]}`} style={{ ["--fill" as string]: `${overall}%` }} title={`Luxor Rising Value Score ${overall}/100 · ${bandOf(letter)}`}>
      <b>{overall}</b>
      {size === "lg" && <i>{bandOf(letter)}</i>}
    </span>
  );
}

/** The line every explanation ends with; estimates add the market-risk warning. */
export const EST_NOTE = "Prices and rents can go down as well as up, past changes are no guide to the future, and the Egyptian pound can fall against your currency.";
export function InfoFoot({ est }: { est?: boolean }) {
  return (
    <span className={s.tipFoot}>
      {est ? `${EST_NOTE} ` : ""}Our own reading from listing data we haven&apos;t verified: not a valuation or advice.
    </span>
  );
}

/** Small "i" that opens an explanation on hover, focus or tap. */
export function Info({ label, children, wide, est }: { label: string; children: React.ReactNode; wide?: boolean; /** an estimate (rent, return, investment): adds the market-risk warning */ est?: boolean }) {
  return (
    <span className={s.tip} tabIndex={0} aria-label={label}>
      <span className={s.tipI} aria-hidden>i</span>
      <span className={`${s.tipBox} ${wide ? s.tipWide : ""}`} role="tooltip">
        {children}
        <InfoFoot est={est} />
      </span>
    </span>
  );
}
/** Readings that are estimates of money (rent, price headroom, return). */
export const EST_KEYS = new Set(["price", "let", "invest"]);

export function ScoreKey() {
  return (
    <ul className={s.scoreKey}>
      {BANDS.map((b, i) => (
        <li key={b.letter}>
          <span className={`${s.grade} ${s[`grade_${b.letter}`]} ${s.grade_sm}`} style={{ ["--fill" as string]: `${b.min || 45}%` }}><b>{b.min ? `${b.min}` : "<60"}</b></span>
          <span>{b.min ? `${b.min}${i === 0 ? "+" : `–${BANDS[i - 1].min - 1}`}` : `under ${BANDS[i - 1].min}`}</span>
          <small>{b.name}</small>
        </li>
      ))}
    </ul>
  );
}

export function StatBars({ stats, compact, unknown }: { stats: Stat[]; compact?: boolean; /** shown under a reading we could not measure (e.g. a "Reserve a viewing" button) */ unknown?: React.ReactNode }) {
  return (
    <ul className={compact ? s.statsMini : s.statsFull}>
      {stats.map((st) => (
        <li key={st.key} className={OUTSIDE_SCORE.has(st.key) ? s.stOutside : undefined} title={compact ? `${st.note}. ${st.how}` : undefined}>
          <span className={s.stLabel}>{st.label}</span>
          <span className={s.stBar} aria-label={`${st.label}: ${st.value ?? "no data"} of 100`}>
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={st.value != null && i < Math.round(st.value / 10) ? `${s.seg} ${s[tier(st.value)]}` : s.seg} />
            ))}
          </span>
          <span className={s.stVal}>{st.value == null ? "–" : st.value}</span>
          {!compact && (st.shown === "unknown" && unknown ? (
            <span className={`${s.stShown} ${s.chkTag}`} title="We confirm this on the viewing" tabIndex={0}>Check locally</span>
          ) : (
            <span className={s.stShown}>{st.shown}</span>
          ))}
          {!compact && (
            <details className={s.stInfo}>
              <summary aria-label={`How ${st.label} is worked out`}>i</summary>
              <div className={s.stInfoBox}>
                <p><b>{st.label}</b> · {OUTSIDE_SCORE.has(st.key) ? "an estimate beside the Value Score, not counted in it" : `counts ${Math.round((STAT_WEIGHTS[st.key] ?? 0) * 100)} % of the Value Score`}</p>
                <p>{st.how}</p>
                <p className={s.stInfoData}><b>Data:</b> {st.data}</p>
                <p className={s.stInfoData}><b>This home:</b> {st.note}.</p>
                <p className={s.stInfoData}><InfoFoot est={EST_KEYS.has(st.key)} /></p>
              </div>
            </details>
          )}
          {!compact && st.shown === "unknown" && unknown && <span className={s.stUnk}>{unknown}</span>}
        </li>
      ))}
    </ul>
  );
}

export function Radar({ stats, size = 220 }: { stats: Stat[]; size?: number }) {
  const n = stats.length, c = size / 2, r = c - 34;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * r * v, c + Math.sin(a) * r * v];
  };
  const poly = stats.map((st, i) => pt(i, (st.value ?? 0) / 100).join(",")).join(" ");
  return (
    <svg viewBox={`-26 0 ${size + 52} ${size}`} className={s.radar} role="img" aria-label="Stat profile">
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={stats.map((_, i) => pt(i, k).join(",")).join(" ")} className={s.radarRing} />
      ))}
      {stats.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} className={s.radarRing} />;
      })}
      <polygon points={poly} className={s.radarShape} />
      {stats.map((st, i) => {
        const [x, y] = pt(i, 1.2);
        return (
          <text key={st.key} x={x} y={y} className={s.radarLabel} textAnchor="middle" dominantBaseline="middle">
            {st.label.split(/[ ,]/)[0]}
          </text>
        );
      })}
    </svg>
  );
}

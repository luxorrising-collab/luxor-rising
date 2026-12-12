"use client";

import { useRef, useState } from "react";
import type { PricePoint } from "@/lib/dev-property-area-insight";
import Disclaimer from "./Disclaimer";
import s from "./property.module.css";

// A stock-style chart of euro price per m² over the years: pick the region
// (Hurghada, Marsa Alam, Luxor, Aswan), then the locality and the period, read the change and the yearly rate, add holiday-let income
// (total return) and our three scenarios forward. Measured points are solid,
// agency quotes hollow. Our arithmetic on sourced points, not a forecast.

export type ChartSeries = {
  id: string;
  name: string;
  points: PricePoint[];
  outlook?: { low: number; base: number; high: number };
  /** Net holiday-let income a year as a share of the price (0.03 = 3 %). */
  rentYield?: number | null;
  note?: string;
  /** Region the series belongs to, for the first row of tabs. */
  region?: string;
};

type P = { year: number; v: number; kind?: PricePoint["kind"] | "start"; pt?: PricePoint };

const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const pctS = (v: number, d = 0) => `${v >= 0 ? "+" : "−"}${Math.abs(v * 100).toFixed(d)} %`;
const eurS = (v: number) => `${v >= 0 ? "+" : "−"}${eur(Math.abs(v))}`;

function at(points: P[], year: number) {
  if (year <= points[0].year) return points[0].v;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (year <= b.year) return a.v + ((b.v - a.v) * (year - a.year)) / (b.year - a.year);
  }
  return points[points.length - 1].v;
}

const RANGES = [["5", "5 yr"], ["10", "10 yr"], ["all", "All"]] as const;
const FCS = [[0, "Off"], [5, "5 yr"], [10, "10 yr"]] as const;

export default function PriceHistory({ points, series, outlook, rentYield, title, note, today, compact }: {
  points?: PricePoint[];
  series?: ChartSeries[];
  outlook?: ChartSeries["outlook"];
  rentYield?: number | null;
  title?: string;
  note?: string;
  /** Kept for older callers; ignored (portal asking prices are a different measure). */
  today?: number | null;
  todayLabel?: string;
  compact?: boolean;
}) {
  void today;
  const list: ChartSeries[] = series?.length ? series : points?.length ? [{ id: "main", name: title ?? "Price", points, outlook, rentYield }] : [];
  const regions = [...new Set(list.map((x) => x.region).filter((x): x is string => !!x))];
  const [sid, setSid] = useState(list[0]?.id);
  const [range, setRange] = useState<(typeof RANGES)[number][0]>("all");
  const [rent, setRent] = useState(false);
  const [fc, setFc] = useState<number>(5);
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const cur = list.find((x) => x.id === sid) ?? list[0];
  if (!cur || !cur.points.length) return null;
  const inRegion = cur.region ? list.filter((x) => x.region === cur.region) : list;
  const subTabs = regions.length > 1 ? inRegion : list;
  // One point only: no reliable history, so we show today's level and the scenarios forward.
  const single = cur.points.length < 2;

  const all: P[] = [...cur.points].sort((a, b) => a.year - b.year).map((p) => ({ year: p.year, v: p.eurM2, kind: p.kind, pt: p }));
  const lastY = all[all.length - 1].year;
  const from = range === "all" ? all[0].year : Math.max(all[0].year, lastY - +range);
  const inRange = all.filter((p) => p.year >= from);
  const line: P[] = inRange[0]?.year > from ? [{ year: from, v: at(all, from), kind: "start" }, ...inRange] : inRange;
  const first = line[0], last = line[line.length - 1];
  const span = last.year - first.year;
  const chg = last.v / first.v - 1;
  const cagr = span > 0 ? (last.v / first.v) ** (1 / span) - 1 : 0;
  const hiP = line.reduce((m, p) => (p.v > m.v ? p : m), line[0]);
  const loP = line.reduce((m, p) => (p.v < m.v ? p : m), line[0]);

  // Total return: the price line plus the net rent collected each year.
  const ry = Math.max(0, cur.rentYield ?? 0.03);
  const tr: P[] = [];
  let cum = 0;
  for (let y = Math.ceil(first.year); y <= last.year; y++) {
    if (y > first.year) cum += ry * at(line, y - 1);
    tr.push({ year: y, v: at(line, y) + cum });
  }
  const trLast = tr[tr.length - 1]?.v ?? last.v;
  const trChg = trLast / first.v - 1;

  const o = cur.outlook;
  const fYears = o ? (single ? Math.max(fc, 5) : fc) : 0;
  const fEnd = lastY + fYears;
  const proj = (r: number, y: number) => last.v * (1 + r) ** y;
  const fcVals = o && fYears ? { low: proj(o.low, fYears), base: proj(o.base, fYears), high: proj(o.high, fYears) } : null;

  const W = 720, H = compact ? 230 : 280, L = 50, R = 16, T = 18, B = 30;
  const x0 = first.year, x1 = Math.max(last.year + 0.001, fEnd);
  const yTop = Math.max(hiP.v, rent ? trLast : 0, fcVals?.high ?? 0) * 1.12;
  const X = (v: number) => L + ((v - x0) / (x1 - x0)) * (W - L - R);
  const Y = (v: number) => T + (1 - v / yTop) * (H - T - B);
  const up = chg >= 0;
  const path = line.map((p) => `${X(p.year)},${Y(p.v)}`).join(" ");
  const area = `${X(first.year)},${Y(0)} ${path} ${X(last.year)},${Y(0)}`;
  const step = yTop > 4000 ? 1000 : yTop > 1600 ? 500 : yTop > 700 ? 200 : 100;
  const ticks = Array.from({ length: Math.floor(yTop / step) + 1 }, (_, i) => i * step);
  const ySpan = x1 - x0;
  const yStep = ySpan > 14 ? 4 : ySpan > 7 ? 2 : 1;
  const years: number[] = [];
  for (let y = Math.ceil(x0); y <= Math.floor(x1); y++) if ((y - Math.ceil(x0)) % yStep === 0 || y === lastY) years.push(y);

  // Hover: the nearest year on the price line (or the forecast) drives the readout.
  const hv = hover == null ? null : hover <= last.year ? { year: hover, v: at(line, hover), fc: false } : o ? { year: hover, v: proj(o.base, hover - lastY), fc: true } : null;
  const show = hv ?? { year: last.year, v: last.v, fc: false };
  const showChg = show.v / first.v - 1;
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return;
    const vx = ((e.clientX - r.left) / r.width) * W;
    const yr = Math.round(x0 + ((vx - L) / (W - L - R)) * (x1 - x0));
    setHover(Math.min(Math.floor(x1), Math.max(Math.ceil(x0), yr)));
  };

  return (
    <figure className={`${s.sc} ${compact ? s.scCompact : ""}`}>
      {title && <figcaption className={s.panelT}>{title}</figcaption>}
      {regions.length > 1 && (
        <div className={s.scRegions} role="tablist" aria-label="Region">
          {regions.map((r) => {
            const on = r === cur.region;
            const firstOf = list.find((x) => x.region === r)!;
            return <button key={r} role="tab" aria-selected={on} className={on ? s.scRegionOn : s.scRegion} onClick={() => { setSid(firstOf.id); setHover(null); }}>{r}</button>;
          })}
        </div>
      )}
      {subTabs.length > 1 && (
        <div className={s.scTabs} role="tablist" aria-label="Locality">
          {subTabs.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === cur.id} className={x.id === cur.id ? s.scTabOn : s.scTab} onClick={() => { setSid(x.id); setHover(null); }}>{x.name}</button>
          ))}
        </div>
      )}
      <div className={s.scHead} aria-live="polite">
        <div>
          <p className={s.scPrice}>{eur(show.v)}<small>/m²{show.fc ? " · middle scenario" : ""}</small></p>
          {single && !show.fc ? (
            <p className={s.scChg}><span className={s.scSince}>Middle asking price today · no reliable price history</span></p>
          ) : (
            <p className={`${s.scChg} ${showChg >= 0 ? s.scUpT : s.scDownT}`}>
              <span aria-hidden>{showChg >= 0 ? "▲" : "▼"}</span> {pctS(showChg)} ({eurS(show.v - first.v)}) <span className={s.scSince}>{Math.round(first.year)}–{show.year}{hv || single ? "" : ` · ${pctS(cagr, 1)} a year`}</span>
            </p>
          )}
        </div>
        {!single && <dl className={s.scStats}>
          <div><dt>High</dt><dd>{eur(hiP.v)} <small>{hiP.year}</small></dd></div>
          <div><dt>Low</dt><dd>{eur(loP.v)} <small>{loP.year}</small></dd></div>
          <div><dt>A year</dt><dd>{pctS(cagr, 1)}</dd></div>
          {rent && <div><dt>With rent</dt><dd className={trChg >= 0 ? s.scUpT : s.scDownT}>{pctS(trChg)}</dd></div>}
        </dl>}
      </div>
      <div className={s.scCtl}>
        {!single && <span className={s.scSeg} role="group" aria-label="Period">
          {RANGES.map(([id, lab]) => <button key={id} className={range === id ? s.scSegOn : ""} onClick={() => { setRange(id); setHover(null); }} aria-pressed={range === id}>{lab}</button>)}
        </span>}
        {!single && <label className={s.scTog}><input type="checkbox" checked={rent} onChange={(e) => setRent(e.target.checked)} /> Add rent income ({(ry * 100).toFixed(1).replace(/\.0$/, "")} % net a year)</label>}
        {o && (
          <span className={s.scSeg} role="group" aria-label="Scenarios forward">
            <span className={s.scSegL}>Forward</span>
            {FCS.filter(([n]) => !single || n > 0).map(([n, lab]) => <button key={n} className={fYears === n ? s.scSegOn : ""} onClick={() => { setFc(n); setHover(null); }} aria-pressed={fYears === n}>{lab}</button>)}
          </span>
        )}
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className={s.scChart}
        role="img"
        aria-label={`${cur.name}: ${line.filter((p) => p.kind !== "start").map((p) => `${p.year} ${eur(p.v)}`).join(", ")}. Change ${pctS(chg)} from ${Math.round(first.year)} to ${last.year}.`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`scg-${cur.id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={up ? "#3f8f5f" : "#b4553f"} stopOpacity=".22" />
            <stop offset="1" stopColor={up ? "#3f8f5f" : "#b4553f"} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} className={s.phGrid} />
            <text x={L - 6} y={Y(t) + 3} className={s.phAxis} textAnchor="end">{t >= 1000 ? `€${(t / 1000).toFixed(t % 1000 ? 1 : 0)}k` : `€${t}`}</text>
          </g>
        ))}
        {years.map((y) => <text key={y} x={X(y)} y={H - 10} className={s.phAxis} textAnchor="middle">{y}</text>)}
        {fcVals && <rect x={X(lastY)} y={T} width={X(fEnd) - X(lastY)} height={H - T - B} className={s.scFcBg} />}
        <line x1={L} x2={W - R} y1={Y(first.v)} y2={Y(first.v)} className={s.scBase} />
        <polygon points={area} fill={`url(#scg-${cur.id})`} />
        {rent && tr.length > 1 && <polyline points={tr.map((p) => `${X(p.year)},${Y(p.v)}`).join(" ")} className={s.scRent} />}
        <polyline points={path} className={up ? s.scLineUp : s.scLineDown} />
        {fcVals && o && (
          <>
            <polygon points={`${X(lastY)},${Y(last.v)} ${Array.from({ length: fYears + 1 }, (_, i) => `${X(lastY + i)},${Y(proj(o.high, i))}`).join(" ")} ${Array.from({ length: fYears + 1 }, (_, i) => `${X(fEnd - i)},${Y(proj(o.low, fYears - i))}`).join(" ")}`} className={s.scCone} />
            <polyline points={Array.from({ length: fYears + 1 }, (_, i) => `${X(lastY + i)},${Y(proj(o.base, i))}`).join(" ")} className={s.scFcMid} />
            <text x={X(fEnd) - 4} y={Y(fcVals.high) - 6} textAnchor="end" className={s.phAxis}>{eur(fcVals.high)}</text>
            <text x={X(fEnd) - 4} y={Y(fcVals.low) + 13} textAnchor="end" className={s.phAxis}>{eur(fcVals.low)}</text>
          </>
        )}
        {line.filter((p) => p.pt).map((p) => (
          <circle key={`${p.year}-${p.pt!.src}`} cx={X(p.year)} cy={Y(p.v)} r={4} className={p.kind === "measured" ? s.phDot : p.kind === "ours" ? s.phDotOurs : s.phDotHollow}>
            <title>{`${p.year}: ${eur(p.v)}/m² · ${p.pt!.note} (${p.pt!.src})`}</title>
          </circle>
        ))}
        {hv && (
          <g pointerEvents="none">
            <line x1={X(hv.year)} x2={X(hv.year)} y1={T} y2={H - B} className={s.scCross} />
            <circle cx={X(hv.year)} cy={Y(hv.v)} r={5.5} className={s.scHoverDot} />
          </g>
        )}
      </svg>
      <div className={s.phLegend}>
        <span className={up ? s.scLgUp : s.scLgDown}>Price per m²</span>
        {rent && <span className={s.scLgRent}>Price + rent collected</span>}
        {fcVals && <span className={s.scLgFc}>Our scenarios, cautious to strong</span>}
        {single ? <span className={s.phLgO}>Our listings, today</span> : <><span className={s.phLgM}>Measured</span>
        <span className={s.phLgA}>Agency or crowd quote</span></>}
      </div>
      {fcVals && o && (
        <p className={s.scFcNote}>
          <b>To {fEnd}, in euros:</b> cautious {eur(fcVals.low)} ({pctS(o.low, 0)} a year), middle {eur(fcVals.base)} ({pctS(o.base, 0)}), strong {eur(fcVals.high)} ({pctS(o.high, 0)}).
          {single && <> No reliable price history exists here, so there is no past rate to carry forward.</>}
          {span > 0 && <> If the {Math.round(first.year)}–{last.year} rate of {pctS(cagr, 1)} a year simply carried on: {eur(proj(cagr, fYears))}. Past rates rarely repeat.</>}
        </p>
      )}
      {cur.note && <p className={s.note}>{cur.note}</p>}
      {note && <p className={s.note}>{note}</p>}
      <details className={s.scSrc}>
        <summary>Sources for each point ({all.length})</summary>
        <ol className={s.phSrc}>
          {all.map((p) => (
            <li key={`${p.year}-${p.pt!.src}`}>
              <b>{p.year}</b> {eur(p.v)}/m² · {p.pt!.note} <a href={p.pt!.url} target="_blank" rel="noopener noreferrer nofollow">{p.pt!.src} ↗</a>
            </li>
          ))}
        </ol>
      </details>
      <Disclaimer short />
    </figure>
  );
}

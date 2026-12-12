"use client";

import { useEffect, useRef, useState } from "react";
import Disclaimer from "./Disclaimer";
import s from "./property.module.css";

// What a home could be worth in 1 to 20 years, in euros, on three scenarios,
// next to the area's market. Interactive like an investment chart: hover or
// touch the chart for each path's value that year, click it (or a preset) to
// set the horizon, click a scenario to bring it forward, toggle lines in the
// legend, and on the generic example change the price. Our arithmetic on
// sourced history, not a forecast and not advice.
const STEPS = [3, 5, 10, 20];
const MAX_Y = 20;
const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const k = (v: number) => (Math.abs(v) >= 1000 ? `${v < 0 ? "−" : ""}€${(Math.abs(v) / 1000).toFixed(Math.abs(v) >= 100000 ? 0 : 1).replace(/\.0$/, "")}k` : eur(v));
const pct = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v * 100).toFixed(1).replace(/\.0$/, "")} %`;

type Props = {
  priceEur: number;
  buyCosts: number;
  rentNet: number; // measured case, € a year after costs
  growth: { low: number; base: number; high: number; scope: string };
  areaValue?: number | null; // same floor area at the area's middle €/m², today
  areaName?: string;
  title?: string;
  /** The locality's own past yearly rate, offered as a fourth "if the past repeats" path. */
  trend?: { rate: number; from: number; to: number; name: string } | null;
  /** Let the visitor change the price (generic example); costs and rent scale with it. */
  editable?: boolean;
};

type Path = { id: string; name: string; rate: number; cls: string };

export default function ValueSlider({ priceEur, buyCosts, rentNet, growth, areaValue, areaName, title = "What it could be worth", trend, editable }: Props) {
  const [years, setYears] = useState(5);
  const [withRent, setWithRent] = useState(true);
  const [price, setPrice] = useState(priceEur);
  const [focus, setFocus] = useState<string | null>(null);
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  // Draw at the real pixel width so text stays readable and the pointer maps 1:1.
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = price / priceEur;
  const costs = buyCosts * scale;
  const rentY = rentNet * scale;
  const invested = price + costs;
  const tRate = trend ? Math.max(-0.15, Math.min(0.2, trend.rate)) : null;
  const paths: Path[] = [
    { id: "high", name: "Strong", rate: growth.high, cls: s.vsHigh },
    { id: "base", name: "Middle", rate: growth.base, cls: s.vsMid },
    { id: "low", name: "Cautious", rate: growth.low, cls: s.vsLow },
    ...(tRate != null && trend ? [{ id: "trend", name: "If the past repeats", rate: tRate, cls: s.vsTrend }] : []),
  ];
  const calc = (rate: number, y: number) => {
    const value = price * (1 + rate) ** y;
    let rent = 0;
    for (let t = 0; t < y; t++) rent += rentY * (1 + rate) ** t;
    const total = value + (withRent ? rent : 0) - invested;
    const perYear = y > 0 ? Math.max(0.0001, 1 + total / invested) ** (1 / y) - 1 : 0;
    return { value, rent, total, perYear };
  };
  const cards = [paths[2], paths[1], paths[0], ...paths.slice(3)].map((r) => ({ ...r, ...calc(r.rate, years) }));

  // Chart geometry
  const H = W < 520 ? 230 : 290, PL = 46, PR = 16, PT = 14, PB = 28;
  const areaNow = areaValue ? areaValue * scale : null;
  const rates = paths.map((p) => p.rate);
  const top = Math.max(price * (1 + Math.max(...rates)) ** MAX_Y, (areaNow ?? 0) * (1 + growth.base) ** MAX_Y) * 1.04;
  const low = Math.min(price * (1 + Math.min(...rates)) ** MAX_Y, areaNow ?? price, price) * 0.92;
  const X = (y: number) => PL + (y / MAX_Y) * (W - PL - PR);
  const Y = (v: number) => H - PB - ((v - low) / (top - low)) * (H - PT - PB);
  const pts = (start: number, rate: number) => Array.from({ length: MAX_Y + 1 }, (_, y) => `${X(y)},${Y(start * (1 + rate) ** y)}`).join(" ");
  const cone = `${pts(price, growth.high)} ${Array.from({ length: MAX_Y + 1 }, (_, i) => MAX_Y - i).map((y) => `${X(y)},${Y(price * (1 + growth.low) ** y)}`).join(" ")}`;
  const ticks = Array.from({ length: 4 }, (_, i) => low + ((top - low) * (i + 0.5)) / 4);

  const yearAt = (clientX: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return null;
    const x = clientX - r.left;
    return Math.max(0, Math.min(MAX_Y, Math.round(((x - PL) / (W - PL - PR)) * MAX_Y)));
  };
  const hy = hover ?? years;
  const shown = paths.filter((p) => !off[p.id]);
  const dim = (id: string) => (focus && focus !== id ? s.vsDim : "");
  const tipLeft = `${X(hy)}px`;

  return (
    <div className={s.vs}>
      <div className={s.vsHead}>
        <h3 className={s.panelT}>{editable ? `A ${eur(price)} home, ${years} year${years === 1 ? "" : "s"} on` : title}</h3>
        <label className={s.vsToggle}><input type="checkbox" checked={withRent} onChange={(e) => setWithRent(e.target.checked)} /> include holiday-let income (estimated)</label>
      </div>

      {editable && (
        <div className={s.vsSlider}>
          <span>Price</span>
          <input type="range" min={30000} max={400000} step={5000} value={price} onChange={(e) => setPrice(+e.target.value)} aria-label="Home price in euros" aria-valuetext={eur(price)} />
          <b>{k(price)}</b>
          <span className={s.vsTicks}>{[50000, 100000, 200000].map((v) => <button key={v} className={v === price ? s.vsTickOn : ""} onClick={() => setPrice(v)}>{k(v)}</button>)}</span>
        </div>
      )}
      <div className={s.vsSlider}>
        <span>In</span>
        <input type="range" min={1} max={MAX_Y} step={1} value={years} onChange={(e) => setYears(+e.target.value)} aria-label="Years from now" aria-valuetext={`${years} years`} />
        <b>{years} yr</b>
        <span className={s.vsTicks}>{STEPS.map((y) => <button key={y} className={y === years ? s.vsTickOn : ""} onClick={() => setYears(y)}>{y}</button>)}</span>
      </div>

      <div className={`${s.vsCols} ${trend ? s.vsCols4 : ""}`}>
        {cards.map((r) => (
          <button
            type="button"
            key={r.id}
            className={`${s.vsCol} ${r.id === "base" ? s.vsColMid : ""} ${focus === r.id ? s.vsColOn : ""} ${off[r.id] ? s.vsColOff : ""}`}
            onClick={() => { setFocus((f) => (f === r.id ? null : r.id)); setOff((o) => ({ ...o, [r.id]: false })); }}
            aria-pressed={focus === r.id}
          >
            <span className={s.vsName}>{r.name}<small>{pct(r.rate)} a year{r.id === "trend" && trend ? `, ${trend.name} ${trend.from}–${trend.to}` : ""}</small></span>
            <span className={s.vsBig}>{k(r.value)}</span>
            <span className={s.vsSub}>home value in {years} yr</span>
            {withRent && rentY > 0 && <span className={s.vsLine}>+ {k(r.rent)} rent after costs, est.</span>}
            <span className={`${s.vsLine} ${r.total >= 0 ? s.good : s.warn}`}>{r.total >= 0 ? "Gain" : "Loss"} {k(Math.abs(r.total))} · {pct(r.perYear)}/yr</span>
            <span className={s.vsBar} aria-hidden="true">
              <i style={{ width: `${Math.min(100, (r.value / (r.value + (withRent ? r.rent : 0))) * 100)}%` }} />
            </span>
          </button>
        ))}
      </div>

      <div className={s.vsPlot} ref={plotRef}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          className={s.vsChart}
          role="img"
          aria-label={`Value paths over 20 years; ${years} years marked`}
          onPointerMove={(e) => setHover(yearAt(e.clientX))}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => { const y = yearAt(e.clientX); if (y) setYears(y); }}
        >
          {ticks.map((v) => (
            <g key={v}>
              <line x1={PL} x2={W - PR} y1={Y(v)} y2={Y(v)} className={s.vsGrid} />
              <text x={PL - 6} y={Y(v) + 3} textAnchor="end" className={s.vsAxis}>{k(v)}</text>
            </g>
          ))}
          {!off.high && !off.low && <polygon points={cone} className={s.vsCone} />}
          <line x1={PL} x2={W - PR} y1={Y(price)} y2={Y(price)} className={s.vsBase} />
          <line x1={X(years)} x2={X(years)} y1={PT} y2={H - PB} className={s.vsMark} />
          {areaNow && !off.area ? <polyline points={pts(areaNow, growth.base)} className={`${s.vsArea} ${dim("area")}`} /> : null}
          {shown.map((p) => <polyline key={p.id} points={pts(price, p.rate)} className={`${p.cls} ${dim(p.id)} ${focus === p.id ? s.vsFocus : ""}`} />)}
          {hover != null && <line x1={X(hover)} x2={X(hover)} y1={PT} y2={H - PB} className={s.vsHover} />}
          {shown.map((p) => <circle key={p.id} cx={X(hy)} cy={Y(price * (1 + p.rate) ** hy)} r={focus === p.id ? 5 : 3.5} className={`${s.vsDot} ${p.cls} ${dim(p.id)}`} />)}
          {[0, 5, 10, 15, 20].map((y) => <text key={y} x={X(y)} y={H - 8} textAnchor="middle" className={s.vsAxis}>{y === 0 ? "today" : `${y} yr`}</text>)}
          <text x={W - PR} y={Y(price) - 5} textAnchor="end" className={s.vsAxis}>price today {k(price)}</text>
          <rect x={PL} y={PT} width={W - PL - PR} height={H - PT - PB} fill="transparent" style={{ cursor: "crosshair" }} />
        </svg>
        <div className={`${s.vsTip} ${X(hy) > W * 0.62 ? s.vsTipL : ""}`} style={{ left: tipLeft }} aria-live="polite">
          <b>{hy === 0 ? "Today" : `In ${hy} year${hy === 1 ? "" : "s"}`}</b>
          {shown.map((p) => {
            const c = calc(p.rate, hy);
            return (
              <span key={p.id} className={dim(p.id)}>
                <i className={p.cls} />{p.name}<em>{k(c.value)}{withRent && hy > 0 && rentY > 0 ? ` + ${k(c.rent)}` : ""}</em>
              </span>
            );
          })}
          {areaNow && !off.area ? <span><i className={s.vsArea} />{areaName ?? "Area"} market<em>{k(areaNow * (1 + growth.base) ** hy)}</em></span> : null}
          {hover != null && hover > 0 && hover !== years && <small>Click to show {hover} years</small>}
        </div>
      </div>

      <p className={s.vsLegend}>
        {paths.map((p) => (
          <button type="button" key={p.id} className={`${s.vsLg} ${off[p.id] ? s.vsLgOff : ""}`} onClick={() => setOff((o) => ({ ...o, [p.id]: !o[p.id] }))} aria-pressed={!off[p.id]}>
            <i className={p.cls} />{p.name}
          </button>
        ))}
        {areaNow ? (
          <button type="button" className={`${s.vsLg} ${off.area ? s.vsLgOff : ""}`} onClick={() => setOff((o) => ({ ...o, area: !o.area }))} aria-pressed={!off.area}>
            <i className={s.vsArea} />{areaName ?? "Area"} market: same size at the area&apos;s middle price ({k(areaNow)} today)
          </button>
        ) : null}
        <small className={s.vsHint}>Hover or tap the chart for values · click it to set the years · tap a line name to hide it</small>
      </p>
      {areaNow ? (
        <p className={s.note}>
          {price < areaNow
            ? `Bought ${k(areaNow - price)} under the area level: on the middle path the area's homes of this size would be worth ${k(areaNow * (1 + growth.base) ** years)} in ${years} years.`
            : `Asking ${k(price - areaNow)} above the area level: the market would need ${Math.max(1, Math.round(Math.log(price / areaNow) / Math.log(1 + Math.max(0.005, growth.base))))} years of middle growth to catch up.`}
        </p>
      ) : null}
      <p className={s.note}>
        Euros a year for a {growth.scope}: cautious {pct(growth.low)}, middle {pct(growth.base)}, strong {pct(growth.high)}; the shaded band runs from cautious to strong. Built from El Gouna&apos;s developer prices (about +13.6 % a year in euros 2021–25, flat in 2026), Egypt&apos;s national asking-price index (about −32 % in euros 2022–25) and IMF and Fitch inflation outlooks. Buying costs of {eur(costs)} included; rent grows with prices. {trend ? ` "If the past repeats" carries ${trend.name}'s ${trend.from}–${trend.to} rate forward (capped at −15 % and +20 % a year); past rates rarely repeat.` : ""}
      </p>
      <Disclaimer short />
    </div>
  );
}

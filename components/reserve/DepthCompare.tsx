"use client";

// The depths side by side, as in the live picker on Design Your Day: one row
// per promise, a column per depth, the chosen depth lit. Every section starts
// folded and opens on a tap, so the tier is described in full without a wall
// of text. The rows come from the same source as the live picker
// (COMPARE_ROWS), so the checkout always says what the picker says.

import { useState } from "react";
import type { CompareRow } from "@/components/DayConfigurator";
import type { DepthKey } from "@/lib/reserve-depths";
import s from "./DepthCompare.module.css";

const COL: Record<DepthKey, 1 | 2 | 3> = { adventure: 1, original: 2, signature: 3 };

export default function DepthCompare({
  rows,
  cols,
  selected,
  onSelect,
  openFirst = false,
}: {
  rows: CompareRow[];
  /** The depths to show, in order, with the column head (name + price line). */
  cols: { key: DepthKey; title: string; sub: string }[];
  selected: DepthKey;
  onSelect: (k: DepthKey) => void;
  /** Open the first section from the start (the property viewings, when the trip holds homes). */
  openFirst?: boolean;
}) {
  const first = rows[0] && "group" in rows[0] ? rows[0].group : "";
  const [open, setOpen] = useState<Record<string, boolean>>(() => (openFirst && first ? { [first]: true } : {}));
  // rows grouped under their section
  const groups: { name: string; rows: [string, string, string, string][] }[] = [];
  for (const r of rows) {
    if ("group" in r) groups.push({ name: r.group, rows: [] });
    else groups[groups.length - 1]?.rows.push(r);
  }
  const tmpl = { gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` };
  const mark = (v: string) => (v === "✓" ? s.yes : v === "–" ? s.no : v.startsWith("✓") ? s.yesTxt : s.txt);

  return (
    <div className={s.wrap} role="table" aria-label="How the depths compare">
      {/* the column heads: tap one to choose that depth */}
      <div className={s.head} role="row">
        <span className={s.corner} role="columnheader">
          Compare
        </span>
        <div className={s.cols} style={tmpl}>
          {cols.map((c) => (
            <span key={c.key} role="columnheader">
              <button
                type="button"
                className={`${s.colBtn} ${selected === c.key ? s.colOn : ""}`}
                aria-pressed={selected === c.key}
                onClick={() => onSelect(c.key)}
              >
                <b>{c.title}</b>
                <small>{selected === c.key ? `✓ ${c.sub}` : c.sub}</small>
              </button>
            </span>
          ))}
        </div>
      </div>

      {groups.map((g) => {
        const isOpen = !!open[g.name];
        const id = `cmp-${g.name.replace(/\W+/g, "-").toLowerCase()}`;
        return (
          <div key={g.name} className={s.group} role="rowgroup">
            <button
              type="button"
              className={s.groupBtn}
              aria-expanded={isOpen}
              aria-controls={id}
              onClick={() => setOpen((o) => ({ ...o, [g.name]: !o[g.name] }))}
            >
              <span>{g.name}</span>
              <span className={s.fold}>{isOpen ? "Hide −" : `Show ${g.rows.length} +`}</span>
            </button>
            {isOpen && (
              <div id={id}>
                {g.rows.map((r) => (
                  <div key={r[0]} className={s.row} role="row">
                    <span className={s.rowLabel} role="rowheader">
                      {r[0]}
                    </span>
                    <div className={s.cells} style={tmpl}>
                      {cols.map((c) => {
                        const v = r[COL[c.key]];
                        return (
                          <span
                            key={c.key}
                            role="cell"
                            className={`${s.cell} ${mark(v)} ${selected === c.key ? s.cellOn : ""}`}
                          >
                            {v === "–" ? <span aria-label="Not included">–</span> : v === "✓" ? <span aria-label="Included">✓</span> : v}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

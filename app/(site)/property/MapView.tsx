"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COAST, type Listing } from "@/lib/dev-property";
import s from "./property.module.css";

// A small slippy map on OpenStreetMap tiles, no library (the site's CSP only
// allows its own scripts). Zoomed out: one bubble per area with the count and
// the typical price. Zoomed in: a price pin per listing. Listings without an
// exact address sit near their area's centre, and the legend says so.

const TILE = 256;
const proj = (lat: number, lng: number, z: number) => {
  const n = TILE * 2 ** z;
  const r = (lat * Math.PI) / 180;
  return { x: ((lng + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
};
const unproj = (x: number, y: number, z: number) => {
  const n = TILE * 2 ** z;
  const lng = (x / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI;
  return { lat, lng };
};
const hash = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// Where an exact pin may sit: the Hurghada coast, Marsa Alam, Luxor and Aswan.
const BOXES: [number, number, number, number][] = [[26.5, 27.6, 33.5, 34.2], [24.9, 25.7, 34.5, 35.0], [25.5, 25.85, 32.45, 32.8], [23.9, 24.35, 32.75, 33.0]];
export function pointOf(l: Listing): [number, number, boolean] | null {
  if (l.lat && l.lng && BOXES.some(([a, b, c, d]) => l.lat! > a && l.lat! < b && l.lng! > c && l.lng! < d)) return [l.lat, l.lng, true];
  const c = COAST.find((x) => x.name === l.area);
  if (!c) return null;
  const h = hash(l.id);
  return [c.lat + ((h & 0xff) / 255 - 0.5) * 0.014, c.lng + (((h >> 8) & 0xff) / 255 - 0.5) * 0.014, false];
}
const tone = (l: Listing) => (l.delta == null ? "n" : l.delta < -0.05 ? "g" : l.delta > 0.1 ? "w" : "n");
const short = (v: number) => (v >= 1e6 ? `€${(v / 1e6).toFixed(1)}m` : `€${Math.round(v / 1000)}k`);

export default function MapView({ items, onPick }: { items: Listing[]; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [z, setZ] = useState(10);
  const [center, setCenter] = useState({ lat: 27.12, lng: 33.84 });
  const drag = useRef<{ x: number; y: number; c: { x: number; y: number }; moved: boolean } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pts = useMemo(() => items.flatMap((l) => {
    const p = pointOf(l);
    return p ? [{ l, p }] : [];
  }), [items]);
  const unplaced = items.length - pts.length;

  // Fit the results when they change.
  useEffect(() => {
    if (!pts.length) return;
    const lats = pts.map((x) => x.p[0]), lngs = pts.map((x) => x.p[1]);
    const [a, b, c, d] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
    let zz = 15;
    while (zz > 5) {
      const p1 = proj(b, c, zz), p2 = proj(a, d, zz);
      if (p2.x - p1.x < size.w - 80 && p2.y - p1.y < size.h - 80) break;
      zz--;
    }
    setZ(zz);
    setCenter({ lat: (a + b) / 2, lng: (c + d) / 2 });
  }, [pts, size.w, size.h]);

  const cp = proj(center.lat, center.lng, z);
  const ox = cp.x - size.w / 2, oy = cp.y - size.h / 2;

  const tiles: { key: string; src: string; left: number; top: number }[] = [];
  const max = 2 ** z;
  for (let tx = Math.floor(ox / TILE); tx <= Math.floor((ox + size.w) / TILE); tx++)
    for (let ty = Math.floor(oy / TILE); ty <= Math.floor((oy + size.h) / TILE); ty++) {
      if (ty < 0 || ty >= max) continue;
      const sub = "abc"[(tx + ty) % 3];
      tiles.push({ key: `${z}/${tx}/${ty}`, src: `https://${sub}.tile.openstreetmap.org/${z}/${((tx % max) + max) % max}/${ty}.png`, left: tx * TILE - ox, top: ty * TILE - oy });
    }

  const clustered = z < 13;
  // Screen-space grid clustering, recomputed per zoom.
  const bubbles = useMemo(() => {
    if (!clustered) return [];
    const cell = 78;
    const m = new Map<string, { xs: number; ys: number; ls: Listing[] }>();
    for (const { l, p } of pts) {
      const q = proj(p[0], p[1], z);
      const key = `${Math.floor(q.x / cell)}:${Math.floor(q.y / cell)}`;
      const g = m.get(key) ?? { xs: 0, ys: 0, ls: [] };
      g.xs += q.x; g.ys += q.y; g.ls.push(l);
      m.set(key, g);
    }
    return [...m.entries()].map(([key, g]) => {
      const prices = g.ls.map((l) => l.priceEur).sort((a, b) => a - b);
      const x = g.xs / g.ls.length, y = g.ys / g.ls.length;
      return { key, n: g.ls.length, med: prices[Math.floor(prices.length / 2)], x, y, at: unproj(x, y, z) };
    });
  }, [pts, clustered, z]);

  const visiblePins = clustered
    ? []
    : pts
        .map(({ l, p }) => ({ l, exact: p[2], ...proj(p[0], p[1], z) }))
        .filter((q) => q.x > ox - 40 && q.x < ox + size.w + 40 && q.y > oy - 20 && q.y < oy + size.h + 20)
        .slice(0, 400);

  const zoomTo = (nz: number, at?: { lat: number; lng: number }) => {
    const zz = Math.max(6, Math.min(17, nz));
    if (at) setCenter(at);
    setZ(zz);
  };

  return (
    <div className={s.mapWrap}>
      <div
        ref={box}
        className={s.map}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, c: cp, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x, dy = e.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
          setCenter(unproj(d.c.x - dx, d.c.y - dy, z));
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
        onDoubleClick={(e) => {
          const r = box.current!.getBoundingClientRect();
          zoomTo(z + 1, unproj(ox + e.clientX - r.left, oy + e.clientY - r.top, z));
        }}
      >
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={t.key} src={t.src} alt="" draggable={false} className={s.tile} style={{ left: t.left, top: t.top }} />
        ))}
        {bubbles.map((b) => {
          const q = { x: b.x, y: b.y };
          const r = Math.min(34, 17 + Math.sqrt(b.n) * 1.3);
          return (
            <button
              key={b.key}
              className={s.bubble}
              style={{ left: q.x - ox, top: q.y - oy, width: r * 2, height: r * 2 }}
              onClick={() => !drag.current?.moved && zoomTo(z + 2, b.at)}
              title={`${b.n} listings, typical ${short(b.med)}`}
            >
              <strong>{b.n}</strong>
              <span>{short(b.med)}</span>
            </button>
          );
        })}
        {visiblePins.map((q) => (
          <button
            key={q.l.id}
            className={`${s.pin} ${s[`pin_${tone(q.l)}`]} ${q.exact ? "" : s.pinApprox}`}
            style={{ left: q.x - ox, top: q.y - oy }}
            onClick={() => !drag.current?.moved && onPick(q.l.id)}
            title={`${q.l.area}${q.l.compound ? " · " + q.l.compound : ""}`}
          >
            {short(q.l.priceEur)}
          </button>
        ))}
        <div className={s.zoom}>
          <button onClick={() => zoomTo(z + 1)} aria-label="Zoom in">+</button>
          <button onClick={() => zoomTo(z - 1)} aria-label="Zoom out">−</button>
        </div>
        <span className={s.attrib}>© OpenStreetMap contributors</span>
      </div>
      <p className={s.mapNote}>
        {clustered ? (
          <>Each bubble: how many listings, and the typical asking price. Tap to zoom in.</>
        ) : (
          <>
            <span className={`${s.pin} ${s.pin_g} ${s.pinStatic}`}>below</span>
            <span className={`${s.pin} ${s.pin_n} ${s.pinStatic}`}>in line</span>
            <span className={`${s.pin} ${s.pin_w} ${s.pinStatic}`}>above</span> the area&apos;s €/m². Faded pins have no exact address and sit near their area&apos;s centre.
            {visiblePins.length >= 400 ? " Showing 400 here; zoom in for the rest." : ""}
          </>
        )}
        {unplaced > 0 && <> {unplaced} listing{unplaced === 1 ? " has" : "s have"} no area or address, so {unplaced === 1 ? "it isn't" : "they aren't"} on the map.</>}
      </p>
    </div>
  );
}

"use client";

import s from "./property.module.css";

// A fixed little map (OpenStreetMap tiles) with one pin, for the listing detail.
const TILE = 256;
const proj = (lat: number, lng: number, z: number) => {
  const n = TILE * 2 ** z;
  const r = (lat * Math.PI) / 180;
  return { x: ((lng + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
};

export default function MiniMap({ lat, lng, z = 15, approx }: { lat: number; lng: number; z?: number; approx?: boolean }) {
  const W = 720, H = 240;
  const c = proj(lat, lng, z);
  const ox = c.x - W / 2, oy = c.y - H / 2;
  const tiles = [];
  for (let tx = Math.floor(ox / TILE); tx <= Math.floor((ox + W) / TILE); tx++)
    for (let ty = Math.floor(oy / TILE); ty <= Math.floor((oy + H) / TILE); ty++)
      tiles.push({ k: `${tx}-${ty}`, src: `https://${"abc"[(tx + ty) % 3]}.tile.openstreetmap.org/${z}/${tx}/${ty}.png`, left: tx * TILE - ox, top: ty * TILE - oy });
  return (
    <div className={s.mini}>
      <div className={s.miniIn} style={{ width: W, height: H }}>
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={t.k} src={t.src} alt="" className={s.tile} style={{ left: t.left, top: t.top }} />
        ))}
        {approx ? <span className={s.miniArea} /> : <span className={s.miniPin} />}
      </div>
      <span className={s.attrib}>© OpenStreetMap</span>
    </div>
  );
}

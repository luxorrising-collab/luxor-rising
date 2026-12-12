"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { listingHref, statsOf, gradeOf, type Listing, type Media, type Nearby } from "@/lib/dev-property";
import { Grade } from "./StatSheet";
import { AddToViewing } from "./ViewingUI";
import s from "./property.module.css";

// The upper end of the market, one home per slide. Autoplays, pauses on hover
// or focus, and holds still for people who ask for reduced motion.
const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const dist = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);
const area = (l: Listing) => (l.area.startsWith("Hurghada (") ? "Hurghada" : l.area);
const title = (l: Listing) => {
  const t = l.type === "studio" || l.bedrooms === 0 ? "Studio" : `${l.bedrooms != null ? `${l.bedrooms}-bed ` : ""}${l.type === "other" ? "home" : l.type}`;
  return t[0].toUpperCase() + t.slice(1);
};

export default function PremiumShow({ items, media, nearby, ranks = {} }: { items: Listing[]; media: Record<string, Media>; nearby: Record<string, Nearby>; ranks?: Record<string, number> }) {
  const [i, setI] = useState(0);
  const [photo, setPhoto] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;
  const go = useCallback((to: number) => {
    setI(((to % n) + n) % n);
    setPhoto(0);
  }, [n]);
  const still = useRef(false);
  useEffect(() => {
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  useEffect(() => {
    if (paused || still.current || n < 2) return;
    const t = setTimeout(() => go(i + 1), 8000);
    return () => clearTimeout(t);
  }, [i, paused, go, n]);
  if (!n) return null;

  return (
    <div className={s.ps} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} aria-roledescription="carousel" aria-label="Luxor Rising Selection">
      <div className={s.psStage}>
        {items.map((l, k) => {
          const photos = media[l.id]?.photos ?? [];
          const near = nearby[l.id];
          const st = statsOf(l, near, photos.length > 0);
          const g = gradeOf(st);
          const known = st.filter((x) => x.value != null && x.key !== "data");
          const strong = known.filter((x) => x.value! >= 75).sort((a, b) => b.value! - a.value!).slice(0, 2).map((x) => x.label.toLowerCase());
          const beach = near?.beach?.m ?? l.distanceToBeachM;
          const on = k === i;
          const main = photos[on ? photo % Math.max(1, photos.length) : 0];
          return (
            <article key={l.id} className={`${s.slide} ${on ? s.slideOn : ""}`} aria-hidden={!on} aria-label={`${k + 1} of ${n}`}>
              <div className={s.slideMedia}>
                {main && <span key={main.file} className={s.slidePic} style={{ backgroundImage: `url('${main.file}')` }} />}
                <span className={s.slideCredit}>Real photo · from the listing on {main?.sourceName ?? l.sources[0]?.name}</span>
                {photos.length > 1 && (
                  <div className={s.slideThumbs}>
                    {photos.slice(0, 4).map((p, j) => (
                      <button key={p.file} className={j === photo % photos.length ? s.thumbOn : ""} style={{ backgroundImage: `url('${p.file}')` }} onClick={() => setPhoto(j)} aria-label={`Photo ${j + 1}`} tabIndex={on ? 0 : -1} />
                    ))}
                  </div>
                )}
              </div>
              <div className={s.slideInfo}>
                <p className={s.slideKicker}>★ Selection {k + 1} of {n}{ranks[l.id] ? ` · #${ranks[l.id]} on the coast` : ""} · {area(l)}{l.compound ? ` · ${l.compound}` : ""}</p>
                <h3 className={s.slideTitle}>{title(l)}{l.sizeM2 ? `, ${l.sizeM2} m²` : ""}</h3>
                <p className={s.slidePrice}>{eur(l.priceEur)} {l.eurM2 && <span>{eur(l.eurM2)}/m²</span>}</p>
                {l.delta != null && l.bench && (
                  <p className={s.slideVs}>
                    {Math.abs(l.delta) < 0.05 ? "About the usual price" : l.delta < 0 ? `${Math.round(-l.delta * 100)} % below nearby` : `${Math.round(l.delta * 100)} % above nearby`} · usual here {eur(l.bench.median)}/m²
                  </p>
                )}
                <dl className={s.slideFacts}>
                  <div><dt>Bedrooms</dt><dd>{l.type === "studio" || l.bedrooms === 0 ? "Studio" : l.bedrooms ?? "–"}</dd></div>
                  <div><dt>To the beach</dt><dd>{beach != null ? dist(beach) : "–"}</dd></div>
                  <div><dt>Status</dt><dd>{l.status === "ready" ? "Ready" : l.status === "off-plan" ? `Off-plan${l.deliveryYear ? ` ${l.deliveryYear}` : ""}` : l.status ? "Building" : "–"}</dd></div>
                  <div><dt>View</dt><dd>{l.view ? l.view[0].toUpperCase() + l.view.slice(1) : "–"}</dd></div>
                </dl>
                <p className={s.slideGrade}>
                  <Grade letter={g.letter} overall={g.overall} size="md" />
                  <span><b>Value Score {g.overall} · {g.band}</b>{strong.length ? ` · Strong: ${strong.join(", ")}` : ""}</span>
                </p>
                <div className={s.slideCta}>
                  <a href={listingHref(l)} className="btn btn-primary" tabIndex={on ? 0 : -1}>View home →</a>
                  <AddToViewing pick={{ id: l.id, title: `${title(l)}, ${area(l)}`, href: listingHref(l), area: area(l), priceEur: l.priceEur, img: photos[0]?.file }} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className={s.psBar}>
        <span className={s.psCount}>{String(i + 1).padStart(2, "0")} <i>/ {String(n).padStart(2, "0")}</i></span>
        <div className={s.psDots}>
          {items.map((l, k) => (
            <button key={l.id} className={k === i ? s.dotOn : ""} onClick={() => go(k)} aria-label={`Show home ${k + 1}`}>
              <span style={k === i && !paused ? { animationDuration: "8s" } : undefined} />
            </button>
          ))}
        </div>
        <div className={s.fsNav}>
          <button onClick={() => go(i - 1)} aria-label="Previous home">←</button>
          <button onClick={() => go(i + 1)} aria-label="Next home">→</button>
        </div>
      </div>
    </div>
  );
}

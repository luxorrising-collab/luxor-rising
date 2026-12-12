"use client";

import { useEffect, useState } from "react";
import { PLACE_GUIDE, type GuidePoint, type GuideSrc } from "@/lib/dev-property-place-guide";
import s from "./property.module.css";

// "Know the place before you buy": one tab per place under the Why cards.
// Every tab stays in the page (hidden, not removed) so search engines read
// all of it; the cards' "More about" links open a tab via #guide-<id>.
const Src = ({ src }: { src?: GuideSrc }) =>
  src ? (
    <a className={s.pgSrc} href={src.url} {...(src.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}>
      {src.name} {src.url.startsWith("http") ? "↗" : "↓"}
    </a>
  ) : null;

function Points({ items }: { items: GuidePoint[] }) {
  return (
    <ul className={s.pgList}>
      {items.map((x) => (
        <li key={x.t}>
          <b>{x.t}</b>
          <span>{x.d} <Src src={x.src} /></span>
        </li>
      ))}
    </ul>
  );
}

export default function PlaceGuidePanel({ places }: { places: { id: string; name: string }[] }) {
  const list = places.filter((p) => PLACE_GUIDE[p.id]);
  const [cur, setCur] = useState(list[0]?.id ?? "");
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#guide-(.+)$/);
      if (m && PLACE_GUIDE[m[1]]) {
        setCur(m[1]);
        document.getElementById("guide")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  if (!list.length) return null;
  return (
    <div className={s.pg} id="guide">
      <div className={s.pgHead}>
        <p className={s.eyebrow}>Know the place before you buy</p>
        <div className={s.pgTabs} role="tablist" aria-label="Places">
          {list.map((p) => (
            <button key={p.id} type="button" role="tab" id={`guide-tab-${p.id}`} aria-selected={cur === p.id} aria-controls={`guide-${p.id}`} className={cur === p.id ? s.pgTabOn : s.pgTab} onClick={() => setCur(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
      {list.map((p) => {
        const g = PLACE_GUIDE[p.id];
        return (
          <section key={p.id} id={`guide-${p.id}`} role="tabpanel" aria-labelledby={`guide-tab-${p.id}`} hidden={cur !== p.id} className={s.pgPanel}>
            <h3 className={s.pgT}>Why {p.name}</h3>
            <p className={s.pgLead}>{g.unique}</p>
            <div className={s.pgGrid}>
              <div className={s.pgCol}>
                <h4 className={s.pgH}>What draws people</h4>
                <Points items={g.draws} />
              </div>
              <div className={`${s.pgCol} ${s.pgPrice}`}>
                <h4 className={s.pgH}>Prices and where they could go</h4>
                <p>{g.prices.text}</p>
                <p className={s.pgOut}>{g.prices.outlook}</p>
                <p className={s.pgSrcs}>Sources: {g.prices.src.map((x, i) => <span key={x.url}>{i ? " · " : ""}<Src src={x} /></span>)}</p>
              </div>
              <div className={s.pgCol}>
                <h4 className={s.pgH}>Living there as a foreign owner</h4>
                <Points items={g.life} />
              </div>
            </div>
            {g.bays && (
              <div className={s.pgBays}>
                <h4 className={s.pgH}>The bays and towns along the coast</h4>
                <ul className={s.pgBayList}>
                  {g.bays.map((x) => (
                    <li key={x.t}><b>{x.t}</b><span>{x.d} <Src src={x.src} /></span></li>
                  ))}
                </ul>
              </div>
            )}
            <div className={s.pgWatch}>
              <h4 className={s.pgH}>Watch</h4>
              <Points items={g.watch} />
            </div>
          </section>
        );
      })}
    </div>
  );
}

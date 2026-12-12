"use client";

import { useEffect, useState } from "react";
import { PROJECT } from "@/lib/dev-property-content";
import { PROPERTY_BASE } from "@/lib/dev-property";
import { AddToViewing } from "./ViewingUI";
import s from "./property.module.css";

// Our own project, in the hero's language: a big Ken Burns picture with the
// ten concept visualisations underneath, and the deal on the right.
export const PROJECT_PICK = { id: `project:${PROJECT.slug}`, title: PROJECT.name, href: `${PROPERTY_BASE}/${PROJECT.slug}`, area: "Luxor", priceEur: null, img: PROJECT.shots[0].file };

export default function ProjectShow({ compact = false }: { compact?: boolean }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = PROJECT.shots.length;
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, paused, n]);
  const shot = PROJECT.shots[i];

  return (
    <div className={s.pj} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <div className={s.pjMedia}>
        <div className={s.pjStage}>
          {PROJECT.shots.map((x, k) => (
            <div key={x.file} className={`${s.pjPic} ${k === i ? s.pjPicOn : ""}`} style={{ backgroundImage: `url('${x.file}')` }} role="img" aria-label={`${x.title}: ${x.text}`} aria-hidden={k !== i} />
          ))}
          <span className={s.pjAi}>Concept visualisation · AI</span>
          <div className={s.pjCap}>
            <b>{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {shot.title}</b>
            <span>{shot.text}</span>
          </div>
          <button className={`${s.fsNav} ${s.pjPrev}`} onClick={() => setI((i + n - 1) % n)} aria-label="Previous picture">‹</button>
          <button className={`${s.fsNav} ${s.pjNext}`} onClick={() => setI((i + 1) % n)} aria-label="Next picture">›</button>
        </div>
        <div className={s.pjThumbs} role="tablist" aria-label="Project pictures">
          {PROJECT.shots.map((x, k) => (
            <button key={x.file} role="tab" aria-selected={k === i} className={k === i ? s.pjThumbOn : ""} style={{ backgroundImage: `url('${x.file}')` }} onClick={() => setI(k)} aria-label={x.title} />
          ))}
        </div>
      </div>

      <div className={s.pjInfo}>
        <p className={s.eyebrow}>{PROJECT.tag}</p>
        <h3 className={s.pjTitle}>{PROJECT.name}</h3>
        <p className={s.pjLine}>{PROJECT.line}</p>
        <dl className={s.pjFacts}>
          <div><dt>Where</dt><dd>{PROJECT.place}</dd></div>
          <div><dt>Homes</dt><dd>{PROJECT.homes}</dd></div>
          <div><dt>Status</dt><dd>{PROJECT.status}</dd></div>
          <div><dt>Price</dt><dd>On enquiry, open to talk</dd></div>
        </dl>
        <ul className={s.pjPerks}>
          {PROJECT.perks.slice(0, compact ? 3 : 4).map((p) => (
            <li key={p.t}><b>{p.t}.</b> {p.d}</li>
          ))}
        </ul>
        <div className={s.pjCta}>
          <AddToViewing pick={PROJECT_PICK} size="lg" />
          <a className={s.heroTextLink} href={`${PROPERTY_BASE}/${PROJECT.slug}`}>The whole project →</a>
        </div>
        <p className={s.note}>{PROJECT.label}</p>
      </div>
    </div>
  );
}

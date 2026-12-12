"use client";

import { useState } from "react";
import Link from "next/link";
import type { Scene } from "@/lib/destination-guide";
import s from "./destination.module.css";

// A day in three scenes, like stills from a film: the scene in focus widens
// and shows its text; on phones they stack, each fully shown.
export default function DayReel({ scenes }: { scenes: Scene[] }) {
  const [on, setOn] = useState(0);
  return (
    <div className={s.reel}>
      {scenes.map((sc, i) => (
        <article
          key={sc.time}
          className={`${s.scene} ${on === i ? s.sceneOn : ""}`}
          onMouseEnter={() => setOn(i)}
          onFocus={() => setOn(i)}
          tabIndex={0}
          aria-label={`${sc.label}, ${sc.time}: ${sc.title}`}
        >
          {sc.video ? (
            <video className={s.media} src={sc.video} poster={sc.img} autoPlay muted loop playsInline preload="metadata" aria-hidden />
          ) : (
            <span className={`${s.media} ${s.ken}`} style={{ backgroundImage: `url('${sc.img}')` }} role="img" aria-label={sc.alt} />
          )}
          <span className={s.shade} aria-hidden />
          <div className={s.sceneText}>
            <p className={s.sceneWhen}>
              <time>{sc.time}</time> · {sc.label}
            </p>
            <h3 className={s.sceneT}>{sc.title}</h3>
            <p className={s.sceneP}>{sc.text}</p>
            {sc.picks.length > 0 && (
              <ul className={s.picks}>
                {sc.picks.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href}>{p.t} →</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

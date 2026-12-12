"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { Point, Src } from "@/lib/destination-guide";
import s from "./destination.module.css";

// "Know the place": one tab per theme. Every tab stays in the page (hidden,
// not removed) so search engines read all of it; #guide-<id> opens a tab.
export type KnowTab = { id: string; label: string; title: string; lead?: string; points?: Point[]; body?: ReactNode };

export function SrcLink({ src }: { src?: Src }) {
  if (!src) return null;
  const ext = src.url.startsWith("http");
  return (
    <a className={s.src} href={src.url} {...(ext ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}>
      {src.name} {ext ? "↗" : "→"}
    </a>
  );
}

export default function KnowPlace({ eyebrow, tabs }: { eyebrow: string; tabs: KnowTab[] }) {
  const [cur, setCur] = useState(tabs[0]?.id ?? "");
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#guide-(.+)$/);
      if (m && tabs.some((t) => t.id === m[1])) setCur(m[1]);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [tabs]);
  if (!tabs.length) return null;
  return (
    <div className={s.kp}>
      <div className={s.kpHead}>
        <p className={s.eyebrow}>{eyebrow}</p>
        <div className={s.kpTabs} role="tablist" aria-label={eyebrow}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`guide-tab-${t.id}`}
              aria-selected={cur === t.id}
              aria-controls={`guide-${t.id}`}
              className={cur === t.id ? s.kpTabOn : s.kpTab}
              onClick={() => setCur(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tabs.map((t) => (
        <section
          key={t.id}
          id={`guide-${t.id}`}
          role="tabpanel"
          aria-labelledby={`guide-tab-${t.id}`}
          hidden={cur !== t.id}
          className={s.kpPanel}
        >
          <h3 className={s.kpT}>{t.title}</h3>
          {t.lead && <p className={s.kpLead}>{t.lead}</p>}
          {t.points && (
            <ul className={s.kpList}>
              {t.points.map((p) => (
                <li key={p.t}>
                  <b>{p.t}</b>
                  <span>
                    {p.d} <SrcLink src={p.src} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          {t.body}
        </section>
      ))}
    </div>
  );
}

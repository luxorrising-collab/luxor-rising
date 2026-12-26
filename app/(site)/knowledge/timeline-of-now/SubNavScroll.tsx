"use client";

import { useEffect, useRef, type ReactNode } from "react";

// The section tabs scroll sideways on phones; this brings the current tab into
// view on load (centred when it can be) and shows a soft fade on whichever edge
// still has more tabs to reveal.
export default function SubNavScroll({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (on && el.scrollWidth > el.clientWidth) {
      const a = on.getBoundingClientRect(), b = el.getBoundingClientRect();
      el.scrollTo({ left: Math.max(0, el.scrollLeft + a.left - b.left - (b.width - a.width) / 2), behavior: "instant" });
    }
    const edges = () => {
      el.dataset.left = el.scrollLeft > 4 ? "1" : "";
      el.dataset.right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4 ? "1" : "";
    };
    edges();
    el.addEventListener("scroll", edges, { passive: true });
    window.addEventListener("resize", edges);
    return () => { el.removeEventListener("scroll", edges); window.removeEventListener("resize", edges); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}

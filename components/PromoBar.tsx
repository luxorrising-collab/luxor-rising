"use client";

// The slim Christmas 1+1 bar at the very top of every page (above the fixed
// header, which it pushes down while it is on screen, then scrolls away so the
// sticky headers below behave exactly as before). The offer itself — dates,
// and the price rule — lives in lib/promo.ts; the layout only renders this
// while the offer runs, and the bar hides itself the moment it ends, when the
// guest dismisses it (for the rest of the day), and on /dev.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./PromoBar.module.css";
import { CHRISTMAS, PROMO_BAR_ID, PROMO_DISMISS_KEY, isPromoActive, promoDayStamp, promoRemaining } from "@/lib/promo";

const pad = (n: number) => String(n).padStart(2, "0");

/** A small five-pointed gold star. */
export function PromoStar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="13" height="13" aria-hidden focusable="false">
      <path
        d="M12 1.8l2.6 6.6 7.1.4-5.5 4.5 1.8 6.9L12 16.4l-6 3.8 1.8-6.9L2.3 8.8l7.1-.4z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function PromoBar() {
  const pathname = usePathname() || "";
  const ref = useRef<HTMLDivElement>(null);
  // the countdown only after mount: the server can't know the visitor's "now"
  const [left, setLeft] = useState<ReturnType<typeof promoRemaining> | null>(null);
  const [off, setOff] = useState(false);
  const shown = !off && !pathname.startsWith("/dev");

  useEffect(() => {
    let id = 0;
    const tick = () => {
      const r = promoRemaining();
      setLeft(r);
      if (r.ms <= 0) {
        setOff(true);
        window.clearInterval(id);
      }
    };
    // first check just after mount (dismissed today, or the offer already over)
    const first = window.setTimeout(() => {
      let dismissed = false;
      try {
        dismissed = localStorage.getItem(PROMO_DISMISS_KEY) === promoDayStamp();
      } catch {}
      if (dismissed || !isPromoActive()) {
        setOff(true);
        return;
      }
      tick();
      id = window.setInterval(tick, 15_000);
    }, 0);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  // Keep the fixed header just under the bar while the bar is on screen.
  useEffect(() => {
    const h = document.documentElement;
    if (!shown) {
      h.setAttribute("data-promo", "off");
      h.style.removeProperty("--promo-offset");
      return;
    }
    h.removeAttribute("data-promo");
    let raf = 0;
    const set = () => {
      raf = 0;
      const b = ref.current;
      h.style.setProperty("--promo-offset", `${b ? Math.max(0, b.offsetHeight - window.scrollY) : 0}px`);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
      h.style.removeProperty("--promo-offset");
    };
  }, [shown]);

  if (!shown) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(PROMO_DISMISS_KEY, promoDayStamp());
    } catch {}
    setOff(true);
  };

  const ends = left
    ? left.days > 0
      ? `${left.days}d ${pad(left.hours)}h ${pad(left.minutes)}m`
      : `${pad(left.hours)}h ${pad(left.minutes)}m`
    : null;

  return (
    <div id={PROMO_BAR_ID} ref={ref} className={styles.bar} role="region" aria-label={CHRISTMAS.label}>
      <div className={styles.inner}>
        <Link href="/concierge-day#design" className={styles.link}>
          <PromoStar className={styles.star} />
          <span className={styles.label}>
            <span className={styles.xwide}>Christmas </span>1+1
          </span>
          <span className={styles.sep} aria-hidden>
            ·
          </span>
          <span className={styles.line}>
            <span className={styles.wide}>Two travel for the price of one on every Luxor day. {CHRISTMAS.travelLine}</span>
            <span className={styles.narrow}>Two for the price of one</span>
          </span>
          <span className={`${styles.sep} ${styles.wide}`} aria-hidden>
            ·
          </span>
          <span className={styles.ends}>
            {ends ? (
              <>
                <span className={styles.wide}>ends in </span>
                <time dateTime={CHRISTMAS.endsAt} className={styles.clock}>
                  {ends}
                </time>
              </>
            ) : (
              <span className={styles.wide}>until {CHRISTMAS.endsLabel}</span>
            )}
          </span>
          <span className={styles.cta}>
            Design your day <span aria-hidden>→</span>
          </span>
        </Link>
        <button type="button" className={styles.close} onClick={dismiss} aria-label="Hide the Christmas offer for today">
          ×
        </button>
      </div>
      {/* a fine garland along the lower edge: gold string, red and gold pennants */}
      <svg className={styles.garland} width="100%" height="7" aria-hidden focusable="false">
        <defs>
          <pattern id="lr-garland" width="36" height="7" patternUnits="userSpaceOnUse">
            <path d="M0 1 Q9 4.2 18 1 Q27 4.2 36 1" fill="none" stroke="var(--color-gold)" strokeWidth="0.8" opacity="0.85" />
            <path d="M6.6 2.4 L9 6.8 L11.4 2.4 Z" fill="var(--color-festive)" />
            <path d="M24.8 2.4 L27 6 L29.2 2.4 Z" fill="var(--color-gold)" opacity="0.9" />
          </pattern>
        </defs>
        <rect width="100%" height="7" fill="url(#lr-garland)" />
      </svg>
    </div>
  );
}

"use client";

// The small "1+1 Christmas" mark beside a day price, and the one-line note for
// the guests step. Both read lib/promo.ts at render — exactly as the prices
// beside them do (lib/pricing-math.ts) — so the badge and the 1+1 price always
// appear, and disappear after the offer ends, together.

import styles from "./PromoBadge.module.css";
import { CHRISTMAS, isPromoActive } from "@/lib/promo";

const TITLE = `${CHRISTMAS.label}: two travel for the price of one on every Luxor day booked by ${CHRISTMAS.endsLabel}, whenever you travel. A third and fourth guest as usual.`;

function Star() {
  return (
    <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden focusable="false" className={styles.star}>
      <path d="M12 1.8l2.6 6.6 7.1.4-5.5 4.5 1.8 6.9L12 16.4l-6 3.8 1.8-6.9L2.3 8.8l7.1-.4z" fill="currentColor" />
    </svg>
  );
}

/** "✦ 1+1 Christmas" — `dark` for use on a photo or a dark panel. */
export default function PromoBadge({ dark = false, className }: { dark?: boolean; className?: string }) {
  if (!isPromoActive()) return null;
  return (
    <span className={`${styles.badge} ${dark ? styles.dark : ""} ${className ?? ""}`} title={TITLE}>
      <Star />
      1+1 Christmas
    </span>
  );
}

/** The guests-step line: the second guest is on us until the offer ends. */
export function PromoGuestNote({ className }: { className?: string }) {
  if (!isPromoActive()) return null;
  return (
    <p className={`${styles.note} ${className ?? ""}`}>
      <Star />
      <span>
        <b>{CHRISTMAS.label}:</b> the second guest is on us when you book by {CHRISTMAS.endsLabel}, so two travel for the
        price of one, whenever you travel. A third and fourth guest as usual.
      </span>
    </p>
  );
}

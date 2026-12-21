"use client";

// The Christmas 1+1 offer inside the reservation: a ribbon right after the
// guest count on "Who's coming" (the site bar keeps the very top, so the offer
// is never shown twice over the steps), and the corner motif
// on the "How deep should your day go?" cards — a gold star and the red
// garland of the promo bar. Both read lib/promo.ts at render, exactly like the
// prices beside them, so they go away by themselves when the offer ends.

import { CHRISTMAS, isPromoActive } from "@/lib/promo";
import { PromoStar } from "@/components/PromoBar";
import p from "./ReservePromo.module.css";

// The bulbs along the ribbon's garland: alternating red and gold, each with its
// own beat so the string twinkles unevenly, like real lights.
const BULBS = Array.from({ length: 22 }, (_, i) => i);

/** The ribbon after the guest count. `applied`: the price shown already has it. */
export default function ReservePromo({ applied }: { applied: boolean }) {
  if (!isPromoActive()) return null;
  return (
    <div className={p.ribbon} role="note" aria-label={CHRISTMAS.label}>
      <div className={p.inner}>
        <span className={p.starWrap} aria-hidden>
          <PromoStar className={p.star} />
        </span>
        <span className={p.label}>{CHRISTMAS.label}</span>
        <span className={p.line}>
          Two travel for the price of one on every Luxor day. Book by {CHRISTMAS.endsLabel}, travel any time.{" "}
          <span className={p.sub}>A third and fourth guest as usual.</span>
        </span>
        <span className={`${p.state} ${applied ? p.stateOn : ""}`}>
          {applied ? "✓ In your price" : "Add a second guest"}
        </span>
      </div>
      <div className={p.garland} aria-hidden>
        <svg className={p.string} width="100%" height="10" preserveAspectRatio="none" focusable="false">
          <defs>
            <pattern id="lr-rsv-garland" width="48" height="10" patternUnits="userSpaceOnUse">
              <path d="M0 2 Q12 8 24 2 Q36 8 48 2" fill="none" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="10" fill="url(#lr-rsv-garland)" />
        </svg>
        <span className={p.bulbs}>
          {BULBS.map((i) => (
            <span
              key={i}
              className={`${p.bulb} ${i % 2 ? p.bulbGold : p.bulbRed}`}
              style={{ animationDelay: `${((i * 0.37) % 2.2).toFixed(2)}s`, animationDuration: `${1.6 + (i % 3) * 0.45}s` }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

/** The corner of a depth card: the red garland swagged across it, a few
 *  bulbs, and the gold star. Decorative only (no pointer events, no text). */
export function PromoCorner() {
  if (!isPromoActive()) return null;
  return (
    <span className={p.corner} aria-hidden>
      <svg viewBox="0 0 72 72" width="100%" height="100%" focusable="false">
        {/* the garland: a red swag from the top edge down to the right edge */}
        <path d="M14 0 Q30 30 72 40" fill="none" stroke="var(--color-festive)" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M14 0 Q30 30 72 40" fill="none" stroke="#c4574b" strokeWidth="1.2" strokeDasharray="1.5 4" strokeLinecap="round" />
        <path d="M24 0 Q36 20 72 26" fill="none" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.85" />
        <circle className={`${p.cBulb} ${p.cb1}`} cx="22" cy="14" r="2.4" fill="var(--color-gold)" />
        <circle className={`${p.cBulb} ${p.cb2}`} cx="35" cy="26" r="2.4" fill="#f2d79a" />
        <circle className={`${p.cBulb} ${p.cb3}`} cx="52" cy="34.5" r="2.4" fill="var(--color-gold)" />
        <g className={p.cStar}>
          <path
            transform="translate(44 3) scale(0.95)"
            d="M12 1.8l2.6 6.6 7.1.4-5.5 4.5 1.8 6.9L12 16.4l-6 3.8 1.8-6.9L2.3 8.8l7.1-.4z"
            fill="var(--color-gold)"
            stroke="#fff6dc"
            strokeWidth="0.8"
          />
        </g>
      </svg>
    </span>
  );
}

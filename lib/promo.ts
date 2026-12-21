// The one place a site-wide offer is defined. Pricing (lib/pricing-math.ts),
// the server quote that Stripe charges (lib/quote.ts → /api/checkout), the
// promo bar, the "1+1" badges and the terms all read it from here, so the price
// shown and the price charged always agree — and everything reverts by itself
// the moment `endsAt` passes, in the browser and on the server alike.
//
// To change the end date: edit `endsAt` below (an ISO time with its offset;
// +01:00 is Bratislava in winter). To end it early, set it to a past time.
// No imports, no side effects: safe in client and server code.

export type Promo = {
  /** Stored on the Stripe session (metadata.promo) for bookings it applied to. */
  id: string;
  label: string;
  /** Inclusive end of the offer, ISO 8601 with offset. */
  endsAt: string;
  /** The second guest adds nothing to a Luxor day (guests 3–4 as usual). */
  secondGuestOnUs: boolean;
  /** The end date as the copy says it ("31 December"). */
  endsLabel: string;
  /** The offer is decided by the day of booking, not the day of travel: book
   *  by the end date, travel on any date you choose. */
  travelLine: string;
};

export const CHRISTMAS: Promo = {
  id: "xmas-2026",
  label: "Christmas 1+1",
  endsAt: "2026-12-31T23:59:59+01:00",
  secondGuestOnUs: true,
  endsLabel: "31 December",
  travelLine: "Book now, travel any time.",
};

/** The end, in epoch ms. */
export const PROMO_ENDS_MS = Date.parse(CHRISTMAS.endsAt);

const ms = (now?: Date | number) => (now == null ? Date.now() : typeof now === "number" ? now : now.getTime());

/** True while the Christmas offer runs. */
export function isPromoActive(now?: Date | number): boolean {
  return ms(now) <= PROMO_ENDS_MS;
}

/** The running offer, or null once it has ended. */
export function activePromo(now?: Date | number): Promo | null {
  return isPromoActive(now) ? CHRISTMAS : null;
}

/** True when the second guest of a party adds nothing to a Luxor day's price. */
export function secondGuestOnUs(now?: Date | number): boolean {
  return CHRISTMAS.secondGuestOnUs && isPromoActive(now);
}

/** The promo a booking of `guests` on a Luxor day actually benefits from (for
 *  the Stripe metadata), or null. */
export function promoFor(guests: number, now?: Date | number): Promo | null {
  return guests >= 2 && secondGuestOnUs(now) ? CHRISTMAS : null;
}

/** Time left, for the countdown (all zero once ended). */
export function promoRemaining(now?: Date | number) {
  const left = Math.max(0, PROMO_ENDS_MS - ms(now));
  return {
    ms: left,
    days: Math.floor(left / 86_400_000),
    hours: Math.floor((left % 86_400_000) / 3_600_000),
    minutes: Math.floor((left % 3_600_000) / 60_000),
  };
}

// ── The promo bar: dismissed for the rest of the day, per offer ──
export const PROMO_DISMISS_KEY = "lr-promo-dismissed";
/** The bar's element id (read by the boot script). */
export const PROMO_BAR_ID = "lr-promo";
/** The local day, as stored when the bar is dismissed. */
export function promoDayStamp(d = new Date()): string {
  return `${CHRISTMAS.id}:${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** A tiny script run as the page is parsed, right after the bar: it hides the
 *  bar before first paint when the offer has ended (a cached page), the guest
 *  dismissed it today, or on /dev — and otherwise shifts the fixed header down
 *  by the bar's height, so nothing jumps or overlaps. Mirrors PromoBar's logic. */
export function promoBootScript(barId: string): string {
  return `(function(){try{var h=document.documentElement,t=new Date(),k=${JSON.stringify(PROMO_DISMISS_KEY)},s=${JSON.stringify(CHRISTMAS.id)}+":"+t.getFullYear()+"-"+(t.getMonth()+1)+"-"+t.getDate();if(Date.now()>${PROMO_ENDS_MS}||localStorage.getItem(k)===s||location.pathname.indexOf("/dev")===0){h.setAttribute("data-promo","off");return}var b=document.getElementById(${JSON.stringify(barId)});if(b)h.style.setProperty("--promo-offset",Math.max(0,b.offsetHeight-window.scrollY)+"px")}catch(e){}})();`;
}

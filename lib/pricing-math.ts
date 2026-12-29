// Pure pricing math — the SINGLE definition of how a price is computed, shared
// by the browser builders (DayConfigurator / ExperienceConfigurator) and the
// server-side authoritative quote (lib/quote.ts). Keeping both sides on these
// exact functions is what stops the displayed price and the charged price from
// ever drifting apart. No side effects; the only import is the offer calendar
// (lib/promo.ts), so a running offer reaches every price, shown and charged.

import { secondGuestOnUs } from "./promo";

export type VolumeDiscountTier = { minDays: number; discountPercent: number };
export type GroupSupplementTier = { minGuests: number; extraPerDay: number };
export type ExpSupplementTier = { minGuests: number; extraPerGuest: number };

/** Flat premium for the optional private photographer/videographer add-on. */
export const PHOTO_PRO = 190;

/** Concierge day: per-day party supplement summed across the tiers up to g.
 *  While the Christmas 1+1 offer runs (lib/promo.ts), the second guest's tier
 *  is skipped: one or two guests pay the one-guest price. */
export function extraPerDay(g: number, groupSupplement: GroupSupplementTier[], now?: Date | number): number {
  const skipSecond = secondGuestOnUs(now);
  let s = 0;
  for (let i = 2; i <= g; i++) {
    if (i === 2 && skipSecond) continue;
    const tier = tierFor(groupSupplement, i);
    if (tier) s += tier.extraPerDay;
  }
  return s;
}

/** The tier for guest i: its own, or — for a guest past the last tier set (the
 *  fifth, when the table stops at four) — the last tier below it, so every extra
 *  guest adds the same step. */
function tierFor<T extends { minGuests: number }>(tiers: T[], i: number): T | undefined {
  const own = tiers.find((t) => t.minGuests === i);
  if (own || !tiers.length) return own;
  const last = tiers.reduce((b, t) => (t.minGuests > b.minGuests ? t : b));
  return last.minGuests >= 2 && i > last.minGuests ? last : undefined;
}

/** Largest volume discount whose day threshold is met (0 if none). */
export function discountForDays(d: number, volumeDiscount: VolumeDiscountTier[]): number {
  let best: VolumeDiscountTier | null = null;
  for (const t of volumeDiscount) {
    if (d >= t.minDays && (!best || t.minDays > best.minDays)) best = t;
  }
  return best ? best.discountPercent : 0;
}

/** Full concierge-day price (euros) for d days and g guests. */
export function dayTotal(
  d: number,
  g: number,
  dayRate: number,
  volumeDiscount: VolumeDiscountTier[],
  groupSupplement: GroupSupplementTier[],
  /** The moment to price at (defaults to now) — decides whether an offer runs. */
  now?: Date | number,
): number {
  const discount = discountForDays(d, volumeDiscount);
  // The multi-day discount applies to the whole day price (rate + supplement).
  const perDay = dayRate + extraPerDay(g, groupSupplement, now);
  return Math.round(perDay * d * (1 - discount / 100));
}

/** Adventure Light (concierge only): priced on the same rule as the concierge
 *  day — each extra guest adds +20% of the day rate, and each extra day takes
 *  10% off the whole total. (Entries & experiences are still paid locally.) */
export const LIGHT_DAY_RATE = 330;

/** Original — the full sightseeing day: everything under our bar included
 *  (the inexpensive temples & tombs, a private felucca, a desert trip, all
 *  entries). Priced like the concierge day (group supplement + volume discount)
 *  but at a lower base rate than Signature. */
export const ORIGINAL_DAY_RATE = 450;
/** +20% of the base rate per extra guest; -10% off the total per extra day. */
export const GUEST_STEP = 0.2;
export const DAY_DISCOUNT_STEP = 0.1;
export function lightTotal(
  d: number,
  g: number,
  lightDayRate: number,
  /** The shared multi-day discount table (pricing rules). When given, Adventure
   *  takes exactly the same % off per stage as Signature and Original. */
  volumeDiscount?: VolumeDiscountTier[],
  /** The moment to price at (defaults to now) — decides whether an offer runs. */
  now?: Date | number,
): number {
  // Christmas 1+1 (lib/promo.ts): the second guest adds nothing while it runs.
  const charged = Math.max(0, g - 1 - (g >= 2 && secondGuestOnUs(now) ? 1 : 0));
  const guestMult = 1 + GUEST_STEP * charged;
  const dayDiscount =
    volumeDiscount && volumeDiscount.length ? discountForDays(d, volumeDiscount) / 100 : DAY_DISCOUNT_STEP * (d - 1);
  return Math.round(lightDayRate * guestMult * d * (1 - dayDiscount));
}

/** Single experience: per-guest supplement summed across the tiers up to g. */
export function expExtra(g: number, groupSupplement: ExpSupplementTier[]): number {
  let s = 0;
  for (let i = 2; i <= g; i++) {
    const tier = tierFor(groupSupplement, i);
    if (tier) s += tier.extraPerGuest;
  }
  return s;
}

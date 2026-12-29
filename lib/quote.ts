import { isRedSeaStandalone } from "./red-sea";
import { reader } from "@/lib/keystatic-reader";
import { getFinalPriceMap } from "@/lib/pricing";
import {
  dayTotal,
  expExtra,
  lightTotal,
  LIGHT_DAY_RATE,
  ORIGINAL_DAY_RATE,
  PHOTO_PRO,
  type VolumeDiscountTier,
  type GroupSupplementTier,
  type ExpSupplementTier,
} from "@/lib/pricing-math";
import { singleTotal } from "@/lib/single-experience";
import { promoFor } from "@/lib/promo";
import { MAX_ONLINE_GUESTS } from "@/lib/group-size";

// Authoritative, SERVER-SIDE price for a booking. The checkout route charges
// this — never a figure sent by the browser — so the price cannot be tampered
// with. It rebuilds the total from the same Keystatic data and the same math
// the product pages use, so the amount charged always equals the amount shown.

export type QuoteInput = {
  slug: string;
  guests: number;
  photo?: boolean; // concierge photographer add-on
  hurg?: boolean; // Hurghada ⇄ Luxor crossing add-on
  seaTransfer?: boolean; // end-to-end concierge transfer (Marsa Alam / Hurghada), Design-Your-Day only
  /** Book this experience alone: half the day price of the lowest day that includes it. */
  single?: boolean;
  /** The depth a single experience is booked at (defaults to the lowest). */
  singleDepth?: "Adventure" | "Original" | "Signature";
  /** Price at this moment instead of now (tests); decides whether an offer runs. */
  now?: Date | number;
};

export type Quote = {
  /** Full price of the booking, in euro-cents. */
  totalCents: number;
  /** Deposit percentage from the pricing rules (for the "pay a deposit" path). */
  depositPercent: number;
  /** The offer (lib/promo.ts) this price includes, if any, e.g. "xmas-2026". */
  promoId?: string;
  /** The number of guests this price is for (the request is clamped to the
   *  product's range). The checkout refuses a booking whose guests differ, so
   *  six guests can never be charged as five. */
  guests: number;
};

const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.round(n)));

const CROSSING_SLUG = "hurghada-to-luxor-crossing";
const CROSSING_FALLBACK = 675;
const SEA_TRANSFER_SLUG = "concierge-sea-transfer";
const SEA_TRANSFER_FALLBACK = 290;

/** Returns the authoritative quote, or null if the slug isn't a live, bookable
 *  product (unknown, inactive, or enquiry-only) — the caller then rejects. */
export async function quoteBooking(input: QuoteInput): Promise<Quote | null> {
  const [pricingRules, priceMap] = await Promise.all([
    reader.singletons.pricingRules.read(),
    getFinalPriceMap(),
  ]);
  const depositPercent = pricingRules?.depositPercent ?? 50;
  const crossing = priceMap.get(CROSSING_SLUG) ?? CROSSING_FALLBACK;
  // One moment for the whole quote, so an offer is either in or out, never half.
  const now = input.now ?? Date.now();

  // ── Concierge day: slug encodes the day count, e.g. concierge-day-3d ──
  const conc = /^concierge-day-(\d+)d$/.exec(input.slug);
  if (conc) {
    const days = clamp(Number(conc[1]), 1, 5);
    const guests = clamp(input.guests, 1, MAX_ONLINE_GUESTS);
    const dayRate = pricingRules?.dayRate ?? 800;
    const volumeDiscount: VolumeDiscountTier[] = (pricingRules?.volumeDiscount ?? []).map((t) => ({
      minDays: t.minDays ?? 0,
      discountPercent: t.discountPercent ?? 0,
    }));
    const groupSupplement: GroupSupplementTier[] = (pricingRules?.groupSupplement ?? []).map((t) => ({
      minGuests: t.minGuests ?? 0,
      extraPerDay: t.extraPerDay ?? 0,
    }));
    let total = dayTotal(days, guests, dayRate, volumeDiscount, groupSupplement, now);
    if (input.photo) total += PHOTO_PRO;
    if (input.hurg) total += crossing;
    if (input.seaTransfer) total += priceMap.get(SEA_TRANSFER_SLUG) ?? SEA_TRANSFER_FALLBACK;
    return { totalCents: Math.round(total) * 100, depositPercent, promoId: promoFor(guests, now)?.id, guests };
  }

  // ── Original: the full sightseeing day — priced on the SAME rule as the
  //    concierge day (per-guest supplement up, multi-day discount down), just at
  //    a lower base rate, e.g. concierge-original-2d ──
  const orig = /^concierge-original-(\d+)d$/.exec(input.slug);
  if (orig) {
    const days = clamp(Number(orig[1]), 1, 5);
    const guests = clamp(input.guests, 1, MAX_ONLINE_GUESTS);
    const volumeDiscount: VolumeDiscountTier[] = (pricingRules?.volumeDiscount ?? []).map((t) => ({
      minDays: t.minDays ?? 0,
      discountPercent: t.discountPercent ?? 0,
    }));
    const groupSupplement: GroupSupplementTier[] = (pricingRules?.groupSupplement ?? []).map((t) => ({
      minGuests: t.minGuests ?? 0,
      extraPerDay: t.extraPerDay ?? 0,
    }));
    let total = dayTotal(days, guests, ORIGINAL_DAY_RATE, volumeDiscount, groupSupplement, now);
    if (input.photo) total += PHOTO_PRO;
    if (input.seaTransfer) total += priceMap.get(SEA_TRANSFER_SLUG) ?? SEA_TRANSFER_FALLBACK;
    return { totalCents: Math.round(total) * 100, depositPercent, promoId: promoFor(guests, now)?.id, guests };
  }

  // ── Adventure Light: concierge only, flat per day, e.g. concierge-light-2d ──
  const light = /^concierge-light-(\d+)d$/.exec(input.slug);
  if (light) {
    const days = clamp(Number(light[1]), 1, 5);
    const guests = clamp(input.guests, 1, MAX_ONLINE_GUESTS);
    const volumeDiscount: VolumeDiscountTier[] = (pricingRules?.volumeDiscount ?? []).map((t) => ({
      minDays: t.minDays ?? 0,
      discountPercent: t.discountPercent ?? 0,
    }));
    let total = lightTotal(days, guests, pricingRules?.lightDayRate ?? LIGHT_DAY_RATE, volumeDiscount, now);
    if (input.photo) total += PHOTO_PRO;
    if (input.seaTransfer) total += priceMap.get(SEA_TRANSFER_SLUG) ?? SEA_TRANSFER_FALLBACK;
    return { totalCents: Math.round(total) * 100, depositPercent, promoId: promoFor(guests, now)?.id, guests };
  }

  // ── Single experience: read the live catalogue entry ──
  const entry = await reader.collections.experiences.read(input.slug);
  if (!entry || !entry.isActive || entry.bookingType === "enquiry") return null;

  // Booked alone from Design Your Day: half the 1-day price of the depth chosen.
  if (input.single) {
    const groupSupplement: GroupSupplementTier[] = (pricingRules?.groupSupplement ?? []).map((t) => ({
      minGuests: t.minGuests ?? 0,
      extraPerDay: t.extraPerDay ?? 0,
    }));
    const half = singleTotal(input.slug, input.guests, {
      lightDayRate: pricingRules?.lightDayRate ?? LIGHT_DAY_RATE,
      dayRate: pricingRules?.dayRate ?? 800,
      groupSupplement,
      now,
    }, input.singleDepth);
    if (half == null) return null;
    let total = half;
    if (input.photo) total += PHOTO_PRO;
    if (input.seaTransfer) total += priceMap.get(SEA_TRANSFER_SLUG) ?? SEA_TRANSFER_FALLBACK;
    return { totalCents: Math.round(total) * 100, depositPercent, promoId: promoFor(clamp(input.guests, 1, MAX_ONLINE_GUESTS), now)?.id, guests: clamp(input.guests, 1, MAX_ONLINE_GUESTS) };
  }

  const base = priceMap.get(input.slug) ?? entry.basePrice ?? 0;
  if (base <= 0) return null; // no sellable price → not bookable via Stripe

  const maxGuests = entry.maxGuests ?? MAX_ONLINE_GUESTS;
  const guests = clamp(input.guests, 1, maxGuests);
  const supplement: ExpSupplementTier[] = (entry.groupSupplement ?? []).map((t) => ({
    minGuests: t.minGuests ?? 0,
    extraPerGuest: t.extraPerGuest ?? 0,
  }));
  let total = base + expExtra(guests, supplement);

  // The crossing add-on is only offered on non-Red-Sea experiences (and never on
  // the crossing itself) — decided here, server-side, from the product itself.
  const isRedSea = isRedSeaStandalone(input.slug);
  if (input.hurg && !isRedSea) total += crossing;
  // End-to-end concierge transfer (Marsa Alam / Hurghada) — the €290 bundled
  // upsell, same product as Design Your Day, offered on non-Red-Sea experiences.
  if (input.seaTransfer && !isRedSea) total += priceMap.get(SEA_TRANSFER_SLUG) ?? SEA_TRANSFER_FALLBACK;

  return { totalCents: Math.round(total) * 100, depositPercent, guests };
}

// A single experience, booked on its own: half the 1-day price of the day it is
// booked at, for the same number of guests. The guest can take it deeper: any
// day from the lowest that includes it up to Signature (Medinet Habu alone is
// half an Adventure day, or half a Signature day for the deeper experience).
// Shared by the cards, the reservation flow and the server quote, so the price
// a guest sees is the price charged. Isomorphic: no server-only imports.

import { experienceFrom } from "@/lib/experience-cards";
import { wholeDayCount } from "@/lib/day-plan";
import { SIGNATURE_DAYS } from "@/lib/signature-days";
import {
  dayTotal,
  lightTotal,
  LIGHT_DAY_RATE,
  ORIGINAL_DAY_RATE,
  type GroupSupplementTier,
} from "@/lib/pricing-math";
import { MAX_ONLINE_GUESTS } from "@/lib/group-size";

export type SingleTier = "Adventure" | "Original" | "Signature";
export type SingleRules = {
  lightDayRate?: number;
  dayRate?: number;
  groupSupplement: GroupSupplementTier[];
  /** The moment to price at (defaults to now): a running offer (lib/promo.ts) applies. */
  now?: Date | number;
};

const ORDER: SingleTier[] = ["Adventure", "Original", "Signature"];

// Not sold alone: transfers, and the places a day's drive away (Aswan, the
// temple road south, the coast). Those, the four whole Signature days and the
// trips of several days go straight to the reservation as a day instead. A
// one-day experience that is its own day (El Quseir, Dendera & Abydos…) is
// sold alone at the full 1-day price of its depth: the same price as the day. Signature-only experiences that are not a
// whole day (the desert safari, the sailing lesson…) are sold alone at half the
// Signature day.
const NOT_SINGLE = new Set([
  "hurghada-to-luxor-crossing",
  "private-airport-pickup",
  "philae-temple-aswan",
  "unfinished-obelisk-nubian-museum",
  "elephantine-island-satet-aswan",
  "nubian-village-aswan-boat",
  "tombs-of-the-nobles-aswan-st-simeon",
  "esna-temple-ceiling",
  "el-kab-nekhbet",
  "edfu-temple-of-horus",
  "kom-ombo-temple",
  "giftun-island-private-boat",
  "abu-dabbab-turtles-marsa-alam",
  "hurghada-museum-souq-evening",
  "horse-ride-beach-hurghada",
  "coast-road-trip-egypt",
]);

/** The lowest day an experience can be booked alone at, or null when it is
 *  only booked as part of a day (transfers, far-off places, the Signature
 *  days, trips of several days). */
export function singleTier(slug: string): SingleTier | null {
  const whole = wholeDayCount(slug);
  if (NOT_SINGLE.has(slug) || whole > 1 || (whole === 1 && SIGNATURE_DAYS.has(slug))) return null;
  return experienceFrom(slug).tier;
}

/** True for an experience booked alone that is a whole day on its own: it is
 *  charged the full 1-day price, and there is no "rest of the day" to add. */
export function isWholeSingle(slug: string): boolean {
  return wholeDayCount(slug) === 1 && singleTier(slug) !== null;
}

/** The depths an experience can be booked alone at, lowest first. */
export function singleDepths(slug: string): SingleTier[] {
  const low = singleTier(slug);
  return low ? ORDER.slice(ORDER.indexOf(low)) : [];
}

/** Total for booking one experience alone at a depth, in whole euros (null if
 *  it isn't sold alone, or not at that depth). Depth defaults to the lowest. */
export function singleTotal(slug: string, guests: number, rules: SingleRules, depth?: SingleTier): number | null {
  const ok = singleDepths(slug);
  const tier = depth ?? ok[0];
  if (!tier || !ok.includes(tier)) return null;
  const g = Math.max(1, Math.min(MAX_ONLINE_GUESTS, Math.round(guests)));
  const day =
    tier === "Adventure"
      ? lightTotal(1, g, rules.lightDayRate ?? LIGHT_DAY_RATE, undefined, rules.now)
      : dayTotal(1, g, tier === "Original" ? ORIGINAL_DAY_RATE : (rules.dayRate ?? 800), [], rules.groupSupplement, rules.now);
  // a whole day on its own is the day; anything else is half of it
  return isWholeSingle(slug) ? Math.round(day) : Math.round(day / 2);
}

/** The "from" price of a single experience (one guest, lowest depth), or null. */
export function singleFrom(slug: string, rules: SingleRules): number | null {
  return singleTotal(slug, 1, rules);
}

/** Where a card's "book" action goes: alone, or straight into a day. */
export function reserveHref(slug: string): string {
  if (singleTier(slug)) return `/concierge-day/reserve?single=${slug}`;
  // A whole day built around a feeling (Reset Your Age…) is taken at any
  // depth: the checkout opens on the choice of the three.
  if (SIGNATURE_DAYS.has(slug)) return `/concierge-day/reserve?pick=${slug}`;
  const { tier } = experienceFrom(slug);
  const depth = tier === "Adventure" ? "adventure" : tier === "Original" ? "original" : "signature";
  return `/concierge-day/reserve?depth=${depth}&pick=${slug}`;
}

// Experiences that are an activity rather than a visit to a site (no entry
// ticket, no Egyptologist at the stones): their single copy speaks of the
// experience, not the temple.
const ACTIVITY = new Set([
  "felucca-sunset-sail",
  "banana-island-felucca",
  "nile-dinner-cruise",
  "sailing-lesson-nile",
  "private-desert-safari",
  "desert-astronomy-night",
  "camel-bedouin-breakfast",
  "hot-air-balloon-luxor",
  "horse-ride-luxor-west-bank",
  "luxor-by-night",
  "reality-hunting",
]);
/** True for a temple, tomb or site visit; false for an activity (a sail, the desert…). */
export function isSiteVisit(slug: string): boolean {
  return !ACTIVITY.has(slug);
}

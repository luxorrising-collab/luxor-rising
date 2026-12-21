// One summary of an order, read the same way by every email that follows a
// booking (the guest's confirmation, the owners' notification, Ahmed's brief):
// what was booked (a day of N days, or one experience on its own), at which
// depth, the whole Signature days in it and what each already holds, and each
// experience marked the way the guest saw it in the checkout. Built on the
// server from the validated booking (slug, picks, single depth), never from
// text the browser sent. Isomorphic: no server-only imports.

import { experienceFrom } from "@/lib/experience-cards";
import { isWholeSingle } from "@/lib/single-experience";
import { SIGNATURE_DAYS, SIGNATURE_DAY_HOLDS } from "@/lib/signature-days";
import { viewingFromPreferences } from "@/lib/booking-mode";

export type OrderTier = "signature" | "original" | "adventure";
export const TIER_LABEL: Record<OrderTier, string> = { adventure: "Adventure", original: "Original", signature: "Signature" };

export type OrderSummary = {
  kind: "day" | "single" | "product";
  tier?: OrderTier;
  /** Days of a Design Your Day booking (1 for a single experience). */
  days?: number;
  /** One line: "Initiation to Power · 2-day Signature" / "Medinet Habu · on its own · Original". */
  title: string;
  /** The whole Signature days in the order, each with what it already holds. */
  wholeDays: { slug: string; name: string; holds: string[] }[];
  /** Every experience, marked: "Medinet Habu — part of The Ancient Journey". */
  experiences: string[];
  /** A single experience that is a whole day on its own (collected at the hotel). */
  wholeAlone: boolean;
  /** The single experience, if that is what was booked. */
  single?: { slug: string; name: string };
  /** Homes to view in the order (lib/booking-mode): after a whole Signature
   *  day, on the day(s) that follow it ("Day 2"); otherwise the viewings lead. */
  viewing?: { homes: number; after: boolean; dayLabel?: string };
};

type Pick = { slug: string; name: string };

const TIER_FROM_SLUG: Record<string, OrderTier> = { day: "signature", original: "original", light: "adventure" };
const tierFromLabel = (s?: string): OrderTier | undefined =>
  s === "Adventure" ? "adventure" : s === "Original" ? "original" : s === "Signature" ? "signature" : undefined;

export function summarizeOrder(o: {
  slug: string;
  productName: string;
  picks: Pick[];
  single?: boolean;
  singleDepth?: string;
  /** Every experience name by slug (the day catalogue), for what a whole day holds. */
  names?: Record<string, string>;
  /** The booking's preferences line (carries the homes to view). */
  preferences?: string;
}): OrderSummary {
  const day = o.slug.match(/^concierge-(day|original|light)-(\d+)d$/);
  const nameOf = new Map(o.picks.map((p) => [p.slug, p.name]));

  // one experience on its own
  if (o.single) {
    const tier = tierFromLabel(o.singleDepth) ?? tierFromLabel(experienceFrom(o.slug).tier ?? undefined);
    const name = nameOf.get(o.slug) ?? o.productName.split(" · ")[0];
    return {
      kind: "single",
      tier,
      days: 1,
      title: `${name} · on its own${tier ? ` · ${TIER_LABEL[tier]}` : ""}`,
      wholeDays: [],
      experiences: [name],
      wholeAlone: isWholeSingle(o.slug),
      single: { slug: o.slug, name },
    };
  }

  // anything that isn't Design Your Day (a classic product page booking)
  if (!day) {
    return { kind: "product", title: o.productName, wholeDays: [], experiences: o.picks.map((p) => p.name), wholeAlone: false };
  }

  const tier = TIER_FROM_SLUG[day[1]];
  const days = parseInt(day[2], 10) || 1;
  const whole = o.picks.filter((p) => SIGNATURE_DAYS.has(p.slug));
  const wholeDays = whole.map((w) => ({
    slug: w.slug,
    name: w.name,
    holds: (SIGNATURE_DAY_HOLDS[w.slug] ?? []).map((s) => nameOf.get(s) ?? o.names?.[s] ?? "").filter(Boolean),
  }));
  const experiences = o.picks.map((p) => {
    // taken at any depth since 2026-12: say the depth the guest chose
    if (SIGNATURE_DAYS.has(p.slug)) return `${p.name} — a whole ${TIER_LABEL[tier]} day`;
    const holder = whole.find((w) => SIGNATURE_DAY_HOLDS[w.slug]?.includes(p.slug));
    if (holder) return `${p.name} — part of ${holder.name}`;
    if (experienceFrom(p.slug).tier === "Signature") return `${p.name} — Signature only`;
    return p.name;
  });
  const names = whole.map((w) => w.name);
  const named = names.length > 1 ? `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}` : (names[0] ?? "");
  // homes to view: after a whole Signature day they take the day(s) after it
  const v = viewingFromPreferences(o.preferences);
  const after = !!(v && named && v.daysAfter);
  const first = after ? Math.max(1, days - (v!.daysAfter ?? 1) + 1) : 0;
  const viewing = v
    ? { homes: v.homes, after, dayLabel: after ? (first >= days ? `Day ${days}` : `Days ${first}–${days}`) : undefined }
    : undefined;
  return {
    kind: "day",
    tier,
    days,
    // a whole Signature day is the product (lib/booking-mode): its name leads,
    // the depth says how deep it goes — "Reset Your Age · 2-day Signature";
    // a viewing after it follows the name — "Reset Your Age + property viewing · 2-day Signature"
    title: named
      ? `${named}${after ? " + property viewing" : ""} · ${days}-day ${TIER_LABEL[tier]}`
      : `${days}-day ${TIER_LABEL[tier]}${viewing ? ` · property viewing (${viewing.homes})` : ""}`,
    wholeDays,
    experiences,
    wholeAlone: false,
    viewing,
  };
}

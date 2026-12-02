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

export type OrderTier = "signature" | "original" | "adventure";
export const TIER_LABEL: Record<OrderTier, string> = { adventure: "Adventure", original: "Original", signature: "Signature" };

export type OrderSummary = {
  kind: "day" | "single" | "product";
  tier?: OrderTier;
  /** Days of a Design Your Day booking (1 for a single experience). */
  days?: number;
  /** One line: "2-day Signature · Initiation to Power" / "Medinet Habu · on its own · Original". */
  title: string;
  /** The whole Signature days in the order, each with what it already holds. */
  wholeDays: { slug: string; name: string; holds: string[] }[];
  /** Every experience, marked: "Medinet Habu — part of The Ancient Journey". */
  experiences: string[];
  /** A single experience that is a whole day on its own (collected at the hotel). */
  wholeAlone: boolean;
  /** The single experience, if that is what was booked. */
  single?: { slug: string; name: string };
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
    if (SIGNATURE_DAYS.has(p.slug)) return `${p.name} — a whole Signature day`;
    const holder = whole.find((w) => SIGNATURE_DAY_HOLDS[w.slug]?.includes(p.slug));
    if (holder) return `${p.name} — part of ${holder.name}`;
    if (experienceFrom(p.slug).tier === "Signature") return `${p.name} — Signature only`;
    return p.name;
  });
  const names = whole.map((w) => w.name);
  const named = names.length > 1 ? `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}` : (names[0] ?? "");
  return {
    kind: "day",
    tier,
    days,
    title: `${days}-day ${TIER_LABEL[tier]}${named ? ` · ${named}` : ""}`,
    wholeDays,
    experiences,
    wholeAlone: false,
  };
}

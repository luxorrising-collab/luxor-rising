// Who leads a booking that holds both an experience and homes to view. The one
// place the rule lives; read by the reservation flow (its headings, copy,
// included list, day bar, order name and the preferences sent to
// /api/checkout) and by the order summary behind every email.
//
// Priority, never a block:
//  · A whole Signature day (Reset Your Age…) in the day LEADS. Homes on the
//    viewing list join the same order as extra days after it: Day 1… the
//    Signature day, then "Property viewing · N homes" on the next day(s). The
//    days are priced as any Design Your Day (same depth, same supplement, same
//    offer), so the server quote matches by the day count alone.
//  · Homes with no Signature day make a viewing trip: the viewings lead (any
//    other picks fill the days around them).
//  · A single experience booked on its own never carries homes.
// Isomorphic: no imports beyond the Signature day list.

import { SIGNATURE_DAYS } from "@/lib/signature-days";

export type BookingLead = "experience" | "viewing";

export type BookingPlan = {
  /** What the copy leads with. */
  lead: BookingLead;
  /** The homes are part of this order. */
  withHomes: boolean;
  /** The homes come after a Signature day, as extra day(s) of the same order. */
  viewingAfter: boolean;
};

export function bookingPlan(o: {
  /** Homes on the viewing list. */
  homes: number;
  /** Every experience slug in the basket (and the link's pick). */
  picks: string[];
  /** Booking one experience on its own. */
  single?: boolean;
}): BookingPlan {
  const withHomes = !o.single && o.homes > 0;
  const signature = !o.single && o.picks.some((s) => SIGNATURE_DAYS.has(s));
  return {
    lead: withHomes && !signature ? "viewing" : "experience",
    withHomes,
    viewingAfter: withHomes && signature,
  };
}

/** The preference line that tells the order (and its emails) a viewing follows
 *  the experience, e.g. "Property viewing: 1 day after Reset Your Age". */
export function viewingAfterLine(days: number, after: string): string {
  return `Property viewing: ${days === 1 ? "1 day" : `${days} days`} after ${after}`;
}

/** Reads the viewing back from the preferences (the order emails): the homes
 *  ("Homes to view: id, id") and, when it follows an experience, its days. */
export function viewingFromPreferences(preferences?: string): { homes: number; daysAfter?: number } | null {
  if (!preferences) return null;
  const ids = /Homes to view: ([^·]+)/.exec(preferences)?.[1];
  const homes = ids ? ids.split(",").map((x) => x.trim()).filter(Boolean).length : 0;
  if (!homes) return null;
  const after = /Property viewing: (\d+) days? after/.exec(preferences);
  return { homes, daysAfter: after ? Number(after[1]) : undefined };
}

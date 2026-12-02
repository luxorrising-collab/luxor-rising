// The three depths of the Design Your Day day (Adventure, Original, Signature),
// built from the Concierge Day page content and the pricing rules. Shared by the
// "How deep should your day go?" section and the reservation flow.

import { LIGHT_DAY_RATE, ORIGINAL_DAY_RATE } from "@/lib/pricing-math";

export type DepthKey = "adventure" | "original" | "signature";
export type ReserveDepth = {
  key: DepthKey;
  title: string;
  kicker: string;
  /** The short label on the card ("Insider access"). */
  tier: string;
  hook: string;
  points: string[];
  /** The full description, as on the live product card. */
  lead: string;
  /** The line that introduces the experiences of this day. */
  expLede: string;
  priceNote: string;
  /** What's included, as on the old checkout summary (title + line). */
  summary: { title: string; desc: string }[];
  rate: number;
  img: string;
  /** What the depth is and where it reaches, in one sentence, for the poster. */
  essence: string;
  /** The line over the list ("Everything in Adventure, and"). */
  plus: string;
  /** What the depth holds, five lines, for the poster. */
  sells: string[];
};

// Each depth in one sentence, in the words of its own definition (the card's
// lead and hook), saying where it reaches — Luxor, and for Original and
// Signature, Aswan (lib/experience-cards SLUG_TO_TIERS) — then what it holds,
// five lines each, every depth building on the one below. Adventure is Luxor
// only. The lines are worded so iconFor (DayConfigurator) gives each the same
// icon as the live picker.
const POSTER: Record<DepthKey, { essence: string; plus: string; sells: string[] }> = {
  adventure: {
    essence: "The essentials of Luxor, done properly: the great temples and royal tombs, and a sail on the Nile.",
    plus: "Included in your day",
    sells: [
      "Entry to Karnak, Luxor Temple, the Valley of the Kings, Hatshepsut & Medinet Habu",
      "A sail on the Nile at golden hour",
      "Door-to-door, with your concierge all day",
      "Your planner on WhatsApp from the moment you book",
      "Anything more you would love, paid locally on the day",
    ],
  },
  original: {
    essence: "The original Luxor Rising day: the best of Luxor and the must-sees of Aswan, in depth and fully hosted.",
    plus: "Everything in Adventure, and",
    sells: [
      "Entry to every site you visit, included",
      "The must-see temples of Aswan, too",
      "Fully hosted, with local food stops along the way",
      "A gift from your concierge",
      "Insider access & an Egyptologist on request, arranged locally",
    ],
  },
  signature: {
    essence: "For those who want the depth of Luxor: insider knowledge, private time in the temples, its hidden gems and the best of Aswan.",
    plus: "Everything in Original, and",
    sells: [
      "Insider access, and your Egyptologist when you wish",
      "Private space and time in the temples",
      "Signature-only experiences, and moments staged to the light",
      "Tips settled by us, nothing to carry",
      "The Signature gift collection",
    ],
  },
};

type CardLike = {
  title?: string | null;
  tier?: string | null;
  kicker?: string | null;
  hook?: string | null;
  lead?: string | null;
  expLede?: string | null;
  priceNote?: string | null;
  points?: readonly (string | null)[] | null;
  summary?: readonly { title?: string | null; desc?: string | null }[] | null;
} | null;

type PageLike = {
  cards?: { adventure?: CardLike; original?: CardLike; signature?: CardLike } | null;
  builderJourneyLightImage?: string | null;
  builderJourneyMedinetImage?: string | null;
} | null;

const sum = (v: readonly { title?: string | null; desc?: string | null }[] | null | undefined) =>
  (v ?? []).filter((x) => (x?.title ?? "").trim()).map((x) => ({ title: (x.title ?? "").trim(), desc: (x.desc ?? "").trim() }));
const pts = (v: readonly (string | null)[] | null | undefined) =>
  (v ?? []).map((x) => (x ?? "").trim()).filter(Boolean).slice(0, 6);

export function buildDepths(
  page: PageLike | undefined,
  rules: { dayRate?: number | null; lightDayRate?: number | null } | null | undefined,
): ReserveDepth[] {
  const c = page?.cards;
  return [
    {
      key: "adventure",
      essence: POSTER.adventure.essence,
      plus: POSTER.adventure.plus,
      sells: POSTER.adventure.sells,
      title: c?.adventure?.title || "Adventure",
      kicker: c?.adventure?.kicker || "The must-sees included",
      tier: c?.adventure?.tier || "The must-sees of Luxor",
      hook: c?.adventure?.hook || "",
      points: pts(c?.adventure?.points),
      lead: (c?.adventure?.lead || c?.adventure?.hook || "").trim(),
      expLede: (c?.adventure?.expLede || "").trim(),
      priceNote: (c?.adventure?.priceNote || "").trim(),
      summary: sum(c?.adventure?.summary),
      rate: rules?.lightDayRate ?? LIGHT_DAY_RATE,
      img: page?.builderJourneyLightImage || "/images/concierge-day/concierge-nile.jpg",
    },
    {
      key: "original",
      essence: POSTER.original.essence,
      plus: POSTER.original.plus,
      sells: POSTER.original.sells,
      title: c?.original?.title || "Original",
      kicker: c?.original?.kicker || "Luxor without compromise",
      tier: c?.original?.tier || "All the sights",
      hook: c?.original?.hook || "",
      points: pts(c?.original?.points),
      lead: (c?.original?.lead || c?.original?.hook || "").trim(),
      expLede: (c?.original?.expLede || "").trim(),
      priceNote: (c?.original?.priceNote || "").trim(),
      summary: sum(c?.original?.summary),
      rate: ORIGINAL_DAY_RATE,
      img: "/images/experiences/karnak-at-dawn-hero.jpg",
    },
    {
      key: "signature",
      essence: POSTER.signature.essence,
      plus: POSTER.signature.plus,
      sells: POSTER.signature.sells,
      title: c?.signature?.title || "Signature",
      kicker: c?.signature?.kicker || "As deep as Luxor goes",
      tier: c?.signature?.tier || "Insider access",
      hook: c?.signature?.hook || "",
      points: pts(c?.signature?.points),
      lead: (c?.signature?.lead || c?.signature?.hook || "").trim(),
      expLede: (c?.signature?.expLede || "").trim(),
      priceNote: (c?.signature?.priceNote || "").trim(),
      summary: sum(c?.signature?.summary),
      rate: rules?.dayRate ?? 800,
      img: page?.builderJourneyMedinetImage || "/images/desert-stargazing-dune.jpg",
    },
  ];
}

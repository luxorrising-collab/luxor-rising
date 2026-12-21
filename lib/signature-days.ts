// The whole Signature days, each built around a feeling, and the
// experiences each one already holds. Since 2026-12 each is bookable at every
// depth (Adventure, Original, Signature: lib/experience-cards SLUG_TO_TIERS).
// Shared by the checkout (which marks a
// chosen experience "Included in The Ancient Journey"), the single-experience
// rules (a Signature day is always booked as a day) and the order emails (so
// the concierge, the owners and Ahmed read the order the way the guest saw it).
// Isomorphic: no server-only imports.

/** The whole Signature days in the order they are shown everywhere (the
 *  checkout, /concierge-day, /experiences, the CMS lists): Reset Your Age
 *  (feel "Wonder") always leads. */
export const SIGNATURE_ORDER = [
  "reset-your-age",
  "initiation-to-power",
  "isis-and-osiris-honeymoon",
  "like-an-eagle",
  "ancient-journey",
  "the-return",
] as const;

export const SIGNATURE_DAYS: Set<string> = new Set(SIGNATURE_ORDER);

/** Sort rank of a Signature day (Reset Your Age 0); anything else sorts after. */
export function signatureRank(slug: string): number {
  const i = (SIGNATURE_ORDER as readonly string[]).indexOf(slug);
  return i < 0 ? SIGNATURE_ORDER.length : i;
}

/** One line per whole Signature day, for the checkout: what the day is about. */
export const SIGNATURE_FEEL: Record<string, string> = {
  "reset-your-age": "Wonder",
  "initiation-to-power": "Power",
  "isis-and-osiris-honeymoon": "Love",
  "like-an-eagle": "Freedom",
  "ancient-journey": "Knowledge",
  "the-return": "Return",
};

/** The experiences a whole Signature day already holds. */
export const SIGNATURE_DAY_HOLDS: Record<string, string[]> = {
  "initiation-to-power": ["karnak-at-dawn", "luxor-temple"],
  "ancient-journey": ["karnak-at-dawn", "luxor-temple", "medinet-habu", "valley-of-the-kings"],
  "isis-and-osiris-honeymoon": ["deir-el-shelwit", "karnak-at-dawn", "medinet-habu", "deir-el-medina", "felucca-sunset-sail"],
  "like-an-eagle": ["hot-air-balloon-luxor", "felucca-sunset-sail"],
  "the-return": ["medinet-habu", "deir-el-medina", "felucca-sunset-sail"],
  // The day itself first (Medinet Habu, Hatshepsut, the felucca), then the
  // places of the days you add, in order (day two: the Valley, the Hidden
  // Temple of the Divine Feminine, Karnak, Luxor Temple, the desert at night).
  "reset-your-age": [
    "medinet-habu",
    "hatshepsut-temple",
    "felucca-sunset-sail",
    "valley-of-the-kings",
    "deir-el-shelwit",
    "karnak-at-dawn",
    "luxor-temple",
    "private-desert-safari",
    "philae-temple-aswan",
    "nubian-village-aswan-boat",
    "dendera-abydos",
  ],
};

/** How the holds of a Signature day that grows with more days split by day
 *  (Reset Your Age: the day itself; day two: the Valley, the Hidden Temple of the
 *  Divine Feminine, Karnak, Luxor Temple, the desert; then Aswan; then Dendera).
 *  A day not listed is one day: all its holds. */
export const SIGNATURE_HOLDS_PER_DAY: Record<string, number[]> = {
  "reset-your-age": [3, 5, 2, 1],
};

/** One line per place on a Signature day's own page ("What the day holds"),
 *  said the way that day sees it. Falls back to the place's own share line. */
export const SIGNATURE_HOLD_NOTES: Record<string, Record<string, string>> = {
  "isis-and-osiris-honeymoon": {
    "deir-el-shelwit": "Her hidden temple, at the quiet hour",
    "karnak-at-dawn": "Where the story is carved in stone",
    "medinet-habu": "A king carved as Osiris along the courts",
    "deir-el-medina": "Sennedjem and Iyneferti, painted side by side",
    "felucca-sunset-sail": "The river that carried their story, at golden hour",
  },
  "the-return": {
    "medinet-habu": "Where the Egyptians believed the world began",
    "deir-el-medina": "The painted tombs of the craftsmen's village",
    "felucca-sunset-sail": "The sun going down in the west, sure to come back",
  },
  "reset-your-age": {
    "medinet-habu": "Begin again, where the world began",
    "deir-el-shelwit": "The Hidden Temple of the Divine Feminine",
    "hatshepsut-temple": "Meet the woman who called herself king",
    "felucca-sunset-sail": "Let the Nile carry you into the gold",
    "valley-of-the-kings": "The Valley of the Kings, and rest there",
    "karnak-at-dawn": "Walk Karnak as the architecture of your own soul",
    "luxor-temple": "See Luxor Temple as the priests did, lit against the dark",
    "private-desert-safari": "Desert safari and dinner under the stars",
    "philae-temple-aswan": "Isis' island temple, reached by boat",
    "nubian-village-aswan-boat": "Colour, tea and play on the far bank",
    "dendera-abydos": "Hathor, goddess of joy, and her ceiling of the sky",
  },
};

/** With more days: the place that carries a Signature day further. */
export const SIGNATURE_DAY_FURTHER: Record<string, { slug: string; note: string }> = {
  "isis-and-osiris-honeymoon": { slug: "philae-temple-aswan", note: "With more time: her island temple at Philae, in Aswan" },
  "reset-your-age": { slug: "abu-simbel-private-road-trip", note: "With more time: Abu Simbel at first light" },
};

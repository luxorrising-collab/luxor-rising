// The whole Signature days, each built around a feeling, and the
// experiences each one already holds. Shared by the checkout (which marks a
// chosen experience "Included in The Ancient Journey"), the single-experience
// rules (a Signature day is always booked as a day) and the order emails (so
// the concierge, the owners and Ahmed read the order the way the guest saw it).
// Isomorphic: no server-only imports.

export const SIGNATURE_DAYS = new Set(["initiation-to-power", "isis-and-osiris-honeymoon", "like-an-eagle", "ancient-journey", "the-return"]);

/** The experiences a whole Signature day already holds. */
export const SIGNATURE_DAY_HOLDS: Record<string, string[]> = {
  "initiation-to-power": ["karnak-at-dawn", "luxor-temple"],
  "ancient-journey": ["karnak-at-dawn", "luxor-temple", "medinet-habu", "valley-of-the-kings"],
  "isis-and-osiris-honeymoon": ["deir-el-shelwit", "karnak-at-dawn", "medinet-habu", "deir-el-medina", "felucca-sunset-sail"],
  "like-an-eagle": ["hot-air-balloon-luxor", "felucca-sunset-sail"],
  "the-return": ["medinet-habu", "deir-el-medina", "felucca-sunset-sail"],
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
};

/** With more days: the place that carries a Signature day further. */
export const SIGNATURE_DAY_FURTHER: Record<string, { slug: string; note: string }> = {
  "isis-and-osiris-honeymoon": { slug: "philae-temple-aswan", note: "With more time: her island temple at Philae, in Aswan" },
};

// The four whole Signature days, each built around a feeling, and the
// experiences each one already holds. Shared by the checkout (which marks a
// chosen experience "Included in The Ancient Journey"), the single-experience
// rules (a Signature day is always booked as a day) and the order emails (so
// the concierge, the owners and Ahmed read the order the way the guest saw it).
// Isomorphic: no server-only imports.

export const SIGNATURE_DAYS = new Set(["initiation-to-power", "isis-and-osiris-honeymoon", "like-an-eagle", "ancient-journey"]);

/** The experiences a whole Signature day already holds. */
export const SIGNATURE_DAY_HOLDS: Record<string, string[]> = {
  "initiation-to-power": ["karnak-at-dawn", "luxor-temple"],
  "ancient-journey": ["karnak-at-dawn", "luxor-temple", "medinet-habu", "valley-of-the-kings"],
  "isis-and-osiris-honeymoon": ["deir-el-shelwit", "karnak-at-dawn", "medinet-habu", "deir-el-medina", "felucca-sunset-sail"],
  "like-an-eagle": ["hot-air-balloon-luxor", "felucca-sunset-sail"],
};

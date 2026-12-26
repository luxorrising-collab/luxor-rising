// Postcard links and greetings: tiny, safe to import in the browser.

export type CardKind = "life" | "nominee" | "practice" | "site" | "school" | "idea" | "text";
export const CARD_KINDS: CardKind[] = ["life", "nominee", "practice", "site", "school", "idea", "text"];
const TIMELINE = "/knowledge/timeline-of-now";

export const GREETINGS: { k: string; n: string }[] = [
  { k: "", n: "No greeting" },
  { k: "lamp", n: "A lamp lit for you" },
  { k: "thanks", n: "Thank you" },
  { k: "begin", n: "For a new beginning" },
  { k: "birthday", n: "Happy birthday" },
  { k: "peace", n: "Peace be with you" },
  { k: "love", n: "With love" },
  { k: "thinking", n: "Thinking of you" },
  { k: "strength", n: "Strength for the road" },
];
export const greetingOf = (k?: string | null) => GREETINGS.find((g) => g.k === k && k)?.n ?? "";

/** Postcard designs. "" is the default: the subject's own photograph when there is one, else the night sky.
 *  Temple designs use our own photographs from the Luxor days we offer, and say where they were taken. */
export const DESIGNS: { k: string; n: string; temple?: { file: string; place: string; slug: string } }[] = [
  { k: "", n: "Their image" },
  { k: "night", n: "Night sky" },
  { k: "paper", n: "Cream paper" },
  { k: "balloons", n: "Balloons at dawn", temple: { file: "hot-air-balloon-luxor", place: "Balloons over Luxor at dawn", slug: "hot-air-balloon-luxor" } },
  { k: "felucca", n: "Nile at sunset", temple: { file: "felucca-sunset-sail", place: "The Nile at Luxor, at sunset", slug: "felucca-sunset-sail" } },
  { k: "luxornight", n: "Luxor by night", temple: { file: "luxor-by-night", place: "Luxor Temple at night", slug: "luxor-by-night" } },
  { k: "stars", n: "Desert stars", temple: { file: "desert-astronomy-night", place: "The desert night near Luxor", slug: "desert-astronomy-night" } },
  { k: "philae", n: "Philae", temple: { file: "philae-temple-aswan", place: "Philae, Aswan", slug: "philae-temple-aswan" } },
  { k: "karnak", n: "Karnak", temple: { file: "karnak-at-dawn", place: "Karnak, Luxor", slug: "karnak-at-dawn" } },
  { k: "luxor", n: "Luxor Temple", temple: { file: "luxor-temple", place: "Luxor Temple", slug: "luxor-temple" } },
  { k: "hatshepsut", n: "Hatshepsut", temple: { file: "hatshepsut-temple", place: "Temple of Hatshepsut, Luxor", slug: "hatshepsut-temple" } },
  { k: "abusimbel", n: "Abu Simbel", temple: { file: "abu-simbel-private-road-trip", place: "Abu Simbel", slug: "abu-simbel-private-road-trip" } },
  { k: "edfu", n: "Edfu", temple: { file: "edfu-temple-of-horus", place: "Temple of Horus, Edfu", slug: "edfu-temple-of-horus" } },
  { k: "habu", n: "Medinet Habu", temple: { file: "medinet-habu", place: "Medinet Habu, Luxor", slug: "medinet-habu" } },
];
export const designOf = (k?: string | null) => DESIGNS.find((d) => d.k === k && k);

export const cardPath = (kind: string, id: string, g?: string, d?: string) => {
  const q = new URLSearchParams(); if (g) q.set("g", g); if (d) q.set("d", d);
  const qs = q.toString();
  return `${TIMELINE}/card/${kind}/${id}${qs ? `?${qs}` : ""}`;
};
export const cardImage = (kind: string, id: string, g?: string, f?: "tall", d?: string) => {
  const q = new URLSearchParams(); if (g) q.set("g", g); if (f) q.set("f", f); if (d && designOf(d)) q.set("d", d);
  const qs = q.toString();
  return `/api/knowledge/card/${kind}/${id}${qs ? `?${qs}` : ""}`;
};

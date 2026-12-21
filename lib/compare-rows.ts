// Shared by the live picker (DayConfigurator), the checkout (DepthCompare) and
// the Signature day pages, so every place says the same thing.

// The three days side by side (Adventure, Original, Signature): the heart of
// each day first, then every line of the Signature day's "Your day, start to
// finish" and "Also included", marked for all three. Adventure is the must-sees
// of Luxor; Original and Signature the best of Luxor; Signature adds depth,
// insider access and private time in the temples. "✓" included, "–" not.
export type CompareRow = { group: string } | [string, string, string, string];
/** The stay (the Premium Villa Selection, /private-villas): part of the
 *  concierge experience, arranged by us, confirmed and paid by the guest
 *  directly with our partner. Never in our price (a stay bundled into the price
 *  would make the booking an EU package trip), never "included". */
export const STAY_LABEL = "Your stay — Premium Villa Selection";
/** The short copy for the stay, wherever a Signature day is described. */
export const STAY_TITLE = "Your stay, arranged by your concierge";
export const STAY_COPY =
  "A private villa or a European-standard apartment, hand-picked from our trusted local partners — the highest-rated available for your dates — at our partner rate. You confirm it directly with them; your concierge takes care of everything on the ground.";
export const COMPARE_ROWS: CompareRow[] = [
  { group: "The heart of each day" },
  ["The depth of the day", "The must-sees, at your pace", "Luxor without compromise, in depth", "As deep as Luxor goes"],
  [
    "What you see",
    "The must-sees of Luxor, included",
    "The best of Luxor · the must-sees of Aswan",
    "The best of Luxor & its hidden gems · the best of Aswan & Hurghada",
  ],
  [
    "Temples & tombs",
    "Karnak, Luxor Temple, the Valley of the Kings, Hatshepsut, Medinet Habu & Deir el-Shelwit",
    "All the great temples & tombs of both banks",
    "All of them, with insider access — and off the beaten path",
  ],
  ["Time in the temples", "At the quiet hour", "At the quiet hour, with private moments", "Private space & time — as private as it gets"],
  { group: "Also included" },
  ["Door-to-door transfer from the coast — the car stays with you", "✓", "✓", "✓"],
  ["Airport pickup at Hurghada or Marsa Alam, up to 24 h before", "✓", "✓", "✓"],
  ["Every monument entry ticket", "The must-sees", "✓", "✓"],
  ["Your own licensed Egyptologist", "Request locally", "On request, arranged locally", "✓ When you wish"],
  ["Insider access & knowledge — the doors most never reach", "Request locally", "On request, arranged locally", "✓"],
  ["A quiet space, not only a quiet hour — as private as Luxor allows", "–", "Private moments", "✓"],
  ["Moments staged to the light — a proposal, an anniversary", "Request locally", "Request locally", "✓"],
  ["Signature-only experiences", "–", "–", "✓"],
  ["Fully hosted — local food & coffee stops", "Paid locally", "✓", "✓"],
  ["Tips", "Handled by your concierge, paid locally", "Handled by your concierge, paid locally", "Settled — nothing to carry"],
  ["Your day photographed, on your phone", "✓", "✓", "✓"],
  ["Your concierge end to end — planner, translator & fixer", "✓", "✓", "✓"],
  ["A gift to keep", "A small gift", "A gift from your concierge", "The Signature gift collection"],
  ["Made for the occasion — a honeymoon, a birthday, a milestone", "On request", "On request", "✓"],
  ["Anything else you wish for — just tell us", "Arranged locally, paid locally", "Arranged locally, paid locally", "✓ We make it happen"],
  ["Flexible rescheduling — we do our best to move your day", "✓", "✓", "✓"],
  ["The first two hours, or we refund the rest", "✓", "✓", "✓"],
  { group: "Your day, start to finish" },
  ["From the day you book — your concierge on WhatsApp", "✓", "✓", "✓"],
  ["Pickup at your hotel — Hurghada or Marsa Alam", "✓", "✓", "✓"],
  ["The road to Luxor — a private car, at your pace", "✓", "✓", "✓"],
  ["Temples and tombs — each at its quietest hour", "The must-sees", "✓", "✓ + your Egyptologist, if you wish"],
  ["An unhurried day — food stops, a slow afternoon or the desert", "A food stop · the rest on request", "Local food stops · the desert", "✓"],
  ["A flexible schedule — stay longer when a place speaks to you", "Within the day's plan", "Within the day's plan", "✓"],
  ["Home, door to door", "✓", "✓", "✓"],
  // Not part of the price: arranged by your concierge, confirmed and paid by the
  // guest directly with our partner (see STAY_LABEL).
  { group: "Arranged by your concierge" },
  [STAY_LABEL, "–", "On request", "Hand-picked and arranged by your concierge"],
];

// Property viewings in the checkout: what each depth adds when the trip holds
// homes to view (the property search keeps them in this browser). Nothing
// writes that list on the live site, so there none of this shows.
//
// Wording rules: we are not estate agents, brokers or lawyers (Egypt's broker
// register, Decision 578/2025): a fixed-price day, the same whether you buy or
// not; we interpret every conversation, price talks included, and the licensed
// agency makes the offer; independent experts are introduced and their own
// fees, if instructed, are agreed with them. Scope text: VIEWING_DAY.

import type { CompareRow } from "@/lib/compare-rows";
import type { HomePick } from "@/components/MyDay";
import type { DepthKey } from "@/lib/reserve-depths";

/** Short lines for the depth cards: the viewing first, then what it adds. */
export const VIEW_CARD: Record<DepthKey, string[]> = {
  adventure: [
    "Every viewing booked, meetings arranged",
    "Private car & driver between homes",
    "Your concierge at each viewing",
    "Notes on every home after the trip",
  ],
  original: [
    "Everything in Adventure",
    "Every conversation interpreted in Arabic, price talks included",
    "Our local contacts on each building",
    "An honest view, and when not to buy",
  ],
  signature: [
    "Everything in Original",
    "A written data analysis of your shortlist: price vs market, risks, rent scenarios (est.)",
    "A lawyer on the title & an engineer on the build, before you sign",
    "Your purchase planned like a project: timeline, papers, who does what",
    "A rental plan: pricing, listing & channels to grow your income (est.)",
  ],
};

/** The depth in a sentence, above the comparison. */
export const VIEW_LEAD: Record<DepthKey, string> = {
  adventure:
    "Your viewings booked and confirmed before you fly, a private car between the homes and your concierge beside you at each one, with notes on every home after the trip so you can compare. Translation is arranged locally if you need it.",
  original:
    "Everything in Adventure, with every conversation interpreted in Arabic, price talks included (you decide; the licensed agency makes the offer), our market data on each home, our local contacts on each building (managers, neighbours, how it really runs) and an honest view: if a home is not worth buying, we say so.",
  signature:
    "Everything in Original, with our European team's business-consulting and data-analysis experience on your side. Before you fly we analyse your shortlist with modern research and machine-learning tools, every figure reviewed by a person; after the trip you get a written report on each home: price against the area, the risks we found, rent and resale scenarios (est., not investment advice). If you go ahead, we plan the purchase like a project: a timeline, a document checklist, and meetings with your lawyer, the agency, the developer and the bank, every word interpreted. You decide; the licensed agency makes the offer. A lawyer explains the title and an engineer looks over the build, and for a home you mean to let, a rental plan for pricing, listing and channels (est.). We ask after off-market homes and plots, and between viewings you live the place: Luxor, Aswan and the sea. For special occasions and business trips, we make the introductions.",
};

/** Rows that lead the side-by-side comparison when the trip holds homes. */
export const VIEW_ROWS: CompareRow[] = [
  { group: "Your property viewings" },
  ["Every viewing booked and confirmed before you fly", "✓", "✓", "✓"],
  [
    "Meetings arranged with whoever can answer: agent, owner, compound manager",
    "The agent",
    "Agent, owner & manager",
    "All of them, plus developer where it matters",
  ],
  [
    "Unhurried time in each home: light, noise, water pressure, the view at that hour",
    "✓",
    "✓",
    "✓ And a second visit at another hour",
  ],
  ["A private car and driver between the homes", "✓", "✓", "✓"],
  [
    "A drive round each area: shops, beach, doctor, the road to the airport",
    "✓",
    "✓",
    "✓",
  ],
  [
    "Your shortlist prepared before you fly: questions to ask, papers to request",
    "–",
    "✓",
    "✓",
  ],
  ["Your concierge beside you at each viewing", "✓", "✓", "✓"],
  [
    "After the trip, notes on every home so you can compare",
    "Short notes",
    "A written summary with our view",
    "Written summary, then a call to plan next steps",
  ],
  [
    "After you fly home: questions answered, a second look by video",
    "–",
    "By message",
    "✓ Video viewings and updates",
  ],
  ["Interpreting in Arabic at every viewing, price talks included", "Arranged locally, paid locally", "✓", "✓"],
  ["Our market data for your price talks: €/m², how the area compares, estimated rent", "–", "✓", "✓"],
  [
    "Our local contacts: managers, neighbours, how a building really runs",
    "–",
    "✓",
    "✓",
  ],
  ["An honest view, and when not to buy", "✓", "✓", "✓"],
  [
    "Data analysis of each home: €/m² vs the area, risks, rent and resale scenarios (est.)",
    "–",
    "Key numbers",
    "✓ Written report, reviewed by our analyst",
  ],
  [
    "Your purchase planned like a project: timeline, document checklist, meetings with lawyer, agency, developer and bank",
    "–",
    "–",
    "✓ Until the keys",
  ],
  ["A rental plan: pricing, listing and channels to grow rental income (est.)", "–", "–", "✓"],
  [
    "Independent experts: a lawyer for the title and registration, an engineer for the build",
    "–",
    "Introductions",
    "✓ Arranged, with time on the trip",
  ],
  ["Off-market homes and plots asked about for you", "–", "–", "✓"],
  [
    "Business trips: introductions to developers, lawyers and banks, and a briefing on how business is done in Egypt",
    "–",
    "–",
    "✓",
  ],
  [
    "Special occasions: an anniversary, a proposal, a milestone, marked on the trip",
    "–",
    "–",
    "✓",
  ],
  [
    "Gifts to keep",
    "A gift from your concierge",
    "A gift from your concierge",
    "✓ The signature set, one per full day",
  ],
  [
    "Between viewings, the place itself",
    "The must-sees",
    "The temples you choose, the Nile, the desert",
    "Insider access, the Nile under sail, the desert",
  ],
  [
    "A fixed price for the day, the same whether you buy or not",
    "✓",
    "✓",
    "✓",
  ],
];

/** What's included, for the summary: the viewings first. */
export function viewIncluded(
  k: DepthKey,
  homes: HomePick[],
  days: number,
): { title: string; desc: string }[] {
  const n = homes.length;
  const base = [
    {
      title: `${n} home viewing${n > 1 ? "s" : ""}, booked for you`,
      desc: `about ${days} day${days > 1 ? "s" : ""} of viewings, by private car with your concierge`,
    },
    {
      title: "Notes on every home after the trip",
      desc: "so you can compare them side by side",
    },
  ];
  if (k === "adventure") return base;
  const original = [
    {
      title: "Interpreting in Arabic, price talks included",
      desc: "with our market data on each home; you decide, the licensed agency makes the offer",
    },
    {
      title: "Our local contacts & an honest view",
      desc: "how each building really runs, and when not to buy",
    },
  ];
  if (k === "original") return [...base, ...original];
  return [
    ...base,
    ...original,
    {
      title: "Independent property experts",
      desc: "a lawyer for the title and registration, an engineer for the build; their own fees, if you instruct them, agreed with them",
    },
    {
      title: "Off-market homes & plots",
      desc: "asked about for you before and during the trip",
    },
    {
      title: "Introductions, for business or a special occasion",
      desc: "developers, lawyers and banks when it is business, and a briefing on how business is done in Egypt",
    },
  ];
}

/** Viewing days: up to four homes a day (as the viewing list shows them), Luxor its own days. */
export function viewSegments(homes: HomePick[]) {
  const luxor = homes.filter((h) => /luxor/i.test(h.area)).length;
  const coast = homes.length - luxor;
  const segs: { where: string; fill: number; count: number; whole: true }[] =
    [];
  for (let i = 0; i < coast; i += 4)
    segs.push({
      where: "Property viewings on the coast",
      fill: 1,
      count: 0,
      whole: true,
    });
  for (let i = 0; i < luxor; i += 4)
    segs.push({
      where: "Property viewings in Luxor",
      fill: 1,
      count: 0,
      whole: true,
    });
  if (!segs.length && homes.length)
    segs.push({ where: "Property viewings", fill: 1, count: 0, whole: true });
  return segs;
}

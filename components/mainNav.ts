import type { NavLink } from "./Nav";

// The site's primary navigation, shared by every page. Property opens a
// dropdown of places; everything else is a flat link. Kept here so the whole
// site stays in sync from one place.

export const MAIN_NAV: NavLink[] = [
  // Property takes the first place and the places sit under it, each an
  // all-in-one page (destination, experiences, property).
  {
    href: "/property",
    label: "Property",
    parentLink: true,
    children: [
      {
        href: "/property/area/luxor",
        label: "Luxor",
        blurb: "Temples, the Nile & homes by the river",
      },
      {
        href: "/property/area/aswan",
        label: "Aswan",
        blurb: "Nubian Nile & granite islands",
      },
      {
        href: "/property/area/hurghada",
        label: "Hurghada",
        blurb: "Red Sea town, reefs & day trips",
      },
      {
        href: "/property/area/el-gouna",
        label: "El Gouna",
        blurb: "Lagoon town north of Hurghada",
      },
      {
        href: "/property/area/sahl-hasheesh",
        label: "Sahl Hasheesh",
        blurb: "Resort bay south of Hurghada",
      },
      {
        href: "/property/area/soma-bay",
        label: "Soma Bay",
        blurb: "Quiet peninsula, golf & kitesurf",
      },
      {
        href: "/property/area/marsa-alam",
        label: "Marsa Alam",
        blurb: "Quiet reefs in the deep south",
      },
    ],
  },
  {
    // The label itself goes to all experiences; the dropdown adds the
    // Signature days.
    href: "/experiences",
    label: "Experiences",
    parentLink: true,
    children: [
      {
        href: "/experiences#signature",
        label: "Signature experiences",
        blurb: "Whole days, each built around a feeling",
      },
    ],
  },
  { href: "/private-guide", label: "Private Guide" },
  {
    // Knowledge & research is the hub (its label opens /knowledge); the timeline and the guide unfold under it. No URL changed.
    href: "/knowledge",
    label: "Knowledge & research",
    parentLink: true,
    children: [
      { href: "/knowledge/timeline-of-now", label: "Timeline of Now", blurb: "Saints, sages, temples and texts through time" },
      { href: "/insiders-guide", label: "Insider's Guide", blurb: "Practical guides to Luxor and its temples" },
    ],
  },
  { href: "/about", label: "About" },
];

export type FooterColumn = {
  title: string;
  links: { href: string; label: string }[];
};

// Three balanced link groups plus the brand block — a single clean row on
// desktop. Destinations and services live together under "Explore".
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { href: "/luxor", label: "Luxor" },
      { href: "/hurghada", label: "Hurghada" },
      { href: "/experiences", label: "Experiences" },
      { href: "/property", label: "Property for Sale" },
      { href: "/private-villas", label: "Private Villas" },
      { href: "/private-tours", label: "Private Tours" },
      { href: "/concierge-day", label: "Design Your Day" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/private-guide", label: "Private Guide" },
      { href: "/concierge-day#how", label: "How it works" },
      { href: "/insiders-guide", label: "Insider's Guide" },
      { href: "/knowledge", label: "Knowledge & research" },
      { href: "/reviews", label: "Reviews" },
    ],
  },
  {
    title: "Help & legal",
    links: [
      { href: "/private-guide#request", label: "Contact" },
      { href: "/legal/cancellation", label: "Cancellation & refunds" },
      { href: "/legal/terms", label: "Terms & conditions" },
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/cookies", label: "Cookies" },
    ],
  },
];

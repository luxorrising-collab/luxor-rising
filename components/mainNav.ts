import type { NavLink } from "./Nav";

// The property search is a local prototype for now: it shows in the menu and
// the footer (in place of Private Villas) only while running locally.
const PROPERTY_DEV = process.env.NODE_ENV !== "production";

// The site's primary navigation, shared by every page. Destinations opens a
// dropdown; everything else is a flat link. Kept here so the whole site
// stays in sync from one place.
const DESTINATIONS: NavLink["children"] = [
  { href: "/luxor", label: "Luxor", blurb: "Temples, tombs & the Nile" },
  {
    href: "/hurghada",
    label: "Hurghada",
    blurb: "Red Sea & day trips to Luxor",
  },
];

export const MAIN_NAV: NavLink[] = [
  // Locally, Property takes the first place and the places sit under it,
  // each an all-in-one page (destination, experiences, property). Live, the
  // menu keeps Destinations until the property search launches.
  PROPERTY_DEV
    ? {
        href: "/dev/property",
        label: "Property",
        parentLink: true,
        children: [
          {
            href: "/dev/property/area/luxor",
            label: "Luxor",
            blurb: "Temples, the Nile & homes by the river",
          },
          {
            href: "/dev/property/area/aswan",
            label: "Aswan",
            blurb: "Nubian Nile & granite islands",
          },
          {
            href: "/dev/property/area/hurghada",
            label: "Hurghada",
            blurb: "Red Sea town, reefs & day trips",
          },
          {
            href: "/dev/property/area/el-gouna",
            label: "El Gouna",
            blurb: "Lagoon town north of Hurghada",
          },
          {
            href: "/dev/property/area/sahl-hasheesh",
            label: "Sahl Hasheesh",
            blurb: "Resort bay south of Hurghada",
          },
          {
            href: "/dev/property/area/soma-bay",
            label: "Soma Bay",
            blurb: "Quiet peninsula, golf & kitesurf",
          },
          {
            href: "/dev/property/area/marsa-alam",
            label: "Marsa Alam",
            blurb: "Quiet reefs in the deep south",
          },
        ],
      }
    : { href: "/luxor", label: "Destinations", children: DESTINATIONS },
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
        blurb: "Four days, each built around a feeling",
      },
    ],
  },
  { href: "/private-guide", label: "Private Guide" },
  { href: "/insiders-guide", label: "Insider's Guide" },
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
      PROPERTY_DEV
        ? { href: "/dev/property", label: "Property for Sale" }
        : { href: "/private-villas", label: "Private Villas" },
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

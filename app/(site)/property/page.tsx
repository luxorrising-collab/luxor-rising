import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { BUYER_FAQ } from "@/lib/dev-property-faq";
import { COAST, rankAll, selectionOf, listingHref, listingTitle, areaName, PROPERTY_BASE, REGIONS, REGION_ORDER, regionOf } from "@/lib/dev-property";
import { PROJECT } from "@/lib/dev-property-content";
import { loadAll } from "@/lib/dev-property-load";
import { exploreAggregates, pickIds, slim } from "@/lib/dev-property-explore";
import Explorer from "./Explorer";

// An independent, buyer-side property search for the Hurghada coast, Marsa
// Alam, Luxor and Aswan. Public listings, facts only, each linked to its source.
const SITE = "https://www.luxorrising.com";
// Rebuilt at most hourly (prices in euros follow the daily exchange rate).
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { listings } = await loadAll();
  const title = "Property for Sale in Egypt: Hurghada, Marsa Alam, Luxor & Aswan";
  return {
    title,
    description: `${listings.length.toLocaleString("en-GB")} apartments and villas for sale on Egypt's Red Sea (Hurghada, El Gouna, Marsa Alam) and by the Nile (Luxor, Aswan), priced in euros and scored for value.`,
    alternates: { canonical: PROPERTY_BASE },
    openGraph: { title, type: "website", images: [{ url: "/api/og/property?kind=index", width: 1200, height: 630, alt: "Homes for sale in Egypt, read and scored for value by Luxor Rising" }] },
    twitter: { card: "summary_large_image", title, images: ["/api/og/property?kind=index"] },
    icons: { icon: [{ url: "/icon.png", sizes: "64x64", type: "image/png" }], apple: [{ url: "/dev-property/share/apple-icon-180.png", sizes: "180x180" }, { url: "/dev-property/share/apple-icon-512.png", sizes: "512x512" }] },
  };
}

const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};

export default async function PropertyPrototype() {
  const { listings, media, areas, nearby, fx, updatedAt } = await loadAll();
  const ranked = rankAll(listings, media, nearby);
  const ranks = Object.fromEntries(ranked.map((r) => [r.l.id, r.rank]));
  const selection = selectionOf(ranked, media, 10);
  const featured = selection.map((r) => r.l);
  // The page ships the Top 100 and the Selection; the explorer fetches the rest
  // from /api/property/listings when a visitor needs it.
  const initialIds = new Set([...ranked.filter((r) => r.rank <= 100).map((r) => r.l.id), ...featured.map((l) => l.id)]);
  const initial = listings.filter((l) => initialIds.has(l.id)).map(slim);
  const agg = exploreAggregates(listings, media, nearby, ranks);

  // Answer-first FAQ, computed from the data (feeds the visible FAQ and FAQPage).
  // The Hurghada answers count Hurghada only; the other regions get their own answer.
  const inHrg = listings.filter((l) => regionOf(l.area).key === "hurghada");
  const flats = inHrg.filter((l) => l.eurM2 && l.type !== "villa" && l.type !== "townhouse");
  const oneBed = inHrg.filter((l) => l.bedrooms === 1 && l.type !== "villa").map((l) => l.priceEur);
  const studios = inHrg.filter((l) => l.type === "studio" || l.bedrooms === 0).map((l) => l.priceEur);
  const southFlats = (a: string) => listings.filter((l) => l.area === a && l.eurM2 && l.type !== "villa" && l.type !== "townhouse").map((l) => l.eurM2!);
  const nIn = (a: string) => listings.filter((l) => l.area === a).length;
  const byArea = COAST.filter((c) => !c.region).map((c) => ({ name: c.name, n: flats.filter((l) => l.area === c.name).length, med: median(flats.filter((l) => l.area === c.name).map((l) => l.eurM2!)) }))
    .filter((a) => a.n >= 15)
    .sort((a, b) => a.med - b.med);
  const faq: [string, string][] = [
    [
      "How much does an apartment cost in Hurghada?",
      `Across ${flats.length.toLocaleString("en-GB")} apartment and studio listings collected on 8 December 2026, the middle asking price is ${eur(median(flats.map((l) => l.eurM2!)))} per m². A typical studio asks ${eur(median(studios))} and a one-bedroom ${eur(median(oneBed))}. These are asking prices; Egypt publishes no sold prices.`,
    ],
    [
      "Which areas of Hurghada ask the least and the most?",
      byArea.length > 3
        ? `Among areas with at least 15 apartment listings, ${byArea[0].name} (${eur(byArea[0].med)}/m²) and ${byArea[1].name} (${eur(byArea[1].med)}/m²) ask the least; ${byArea[byArea.length - 1].name} (${eur(byArea[byArea.length - 1].med)}/m²) and ${byArea[byArea.length - 2].name} (${eur(byArea[byArea.length - 2].med)}/m²) ask the most.`
        : "Not enough listings per area yet.",
    ],
    [
      "What do homes cost in Marsa Alam, Luxor and Aswan?",
      `We read ${nIn("Marsa Alam")} homes for sale in Marsa Alam, ${nIn("Luxor")} in Luxor and ${nIn("Aswan")} in Aswan on 11 December 2026. Marsa Alam flats, mostly new compounds in Port Ghalib, ask a middle ${eur(median(southFlats("Marsa Alam")))} per m². In Luxor the flats we found ask a middle ${eur(median(southFlats("Luxor")))} per m², most in one gated compound marketed abroad; ordinary local flats ask far less. Aswan has too few homes listed online to give a fair figure, and none of the three has a reliable price history.`,
    ],
    [
      "What rental return can a Hurghada holiday flat make?",
      "Measured data (AirROI, 1,470 Hurghada listings, 12 months to October 2026) shows 35.9 % of nights booked and a typical one-bedroom earning about EGP 135,000 a year. After running costs that is usually 2–5 % net a year, well below the 8–12 % often quoted in sales material.",
    ],
    [
      "Is buying property in Hurghada worth it?",
      "It can be, if you buy well. Tourism is growing (19 million visitors to Egypt in 2025, 11.4 million passengers at Hurghada Airport) and resort areas such as El Gouna gained about 66 % in euros from 2021 to 2025. But town flats lost value in euros as the pound fell, net rental returns are usually 2–5 %, and there are no records of sold prices. Buy built homes below the area level, in places people want to stay, and check the title.",
    ],
    [
      "What is the Luxor Rising Value Score?",
      "One number from 0 to 100 that mixes ten readings: fair price against comparable homes (24 %), distance to the beach or, in Luxor and Aswan, the Nile (12 %), rent income (12 %), location near a town centre and things to do (10 %), whether it is built (8 %), everyday livability: shops, pharmacy, doctor, school (7 %), build and compound standard against what a European buyer expects (6 %), how new the building is (5 %), airport distance (4 %) and how much real data we have (12 %). Beside it we show an estimated investment potential (net rent, price headroom, the area's price path, resale depth and build risk), kept out of the score because it reuses some of the same readings. 90 and above is Superb, 80 to 89 Very good, 70 to 79 Good, 60 to 69 Fair. Every reading shows how it is worked out. It is our own yardstick, not a valuation.",
    ],
    [
      "Are Hurghada property prices at a low point?",
      "It depends on what you buy. Ordinary town flats were cheapest in euros in 2019–2023 (about €250–290/m² in crowd data) and now cost roughly what they did around 2010–2014, which is cheaper after inflation. Resorts run by a developer, such as El Gouna and Makadi Heights, are at record euro prices. Nobody can time the bottom.",
    ],
    [
      `What is ${PROJECT.name}?`,
      `Our own small project of homes with roof terraces by the Nile in Luxor, in planning, on land owned by a Luxor family. It is shown in concept visualisations made with AI. We don't give it a Value Score, because it is ours. Note that Luxor follows Egypt's general rules for foreign buyers, including no resale within five years without an exemption.`,
    ],
  ];

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": SITE + PROPERTY_BASE,
        name: "Property for sale in Hurghada, Marsa Alam, Luxor and Aswan, Egypt, compared in euros",
        about: REGION_ORDER.map((k) => ({ "@type": "Place", name: REGIONS[k].name, geo: { "@type": "GeoCoordinates", latitude: REGIONS[k].centre.lat, longitude: REGIONS[k].centre.lng }, address: { "@type": "PostalAddress", addressLocality: REGIONS[k].name, addressRegion: k === "luxor" ? "Luxor Governorate" : k === "aswan" ? "Aswan Governorate" : "Red Sea Governorate", addressCountry: "EG" } })),
        dateModified: updatedAt.slice(0, 10),
      },
      {
        "@type": "Dataset",
        name: "Residential asking prices in Hurghada, Marsa Alam, Luxor and Aswan, December 2026",
        description: `Asking prices of ${listings.length} residential listings for sale on the Hurghada coast, in Marsa Alam and by the Nile in Luxor and Aswan, converted to euros, with floor area, area and compound.`,
        temporalCoverage: "2026-12-08/2026-12-11",
        spatialCoverage: [
          { "@type": "Place", name: "Hurghada, Red Sea Governorate, Egypt", geo: { "@type": "GeoShape", box: "26.80 33.60 27.45 34.05" } },
          { "@type": "Place", name: "Marsa Alam, Red Sea Governorate, Egypt", geo: { "@type": "GeoShape", box: "24.95 34.55 25.65 34.95" } },
          { "@type": "Place", name: "Luxor, Luxor Governorate, Egypt", geo: { "@type": "GeoShape", box: "25.55 32.50 25.80 32.75" } },
          { "@type": "Place", name: "Aswan, Aswan Governorate, Egypt", geo: { "@type": "GeoShape", box: "23.95 32.80 24.30 32.98" } },
        ],
        variableMeasured: ["asking price (EUR)", "price per square metre (EUR)", "floor area (m²)", "bedrooms"],
        isAccessibleForFree: true,
      },
      {
        "@type": "ItemList",
        name: "Luxor Rising Selection: ten homes for sale in Egypt at the top of our Value Score",
        itemListElement: featured.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + listingHref(l), name: `${listingTitle(l)} in ${areaName(l)}, ${eur(l.priceEur)}` })),
      },
      { "@type": "FAQPage", mainEntity: [...faq, ...BUYER_FAQ.flatMap((g) => g.items.map((i) => [i.q, i.a] as [string, string]))].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };

  return (
    <>
      <JsonLd data={ld} />
      <Nav ctaHref="/concierge-day/reserve" ctaLabel="Plan a viewing trip" />
      <Explorer initial={initial} agg={agg} fx={fx} media={pickIds(media, initialIds)} areas={areas} nearby={pickIds(nearby, initialIds)} featuredIds={featured.map((l) => l.id)} ranks={pickIds(ranks, initialIds)} faq={faq} updatedAt={updatedAt} />
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

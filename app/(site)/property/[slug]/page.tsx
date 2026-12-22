import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { airportOf, positionOf, streetStartNear, areaName, gradeOf, idFromSlug, keyNumbersOf, listingHref, listingSlug, listingTitle, locationOf, projectionOf, PROPERTY_BASE, rankAll, regionOf, selectionOf, statsOf, growthOf, type Listing } from "@/lib/dev-property";
import { SHORTLIST_NOTE } from "@/lib/dev-property-content";
import ValueSlider from "../ValueSlider";
import PriceHistory from "../PriceHistory";
import { COAST_NOW, INSIGHTS, seriesForArea, trendOf } from "@/lib/dev-property-area-insight";
import { AddToViewing, BookViewing, CheckLocally, CompareHeart, ConciergePitch, RankNav, RemoveListing, ReserveViewingCard, ViewingBar, type RankNeighbour } from "../ViewingUI";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import Disclaimer from "../Disclaimer";
import { loadAll } from "@/lib/dev-property-load";
import { Grade, Info, Radar, ScoreKey, StatBars } from "../StatSheet";
import s from "../property.module.css";
import MapHero, { type Exp, type StreetPick } from "../MapHero";
import { Freshness } from "../Freshness";
import { areaPool, bearing, photosFor, placeFor, streetOk, svStreetAt, SV_FROM_SHOP } from "@/lib/property-visuals";
import { readFileSync, existsSync } from "node:fs";
import { preconnect } from "react-dom";
import path from "node:path";

// Experiences near each place, shown under "Show more" in the gallery.
const NEARBY_EXP: Record<string, string[]> = {
  Luxor: ["karnak-at-dawn", "luxor-temple", "valley-of-the-kings", "medinet-habu", "hatshepsut-temple", "felucca-sunset-sail"],
  Aswan: ["philae-temple-aswan", "nubian-village-aswan-boat", "unfinished-obelisk-nubian-museum", "elephantine-island-satet-aswan", "tombs-of-the-nobles-aswan-st-simeon"],
  "Marsa Alam": ["el-quseir-wadi-el-gemal", "private-desert-safari"],
  Hurghada: ["hurghada-to-luxor-crossing", "private-desert-safari", "desert-astronomy-night"],
};
const RED_SEA = new Set(["El Gouna", "Sahl Hasheesh", "Makadi Bay", "Soma Bay"]);
function expsFor(place: string): Exp[] {
  const list = NEARBY_EXP[place] ?? (RED_SEA.has(place) ? NEARBY_EXP.Hurghada : []);
  return list.flatMap((slug) => {
    const file = path.join(process.cwd(), "content", "experiences", slug, "index.mdoc");
    const img = `/images/cards/tile/${slug}.jpg`;
    if (!existsSync(file) || !existsSync(path.join(process.cwd(), "public", img))) return [];
    const m = readFileSync(file, "utf8").match(/^name:\s*"?(.+?)"?\s*$/m);
    return m ? [{ slug, name: m[1], img }] : [];
  });
}

// One listing, one page: built to be found (descriptive title, answer-first
// summary, facts table, FAQ, schema.org RealEstateListing) and read at a glance.
const SITE = "https://www.luxorrising.com";
const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const pct = (v: number) => `${(Math.max(0, v) * 100).toFixed(1).replace(/\.0$/, "")} %`;
const dist = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
// Sources that are portals or classifieds: the advertising agency is named on
// their page, so we credit the portal as where the home is listed.
const PORTALS = new Set(["A Place in the Sun", "Rightmove Overseas", "Prian.ru", "HomesOverseas.ru", "immowelt", "Kleinanzeigen", "Domiporta.pl", "nehnutelnosti.sk", "RealityMIX.cz", "Realigro", "Red Sea Listings"]);

async function get(slug: string) {
  const all = await loadAll();
  const id = idFromSlug(slug);
  const l = all.listings.find((x) => x.id === id);
  if (!l) return null;
  const ranked = rankAll(all.listings, all.media, all.nearby);
  const rank = ranked.findIndex((r) => r.l.id === id) + 1;
  const inSel = selectionOf(ranked, all.media, 10).some((r) => r.l.id === id);
  // the homes either side in the ranking, for the ‹ › stepper
  const prevL = rank > 1 ? ranked[rank - 2].l : null;
  const nextL = rank < ranked.length ? ranked[rank].l : null;
  // How long the top 10 % by Value Score have been on the market (from each
  // listing's own listed date), for the freshness strip. Only with enough dates.
  const top = ranked.slice(0, Math.ceil(ranked.length * 0.1)).map((r) => r.l.daysListed).filter((n): n is number => n != null && n >= 0).sort((a, b) => a - b);
  const topAge = top.length >= 20 ? { median: top[Math.floor(top.length / 2)], n: top.length } : null;
  return { l, rank, inSel, total: ranked.length, prevL, nextL, topAge, ...all };
}

function headline(l: Listing) {
  const reg = regionOf(l.area);
  const where = [l.compound, areaName(l), reg.key !== "hurghada" || areaName(l) === "Hurghada" ? null : "Hurghada"].filter(Boolean).join(", ");
  return `${listingTitle(l)} for sale in ${where}, Egypt`;
}
function summary(l: Listing) {
  const parts = [
    `This ${listingTitle(l).toLowerCase()}${l.sizeM2 ? ` of ${l.sizeM2} m²` : ""} in ${[l.compound, areaName(l)].filter(Boolean).join(", ")} is listed at ${eur(l.priceEur)}${l.eurM2 ? ` (${eur(l.eurM2)}/m²)` : ""}.`,
  ];
  if (l.bench && l.delta != null)
    parts.push(`That is ${Math.abs(l.delta) < 0.05 ? "in line with" : `${Math.round(Math.abs(l.delta) * 100)} % ${l.delta < 0 ? "below" : "above"}`} the middle asking price of ${l.bench.n} comparable listings (${eur(l.bench.median)}/m²).`);
  if (l.shortLet) parts.push(`As a holiday let it would net about ${pct(l.shortLet.netYield[1])} a year (est.) on measured ${regionOf(l.area).name} data.`);
  return parts.join(" ");
}

/** Cut at a word, not mid-word, for the meta description. */
function clip(t: string, n: number) {
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}

// The Top 100 are built ahead; every other home renders on its first visit and
// is then kept for a day (the data refreshes about every ten days).
export const revalidate = 86400;
export const dynamicParams = true;
export async function generateStaticParams() {
  const { listings, media, nearby } = await loadAll();
  return rankAll(listings, media, nearby).slice(0, 100).map((r) => ({ slug: listingSlug(r.l) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await get((await params).slug);
  if (!d) return { title: "Listing not found" };
  const { l } = d;
  const title = `${headline(l).replace(/, Egypt$/, "")} – ${eur(l.priceEur)}`;
  return {
    title,
    description: clip(summary(l), 158),
    alternates: { canonical: listingHref(l) },
    // Share image: our own branded card, never the agency's listing photo.
    openGraph: { title, description: summary(l), type: "website", images: [{ url: `/api/og/property?kind=home&slug=${encodeURIComponent(listingSlug(l))}`, width: 1200, height: 630, alt: `${listingTitle(l)} for sale in ${areaName(l)}, Egypt` }] },
    twitter: { card: "summary_large_image", title, description: clip(summary(l), 200), images: [`/api/og/property?kind=home&slug=${encodeURIComponent(listingSlug(l))}`] },
    icons: { icon: [{ url: "/icon.png", sizes: "64x64", type: "image/png" }], apple: [{ url: "/dev-property/share/apple-icon-180.png", sizes: "180x180" }, { url: "/dev-property/share/apple-icon-512.png", sizes: "512x512" }] },
  };
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = await get((await params).slug);
  if (!d) notFound();
  // The hero's area photos come from Wikimedia: open that connection early.
  preconnect("https://upload.wikimedia.org");
  const { l, media, areas, nearby, listings, rank, inSel, total: totalN, prevL, nextL, fx, topAge, updatedAt } = d;
  // Who published it: an agency, or a portal that names the advertiser itself.
  const src = l.sources[0];
  const viaPortal = !!src && PORTALS.has(src.name);
  const fxDate = fx?.asOf ? new Date(fx.asOf).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : l.collectedAt;
  const neighbour = (x: Listing | null, r: number): RankNeighbour =>
    x ? { rank: r, title: `${listingTitle(x)}, ${areaName(x)}`, href: listingHref(x), img: media[x.id]?.photos?.[0]?.file ?? (areas[areaName(x)]?.photos?.[0]?.file ? encodeURI(areas[areaName(x)]!.photos![0].file) : undefined), price: eur(x.priceEur) } : null;
  const m = media[l.id];
  const photos = m?.photos ?? [];
  const near = nearby[l.id];
  const area = areas[areaName(l)] ?? areas["Hurghada"];
  const stats = statsOf(l, near, photos.length > 0);
  const g = gradeOf(stats);
  const lat = near?.lat ?? l.lat ?? area?.lat, lng = near?.lng ?? l.lng ?? area?.lng;
  const exact = near ? near.precision !== "area" : !!l.lat;
  const reg = regionOf(l.area);
  const hrg = reg.key === "hurghada", nile = reg.water === "nile";
  const airShort = reg.airport.name.replace(/ \(.*\)$/, "");
  const q = lat && lng ? `${lat},${lng}` : encodeURIComponent(`${l.compound ?? ""} ${areaName(l)} ${hrg ? "Hurghada" : "Egypt"}`);
  const locality = hrg ? (areaName(l) === "Hurghada" ? "Hurghada" : `${areaName(l)}, Hurghada`) : reg.name;
  const governorate = reg.key === "luxor" ? "Luxor Governorate" : reg.key === "aswan" ? "Aswan Governorate" : "Red Sea Governorate";
  const cls = (t: string) => (t === "villa" || t === "townhouse" ? "house" : "flat");
  const similar = listings
    .filter((x) => x.id !== l.id && x.area === l.area && cls(x.type) === cls(l.type) && x.eurM2)
    .sort((a, b) => Math.abs((a.eurM2 ?? 0) - (l.eurM2 ?? 0)) - Math.abs((b.eurM2 ?? 0) - (l.eurM2 ?? 0)))
    .slice(0, 6);
  const total = l.costs.slice(0, 4).reduce((sum, c) => sum + (c.eur ?? 0), 0);
  const heroPhotos = photos.length ? photos.map((p) => ({ src: p.file, credit: `Photo from the listing on ${p.sourceName}, shown with credit · rights stay with the owner` })) : (area?.photos ?? []).map((p) => ({ src: encodeURI(p.file), credit: `Area photo, not this home · ${areaName(l)}, ${p.author} (${p.license}), Wikimedia Commons` }));
  // Gallery without agency photos: map pin, Street View, area photos (credited).
  const vPos = positionOf(l, near);
  // Street View only where we have seen a street (never a flat's or hotel's interior); otherwise the satellite view.
  const vStart = vPos?.exact && streetOk(areaName(l)) && SV_FROM_SHOP.has(l.id) ? streetStartNear(vPos) : null;
  const vStreet: StreetPick = vPos && streetOk(areaName(l)) ? (vStart ? { lat: vStart.lat, lng: vStart.lng, heading: bearing(vStart, vPos), facing: true } : svStreetAt(vPos) ? { lat: vPos.lat, lng: vPos.lng, heading: 0, facing: false } : null) : null;
  const vPhotos = photosFor(l.id, areaPool(areaName(l), area?.photos ?? []), 14);
  const air = airportOf(l, near);
  const loc = locationOf(l, near);
  const proj = projectionOf(l, 10);
  // The master summary: four numbers, each with a 5-pip meter (0–100 mapped to pips).
  const pips = (v: number | null) => (v == null ? 0 : Math.max(0, Math.min(5, Math.round(v / 20))));
  const summaryTiles = keyNumbersOf(l);
  // Method, source and date beside each estimate (UCPD Art. 6; ASA on yield claims).
  const gPath = growthOf(l);
  const tileHow: Record<string, string> = {
    Investment: "Our 0–100 estimate of the home as an investment: net rent 35 %, price against the area 25 %, the area's euro price path 15 %, how many comparable homes there are to resell to 15 %, build risk 10 %. Shown beside the Value Score, not in it.",
    "Price vs area": l.bench ? `Asking price per m² against the middle of ${l.bench.n} comparable asking prices (${l.bench.scope}), collected ${l.collectedAt}. Asking prices are not sale prices.` : "Too few comparable asking prices nearby to place this home.",
    "Net rent": `Typical holiday-let income for similar homes (${l.shortLet?.scope ?? "AirROI"}), scaled by bedrooms and view, minus 30 % for platform, management and cleaning, and the compound fee. Real income, occupancy and costs vary.`,
    Return: `Our middle scenario over 10 years: rent after costs plus an assumed euro price path for the area of about ${(gPath.base * 100).toFixed(1)} % a year (${gPath.scope}), minus buying costs. A scenario, not a forecast.`,
  };

  const facts: [string, string | null][] = [
    ["Type", cap(l.type)],
    ["Bedrooms", l.bedrooms === 0 ? "Studio" : l.bedrooms != null ? String(l.bedrooms) : null],
    ["Bathrooms", l.bathrooms != null ? String(l.bathrooms) : null],
    ["Floor area", l.sizeM2 ? `${l.sizeM2} m²` : null],
    ["Floor", l.floor != null ? `${l.floor}${l.floorsTotal ? ` of ${l.floorsTotal}` : ""}` : null],
    ["View", l.view ? cap(l.view) : null],
    [`To ${airShort}`, air ? `${air.km.toFixed(0)} km, about ${air.min} min by car${air.exact ? "" : " (from the area's middle)"}` : null],
    ["Nearest centre", loc ? `${loc.hub}, ${loc.hubKm < 1 ? `${Math.round(loc.hubKm * 100) * 10} m` : `${loc.hubKm.toFixed(1)} km`}` : null],
    [nile ? "To the Nile" : "To the beach", near?.beach ? dist(near.beach.m) : l.distanceToBeachM != null ? dist(l.distanceToBeachM) : null],
    ["Beach", l.beach ? cap(l.beach) : null],
    ["Pool", l.pool == null ? null : l.pool ? "Yes" : "No"],
    ["Furnished", l.furnished ? cap(l.furnished) : null],
    ["Status", l.status ? cap(l.status) + (l.deliveryYear ? `, ${l.deliveryYear}` : "") : null],
    ["Payment plan", l.paymentPlan?.years ? `${l.paymentPlan.downPct != null ? `${l.paymentPlan.downPct} % down, ` : ""}${l.paymentPlan.years} years` : null],
    ["Compound fee", l.maintenanceFee ? `${l.maintenanceFee.currency} ${l.maintenanceFee.amount.toLocaleString("en-GB")} / ${l.maintenanceFee.per}` : null],
    ["Compound", l.compound],
    ["Developer", l.developer],
    ["Area", areaName(l)],
    ["Listed", l.listedDate],
  ];

  const faq: [string, string][] = [
    [
      `Is ${eur(l.priceEur)} a fair price for this ${listingTitle(l).toLowerCase()}?`,
      l.bench && l.sizeM2
        ? `At the area level (${eur(l.bench.median)}/m² across ${l.bench.n} comparable asking prices), ${l.sizeM2} m² comes to about ${eur(l.bench.median * l.sizeM2)}, with half of the comparable listings between ${eur(l.bench.p25 * l.sizeM2)} and ${eur(l.bench.p75 * l.sizeM2)}. These are asking prices; Egypt publishes no sold prices.`
        : "There are not enough comparable listings, or no floor area, to say.",
    ],
    [
      "What could it earn as a holiday let?",
      l.shortLet
        ? `On measured ${hrg ? "Hurghada" : reg.name} data (${Math.round(l.shortLet.occ[1] * 1000) / 10} % of nights booked${hrg ? "" : ", a thin sample"}), about ${eur(Math.max(0, l.shortLet.netEur[1]))} a year after running costs, or ${pct(l.shortLet.netYield[1])} net. A cautious case gives ${pct(l.shortLet.netYield[0])}, a strong one ${pct(l.shortLet.netYield[2])}. Holiday lets need a licence.`
        : "Not estimated.",
    ],
    [nile ? "How far is it from the Nile?" : "How far is it from the beach?", near?.beach ? (nile ? `About ${dist(near.beach.m)} in a straight line to the mapped Nile bank.` : `About ${dist(near.beach.m)} in a straight line to the nearest mapped beach${near.beach.name ? ` (${near.beach.name})` : ""}.`) : l.distanceToBeachM != null ? `The listing says ${dist(l.distanceToBeachM)}.` : "The listing gives no distance or exact position."],
    [`How far is it from ${airShort}?`, air ? `About ${air.km.toFixed(0)} km in a straight line, roughly ${air.min} minutes by car${air.exact ? "" : ", measured from the middle of the area because the listing gives no address"}.` : "The listing gives no position."],
    [
      "What could it be worth in 10 years?",
      `On our euro scenarios for a ${proj.scope} (cautious ${Math.round(proj.low * 100)} %, middle ${Math.round(proj.base * 100)} %, strong ${Math.round(proj.high * 100)} % a year), about ${eur(proj.rows.low.value)}, ${eur(proj.rows.base.value)} or ${eur(proj.rows.high.value)}. With holiday-let income after costs, the middle case returns about ${(proj.rows.base.perYear * 100).toFixed(1)} % a year. Our arithmetic on sourced history, not a forecast.`,
    ],
    ["Can a foreigner buy it?", `${hrg || reg.key === "marsa-alam" ? "Yes. In Hurghada and the Red Sea tourist areas a 2005 decree treats foreigners like Egyptians after a security approval, and you may resell straight away; across Egypt the law allows two homes per foreigner." : `Yes, under the general rules (Law 230/1996): up to two homes for living in, no resale for five years, no farmland, and nothing in areas classed as historical, which matters around ${reg.name}'s monuments.`} You must pay in foreign currency sent from abroad through a licensed bank.${l.residency ? ` At this price, paid in foreign currency, the purchase is reported to qualify for a ${l.residency}-year residency once the home is registered; off-plan homes and homes held only under a court "signature validity" judgment don't count until registration (Decree 977/2023; no official text found, so confirm).` : ""} Use an independent lawyer to check the title.`],
    [`How have prices in ${areaName(l)} moved?`, (() => { const c = seriesForArea(l.area); const ps = [...c.points].sort((x, y) => x.year - y.year); const t = trendOf(ps); const a = ps[0], b = ps[ps.length - 1]; return c.points.length < 2 ? INSIGHTS[l.area]?.now.text ?? `No reliable price series exists for ${areaName(l)}.` : t ? `${c.area ? c.name : "Hurghada town (no series for this area alone)"}: about ${eur(a.eurM2)}/m² in ${a.year} and ${eur(b.eurM2)} in ${b.year}, ${t.rate >= 0 ? "+" : "−"}${Math.abs(t.rate * 100).toFixed(1)} % a year in euros. ${INSIGHTS[l.area]?.now.text ?? COAST_NOW} Past prices do not predict future ones.` : "We have no price history for this area."; })()],
    ["Can I let it to holiday guests?", "Yes, with a licence: since Decree 209/2025 a home offered to tourists needs a Touristic Eligibility Certificate, applied for online. Rent is taxed in Egypt even if you live abroad (half is knocked off for costs first), and the compound may have its own rules, so ask."],
    ["What will it cost a year to own?", `The compound fee${l.maintenanceFee ? ` (listed at ${l.maintenanceFee.currency} ${l.maintenanceFee.amount.toLocaleString("en-GB")} per ${l.maintenanceFee.per})` : ", which the listing does not give"}, utilities, insurance and a yearly property tax on second homes of 10 % of the officially assessed rental value. Ask for the last three years' bills in writing.`],
  ];

  const url = SITE + listingHref(l);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateListing",
        "@id": url,
        url,
        name: headline(l),
        description: summary(l),
        datePosted: l.listedDate ?? undefined,
        dateModified: l.collectedAt,
        image: [`${SITE}/api/og/property?kind=home&slug=${encodeURIComponent(listingSlug(l))}`, ...(area?.photos ?? []).slice(0, 3).map((p) => (p.file.startsWith("http") ? p.file : SITE + encodeURI(p.file)))],
        offers: { "@type": "Offer", price: l.priceEur, priceCurrency: "EUR", availability: "https://schema.org/InStock", businessFunction: "http://purl.org/goodrelations/v1#Sell" },
        about: {
          "@type": cls(l.type) === "house" ? "SingleFamilyResidence" : "Apartment",
          name: headline(l),
          numberOfBedrooms: l.bedrooms ?? undefined,
          numberOfBathroomsTotal: l.bathrooms ?? undefined,
          floorSize: l.sizeM2 ? { "@type": "QuantitativeValue", value: l.sizeM2, unitCode: "MTK" } : undefined,
          address: { "@type": "PostalAddress", streetAddress: l.compound ?? undefined, addressLocality: locality, addressRegion: governorate, addressCountry: "EG" },
          geo: lat && lng ? { "@type": "GeoCoordinates", latitude: lat, longitude: lng } : undefined,
          amenityFeature: l.features.slice(0, 12).map((f) => ({ "@type": "LocationFeatureSpecification", name: f, value: true })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Property for sale in Egypt", item: SITE + PROPERTY_BASE },
          { "@type": "ListItem", position: 2, name: areaName(l), item: area?.slug ? `${SITE}${PROPERTY_BASE}/area/${area.slug}` : `${SITE}${PROPERTY_BASE}?area=${encodeURIComponent(l.area)}` },
          { "@type": "ListItem", position: 3, name: headline(l), item: url },
        ],
      },
      { "@type": "FAQPage", mainEntity: faq.map(([q2, a]) => ({ "@type": "Question", name: q2, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };

  return (
    <>
    <div className={s.page}>
      <JsonLd data={ld} />
      <Nav scrollAware={false} ctaHref={"/concierge-day/reserve"} ctaLabel="Plan a viewing trip" />
      <article className={s.lp}>
        <nav className={s.crumbs} aria-label="Breadcrumb">
          <Link href={PROPERTY_BASE}>Property for sale in Egypt</Link> <span>›</span> <Link href={area?.slug ? `${PROPERTY_BASE}/area/${area.slug}` : `${PROPERTY_BASE}?area=${encodeURIComponent(l.area)}`}>{areaName(l)}</Link> <span>›</span> <span aria-current="page">{listingTitle(l)}</span>
        </nav>

        <MapHero pos={vPos} street={vStreet} photos={vPhotos} exps={expsFor(placeFor(areaName(l)))} agency={src?.url ? { name: src.name, url: src.url } : null} area={areaName(l)} title={listingTitle(l)} />

        <header className={s.lpHead}>
          <div className={s.lpTitleBox}>
            <p className={s.cardArea}>{[areaName(l), l.compound].filter(Boolean).join(" · ")}</p>
            <h1 className={s.lpH1}>{headline(l)}</h1>
            <p className={s.lpPrice}>
              {eur(l.priceEur)}
              {l.eurM2 && <span>{eur(l.eurM2)}/m²</span>}
              {l.currency !== "EUR" && <small>listed {l.currency} {Math.round(l.price).toLocaleString("en-GB")}</small>}
            </p>
            <p className={s.lpPriceNote}>Asking price set by the {viaPortal ? "advertiser" : "agency"}, not verified{l.currency !== "EUR" ? <>; euros at the mid-market rate of {fxDate}, for guidance only</> : null}. Buying costs are extra.</p>
            <div className={s.lpFresh}>
              <Freshness updatedAt={updatedAt} className={s.lpFreshRow} />
              <p className={s.lpFreshNote}>
                {l.daysListed != null && l.daysListed >= 0 ? <>On the market <b>{l.daysListed === 0 ? "since today" : `${l.daysListed.toLocaleString("en-GB")} day${l.daysListed === 1 ? "" : "s"}`}</b>. </> : null}
                {topAge ? <>Homes in our top 10 % have been listed a median of <b>{topAge.median} days</b>; listings change between our checks, so we look again about every ten days.</> : <>Listings change between our checks; we look again about every ten days.</>}
              </p>
            </div>
            <p className={s.lpSummary}>{summary(l)}</p>
            <div className={s.lpSeeIt}>
              <p className={s.lpSeeItT}>See it in person before you decide</p>
              <p>
                Photos and a listing only go so far. The way to judge this home is to stand in it at the hour you would live there and to meet the seller or agent face to face. We arrange it: we book the viewing with the agency, set up the meeting (and the compound manager where it helps), check the building locally beforehand and come with you, interpreting every word. You decide; the licensed agency makes the offer. The day costs the same whether you buy or not.
              </p>
            </div>
          </div>
          <aside className={s.lpGradeBox} aria-label={`Luxor Rising Value Score: ${g.overall} of 100, ${g.band}`}>
            <p className={s.lgEyebrow}>Luxor Rising Value Score</p>
            <p className={s.lgTop}><b>{g.overall}</b><span>/100</span><em>{g.band}</em></p>
            <span className={s.lgBar} aria-hidden><i style={{ width: `${g.overall}%` }} />{[60, 70, 80, 90].map((m) => <u key={m} style={{ left: `${m}%` }} />)}</span>
            <span className={s.lgScale} aria-hidden><span>0</span><span style={{ left: "60%" }}>60</span><span style={{ left: "80%" }}>80</span><span>100</span></span>
            <p className={s.lgRank}>{inSel ? "★ Luxor Rising Selection · " : rank <= 100 ? "Top 100 · " : ""}#{rank.toLocaleString("en-GB")} of {totalN.toLocaleString("en-GB")} homes we score</p>
            <RankNav prev={neighbour(prevL, rank - 1)} next={neighbour(nextL, rank + 1)}>
              <CompareHeart id={l.id} title={`${listingTitle(l)}, ${areaName(l)}`} />
            </RankNav>
            <ul className={s.lgSum} aria-label="Key numbers">
              {summaryTiles.map((x) => (
                <li key={x.k} className={s[`lgSum_${x.tone}`]}>
                  <span className={s.lgSumK}>{x.k}<Info label={`How ${x.k} is worked out`} est>{tileHow[x.k]}</Info></span>
                  <b>{x.v}</b>
                  <small>{x.sub}</small>
                  <span className={s.lgPips} aria-hidden>{Array.from({ length: 5 }, (_, i) => <i key={i} className={i < pips(x.score) ? s.lgPipOn : ""} />)}</span>
                </li>
              ))}
            </ul>
            <p className={s.lgNote}>Ten readings mixed into one number; investment and return are our estimates, kept out of it. A reading, not advice. <a href={`${PROPERTY_BASE}#how-we-rank`}>How we rank homes</a></p>
            <div className={s.lgBtns}>
              <AddToViewing pick={{ id: l.id, title: `${listingTitle(l)}, ${areaName(l)}`, href: listingHref(l), area: areaName(l), priceEur: l.priceEur, img: heroPhotos[0]?.src }} size="lg" />
              <BookViewing pick={{ id: l.id, title: `${listingTitle(l)}, ${areaName(l)}`, href: listingHref(l), area: areaName(l), priceEur: l.priceEur, img: heroPhotos[0]?.src }} label="Reserve a viewing trip →" />
            </div>
            <a className={s.lgTop100} href={`${PROPERTY_BASE}#results`}>← See our Top 100 homes</a>
            {l.sources[0]?.url && (
              <a className={s.lgSrc} href={l.sources[0].url} target="_blank" rel="noopener noreferrer nofollow">Original listing at {l.sources[0].name} ↗</a>
            )}
          </aside>
        </header>

        <section className={s.lpStack}>
          <div className={s.panel}>
            <h2 className={s.panelT}>Value Score: the ten readings, plus investment potential <small className={s.estTag}>Estimate</small></h2>
            <div className={s.sheet2}>
              <Radar stats={stats} />
              <StatBars stats={stats} unknown={<CheckLocally pick={{ id: l.id, title: `${listingTitle(l)}, ${areaName(l)}`, href: listingHref(l), area: areaName(l), priceEur: l.priceEur, img: heroPhotos[0]?.src }} />} />
            </div>
            <div className={s.lpKey}><ScoreKey /><p className={s.note}>Tap <b>i</b> beside a reading to see how it is worked out and from what data.</p></div>
          </div>
          <div className={s.panel}>
            <h2 className={s.panelT}>Facts</h2>
            <dl className={s.factGrid}>
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            {l.features.length > 0 && <p className={s.tags}>{l.features.map((f) => <span key={f} className={s.tag}>{f}</span>)}</p>}
          </div>
        </section>

        <section className={s.lpGrid3}>
          <div className={s.panel}>
            <h2 className={s.panelT}>Price against the area</h2>
            {l.bench && l.eurM2 && l.sizeM2 ? (
              <>
                <div className={s.kpis}>
                  <div><b>{eur(l.eurM2)}</b><span>this listing / m²</span></div>
                  <div><b>{eur(l.bench.median)}</b><span>area middle / m²</span></div>
                  <div><b>{l.bench.n}</b><span>comparables</span></div>
                </div>
                <p className={s.note}>Fair range for {l.sizeM2} m²: {eur(l.bench.p25 * l.sizeM2)} – {eur(l.bench.p75 * l.sizeM2)} ({l.bench.scope}). Asking prices.</p>
              </>
            ) : <p className={s.note}>Not enough comparable listings to place it.</p>}
          </div>
          <div className={s.panel}>
            <h2 className={s.panelT}>Holiday let <small className={s.estTag}>Estimate</small></h2>
            {l.shortLet && (
              <div className={s.kpis}>
                {(["Cautious", "Measured", "Strong"] as const).map((k, i) => (
                  <div key={k}><b>{pct(l.shortLet!.netYield[i])}</b><span>{k} · {eur(Math.max(0, l.shortLet!.netEur[i]))}/yr</span></div>
                ))}
              </div>
            )}
            <p className={s.note}>{l.shortLet?.scope ?? "AirROI Hurghada, 1,470 listings, 12 months to Oct 2026"}. Estimated for this home from measured area data, after 30 % running costs and the compound fee; not a promise of income.</p>
          </div>
          <div className={s.panel}>
            <h2 className={s.panelT}>To get the keys</h2>
            <ul className={s.costs}>
              {l.costs.map((c) => <li key={c.label}><span>{c.label}<small>{c.note}</small></span><strong>{c.eur != null ? eur(c.eur) : "–"}</strong></li>)}
              <li className={s.costTotal}><span>Total</span><strong>{eur(total)}</strong></li>
            </ul>
          </div>
        </section>

        <section className={s.panel}>
          <ValueSlider
            title="Numbers: what it could be worth"
            priceEur={l.priceEur}
            buyCosts={proj.buyCosts}
            rentNet={proj.rent}
            growth={{ low: proj.low, base: proj.base, high: proj.high, scope: proj.scope }}
            areaValue={l.bench && l.sizeM2 ? l.bench.median * l.sizeM2 : null}
            areaName={areaName(l)}
            trend={(() => { const c = seriesForArea(l.area); const t = trendOf(c.points, 10); return t ? { ...t, name: c.area ? c.name : "Hurghada town" } : null; })()}
          />
        </section>

        {(() => {
          const ins = INSIGHTS[l.area];
          const c = seriesForArea(l.area);
          return (
            <section className={s.panel}>
              <PriceHistory
                title={c.points.length < 2 ? `Prices in ${areaName(l)} today, in euros per m² (no reliable price series)` : c.area ? `Prices in ${areaName(l)} over the years, in euros per m²` : `Prices in Hurghada town over the years, in euros per m²`}
                series={[{ id: c.id, name: c.name, points: c.points, outlook: c.outlook, rentYield: l.shortLet ? Math.max(0, l.shortLet.netYield[1]) : c.rentYield, note: c.note }]}
                note={[c.area ? "" : `No price series for ${areaName(l)} alone, so this is Hurghada town.`, ins?.now.text ?? (hrg ? COAST_NOW : ""), l.bench ? `Homes like this one nearby ask about €${Math.round(l.bench.median).toLocaleString("en-GB")}/m² on the portals today (a different measure from the line).` : ""].filter(Boolean).join(" ")}
              />
              {area && <p className={s.note}><Link className={s.textLink} href={`${PROPERTY_BASE}/area/${area.slug}`}>Full analysis of {areaName(l)}: outlook, projects, strengths and risks →</Link></p>}
            </section>
          );
        })()}

        <section className={s.lpGrid}>
          <div className={s.panel}>
            <h2 className={s.panelT}>Where it is</h2>
            {lat && lng && (
              <div className={s.gMap}>
                <iframe title={`Map of ${listingTitle(l)}`} src={`https://maps.google.com/maps?q=${lat},${lng}&t=m&z=${exact ? 16 : 14}&ie=UTF8&iwloc=&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            )}
            <p className={s.note}>{exact ? "Position from the listing or its compound." : "Area only: the listing gives no address."}</p>
            <div className={s.gLinks}>
              <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer nofollow">Open in Google Maps ↗</a>
              {lat && lng && <a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`} target="_blank" rel="noopener noreferrer nofollow">Street View ↗</a>}
              <a href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(airShort)}&destination=${q}`} target="_blank" rel="noopener noreferrer nofollow">Drive from the airport ↗</a>
            </div>
            <ConciergePitch pick={{ id: l.id, title: `${listingTitle(l)}, ${areaName(l)}`, href: listingHref(l), area: areaName(l), priceEur: l.priceEur, img: heroPhotos[0]?.src }} />
            {near && (
              <ul className={`${s.costs} ${s.mtS}`}>
                {near.beach && <li><span>{nile ? "The Nile" : "Nearest beach"}{near.beach.name && !nile && <small>{near.beach.name}</small>}</span><strong>{dist(near.beach.m)}</strong></li>}
                {near.supermarket && <li><span>Supermarket{near.supermarket.name && <small>{near.supermarket.name}</small>}</span><strong>{dist(near.supermarket.m)}</strong></li>}
                {near.pharmacy && <li><span>Pharmacy</span><strong>{dist(near.pharmacy.m)}</strong></li>}
                {near.hospital && <li><span>Hospital or clinic{near.hospital.name && <small>{near.hospital.name}</small>}</span><strong>{dist(near.hospital.m)}</strong></li>}
                <li><span>Restaurants and cafés within 600 m</span><strong>{near.eatsWithin600m}</strong></li>
                <li><span>{reg.airport.name}</span><strong>{near.airportKm.toFixed(1)} km · ~{air?.min} min</strong></li>
                <li><span>{hrg ? "Hurghada Marina" : reg.key === "marsa-alam" ? "Port Ghalib marina" : `${reg.name} Corniche`}</span><strong>{near.marinaKm.toFixed(1)} km</strong></li>
              </ul>
            )}
          </div>
          <div className={s.panel}>
            <h2 className={s.panelT}>Before you sign</h2>
            <ul className={s.flags}>
              {l.flags.map((x) => <li key={x.text} className={s[`f_${x.level}`]}>{x.text}</li>)}
              <li className={s.f_info}>Use your own lawyer, not the seller&apos;s. Ask for the registered title or the developer&apos;s land papers.</li>
            </ul>
            {area && (
              <div className={s.mtS}>
                <h3 className={s.panelT}>{areaName(l)}</h3>
                <p>{area.character}</p>
                {area.highlights?.length > 0 && <p className={s.note}><strong>Around here:</strong> {area.highlights.join(" · ")}</p>}
                {area.downsides?.length > 0 && <p className={s.note}><strong>Worth knowing:</strong> {area.downsides.join(" · ")}</p>}
                <p className={s.note}>About {area.airportMin} min from the airport.</p>
              </div>
            )}
          </div>
        </section>

        <section className={s.panel}>
          <h2 className={s.panelT}>Questions buyers ask</h2>
          <div className={s.faq}>
            {faq.map(([q2, a]) => (
              <details key={q2} open>
                <summary>{q2}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <Disclaimer />

        {similar.length > 0 && (
          <section className={s.panel}>
            <h2 className={s.panelT}>Similar in {areaName(l)}</h2>
            <ul className={s.simGrid}>
              {similar.map((x) => {
                const gx = gradeOf(statsOf(x, nearby[x.id], !!media[x.id]?.photos?.length));
                return (
                  <li key={x.id}>
                    <Link href={listingHref(x)} className={s.sim}>
                      <Grade letter={gx.letter} overall={gx.overall} size="sm" />
                      <span><b>{listingTitle(x)}{x.sizeM2 ? `, ${x.sizeM2} m²` : ""}</b><small>{x.compound ?? areaName(x)}</small></span>
                      <span className={s.simP}>{eur(x.priceEur)}<small>{x.eurM2 ? `${eur(x.eurM2)}/m²` : ""}</small></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <ReserveViewingCard compact place={areaName(l)} />
          </section>
        )}

        <div className={s.lpFoot}>
          <p>Facts from {l.sources.map((x, i) => <span key={x.url}>{i ? ", " : ""}<a href={x.url} target="_blank" rel="noopener noreferrer nofollow">{x.name}</a></span>)}, checked {l.collectedAt}. Asking prices, converted to euros at the mid-market rate of {fxDate}. {SHORTLIST_NOTE}</p>
          <div className={s.rmLine}>{viaPortal ? <>Listed at {src!.name} (the advertiser is named there)</> : <>Listed by {src?.name ?? "the agency"}</>}{photos.length ? <> · Photos: {viaPortal ? `via ${photos[0].sourceName}` : photos[0].sourceName}</> : null} · Rights holder? <RemoveListing listing={src?.url ?? l.id} /></div>
        </div>
        <ViewingBar />
      </article>
    </div>
    <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

// A Meta "Home listings" catalogue feed for the
// property prototype. Mirrors the experiences feed in lib/feeds.ts: canonical
// www host, a branded card image rendered by a route (no price printed on it),
// front-loaded names, custom labels for product sets, a cache-busting card
// version and strict CSV escaping.
//
// Which homes: READY homes only (Egypt's Consumer Protection Law 181/2018,
// Art. 15, bars advertising units before a building permit, so off-plan, under
// construction and unknown status stay out of the ads), with a Value Score of
// 80+ (computed exactly as the Explorer does, gradeOf(statsOf(...))), plus every
// READY home in Luxor and Aswan. Everything else is never in the catalogue.
//
// Images: never an agency photo. The card's numbers sit on OUR OWN photo of the
// place, softly blurred and tinted (public/dev-property/card-tiles/bg-*.jpg,
// built by scripts/build-feed-home-tiles.mjs), picked steadily per home so
// neighbouring cards differ.

import { loadAll } from "@/lib/dev-property-load";
import { BANDS, PROPERTY_BASE, areaName, gradeOf, keyNumbersOf, listingSlug, listingTitle, rankAll, regionOf, statsOf, type KeyNumber, type Listing } from "@/lib/dev-property";

/** Canonical host with www (the apex redirects; Meta rejects redirecting links). */
export const FEED_SITE = "https://www.luxorrising.com";
/** Where the listing pages live (the live /property section). */
export const FEED_PROPERTY_BASE = PROPERTY_BASE;
const UTM = "utm_source=meta&utm_medium=catalog&utm_campaign=homes";
/** Bump when the card design changes, so Meta re-downloads every image. */
export const PROPERTY_CARD_VERSION = 7;
export const MIN_SCORE = 80;

/** Our own photos per place (no agency photos, no Google Maps), 2–3 each so
 *  cards from one town don't all look alike in the ad carousel. */
const BG = (...f: string[]) => f.map((x) => `/dev-property/feed-bg/${x}.jpg`);
const RESORT = BG("resort", "resort-2", "resort-3");
export const PLACE_BGS: Record<string, string[]> = {
  Luxor: BG("luxor", "luxor-2", "luxor-3"),
  Aswan: BG("aswan"), // only the photo confirmed as Aswan
  Hurghada: BG("hurghada", "hurghada-2", "hurghada-3"),
  "El Gouna": RESORT,
  "Sahl Hasheesh": RESORT,
  "Makadi Bay": RESORT,
  "Soma Bay": RESORT,
  "Marsa Alam": BG("sea", "sea-2", "resort-3"),
};
/** A card slot: one of the listing's key numbers, or (plain) a price tile with no meter. */
export type CardKey = KeyNumber & { missing: boolean; plain?: boolean };
/** The card says "Not enough data" rather than print a number we can't stand behind:
 *  no comparables, no rent data (investment and rent lean on it), or a rent or
 *  return of 0.0 %. Return without rent data is the price-growth figure the page
 *  prints. Slots that would read "Not enough data" show the price, then the price
 *  per m², instead; only if those are missing too does the slot say so. */
function cardKeys(l: Listing): CardKey[] {
  const noRent = !l.shortLet || !(l.shortLet.netYield[1] > 0);
  const zero = (v: string) => /^−?0\.0 %$/.test(v);
  const keys: CardKey[] = keyNumbersOf(l).map((x) => ({
    ...x,
    missing: x.v === "–" || (noRent && (x.k === "Investment" || x.k === "Net rent")) || ((x.k === "Net rent" || x.k === "Return") && zero(x.v)),
  }));
  const spare: CardKey[] = [];
  const money = (v: number) => `€ ${Math.round(v).toLocaleString("en-GB")}`;
  if (l.priceEur) spare.push({ k: "Price", v: money(l.priceEur), sub: "", score: null, tone: "mid", missing: false, plain: true });
  if (l.eurM2) spare.push({ k: "Price per m²", v: money(l.eurM2), sub: "", score: null, tone: "mid", missing: false, plain: true });
  return keys.map((x) => (x.missing && spare.length ? spare.shift()! : x));
}
/** The first photo of each place (index and area images). */
export const PLACE_BG: Record<string, string> = Object.fromEntries(Object.entries(PLACE_BGS).map(([k, v]) => [k, v[0]]));
/** A steady pick per home (same id, same photo), spread across the place's photos. */
export function bgFor(place: string, id: string): string {
  const list = PLACE_BGS[place] ?? PLACE_BGS.Hurghada;
  // FNV-1a with a final mix, so neighbouring ids still land on different photos.
  let h = 2166136261;
  for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  h ^= h >>> 12;
  return list[(h >>> 0) % list.length];
}

/** The place a buyer searches for: Luxor, Aswan, Marsa Alam, a resort town, or Hurghada for its districts. */
export function placeOf(l: Listing): string {
  const a = areaName(l);
  if (/^(Luxor|Aswan|Marsa Alam|El Gouna|Sahl Hasheesh|Makadi Bay|Soma Bay)$/.test(a)) return a;
  return "Hurghada";
}

export type PropertyCard = {
  kicker: string; // "Mubarak / Arabia · Hurghada"
  headline: string; // "2-bed apartment"
  facts: string; // "96 m² · 310 m to the beach · Ready"
  score: number;
  band: string;
  bg: string;
  /** The blurred background: our own photo of the place (never an agency photo). */
  photo: string;
  rank: number;
  total: number;
  /** The four key numbers of the listing page's summary column; missing = shown as "Not enough data". */
  keys: CardKey[];
};

export type PropertyFeedItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  url: string;
  place: string;
  district: string;
  lat: number | null;
  lng: number | null;
  beds: number | null;
  baths: number | null;
  size: number | null;
  type: string;
  yearBuilt: number | null;
  score: number;
  band: string;
  rank: number;
  set: "score-80plus" | "all-in-place";
  card: PropertyCard;
};

const clean = (s?: string | null) => String(s ?? "").replace(/\s+/g, " ").trim();
const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;

const META_TYPE: Record<string, string> = {
  studio: "apartment", apartment: "apartment", penthouse: "apartment", duplex: "apartment", chalet: "apartment",
  villa: "house", townhouse: "townhouse", other: "other",
};

const beachLine = (m: number | null) => (m == null ? null : m <= 50 ? "on the beach" : m < 1000 ? `${Math.round(m / 10) * 10} m to the beach` : `${(m / 1000).toFixed(1)} km to the beach`);
const statusLine = (s: Listing["status"], year: number | null) =>
  s === "ready" ? "Ready" : s === "off-plan" ? `Off-plan${year ? `, due ${year}` : ""}` : s === "under construction" ? `Under construction${year ? `, due ${year}` : ""}` : null;

export const priceBand = (v: number) => (v < 50000 ? "under 50k" : v < 100000 ? "50-100k" : v < 250000 ? "100-250k" : "250k+");
export const rankBucket = (r: number) => (r <= 10 ? "top10" : r <= 50 ? "top50" : r <= 100 ? "top100" : "other");

export const cardVersion = (card: PropertyCard): string => {
  let h = 5381;
  for (const ch of JSON.stringify([PROPERTY_CARD_VERSION, card])) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return h.toString(36);
};

export async function getPropertyFeed(): Promise<PropertyFeedItem[]> {
  const { listings, media, nearby } = await loadAll();
  const ranked = rankAll(listings, media, nearby);
  const rankOf = new Map(ranked.map((r) => [r.l.id, r.rank]));
  const out: PropertyFeedItem[] = [];
  for (const l of listings) {
    const g = gradeOf(statsOf(l, nearby[l.id], !!media[l.id]?.photos?.length));
    const place = placeOf(l);
    const inPlace = place === "Luxor" || place === "Aswan";
    if (l.status !== "ready") continue; // no ads for homes without a finished building
    if (g.overall < MIN_SCORE && !inPlace) continue;
    if (!l.priceEur || !l.sources?.length) continue;
    const district = areaName(l);
    const title = listingTitle(l);
    const where = [clean(l.compound), district !== place ? district : null, place].filter(Boolean).join(", ");
    const beach = regionOf(l.area).key === "luxor" || regionOf(l.area).key === "aswan" ? null : beachLine(nearby[l.id]?.beach?.m ?? l.distanceToBeachM);
    const status = statusLine(l.status, l.deliveryYear);
    const facts = [l.sizeM2 ? `${l.sizeM2} m²` : null, beach, status].filter(Boolean) as string[];
    const rank = rankOf.get(l.id) ?? 0;
    const desc = [
      `${title} for sale in ${where}, Egypt${l.sizeM2 ? `, ${l.sizeM2} m²` : ""}${l.eurM2 ? ` (${eur(l.eurM2)}/m²)` : ""}.`,
      [l.bedrooms ? `${l.bedrooms} bedroom${l.bedrooms === 1 ? "" : "s"}` : null, l.bathrooms ? `${l.bathrooms} bathroom${l.bathrooms === 1 ? "" : "s"}` : null, beach, status ? status.toLowerCase() : null].filter(Boolean).join(", ").replace(/^./, (c) => c.toUpperCase()) + ".",
      `Luxor Rising Value Score ${g.overall}/100 (${g.band}), our own estimate from public data; #${rank} of ${ranked.length.toLocaleString("en-GB")} homes we read.`,
      "Listed by a local agency; we link to the original listing.",
      "We arrange viewing days: we book registered agencies, interpret every conversation in Arabic and check each home with you. The day costs the same whether you buy or not.",
    ]
      .filter((x) => x && x !== ".")
      .join(" ");
    out.push({
      id: l.id,
      // Name front-loaded: what it is, then where.
      name: `${title}${l.sizeM2 ? `, ${l.sizeM2} m²` : ""} for sale in ${district !== place ? `${district}, ` : ""}${place}`,
      description: desc,
      price: Math.round(l.priceEur),
      url: `${FEED_SITE}${FEED_PROPERTY_BASE}/${listingSlug(l)}?${UTM}`,
      place,
      district,
      lat: l.lat,
      lng: l.lng,
      beds: l.bedrooms,
      baths: l.bathrooms,
      size: l.sizeM2,
      type: META_TYPE[l.type] ?? "other",
      yearBuilt: l.status === "ready" && l.deliveryYear && l.deliveryYear <= 2026 ? l.deliveryYear : null,
      score: g.overall,
      band: g.band,
      rank,
      set: g.overall >= MIN_SCORE ? "score-80plus" : "all-in-place",
      card: {
        kicker: district !== place ? `${district} · ${place}` : `${place} · Egypt`,
        headline: title,
        facts: facts.join(" · "),
        score: g.overall,
        band: g.band,
        bg: bgFor(place, l.id),
        photo: bgFor(place, l.id).replace("/feed-bg/", "/card-tiles/bg-"),
        rank,
        total: ranked.length,
        keys: cardKeys(l),
      },
    });
  }
  return out.sort((a, b) => a.rank - b.rank);
}

const esc = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const FEED_COLUMNS = [
  "home_listing_id", "name", "description", "availability", "price", "url",
  "image[0].url", "image[0].tag[0]",
  "address.addr1", "address.city", "address.region", "address.country", "address.postal_code",
  "latitude", "longitude", "neighborhood[0]",
  "num_beds", "num_baths", "area_size", "area_unit", "property_type", "listing_type", "year_built",
  "custom_label_0", "custom_label_1", "custom_label_2", "custom_label_3", "custom_label_4",
] as const;

const REGION_OF_PLACE = (p: string) => (p === "Luxor" ? "Luxor Governorate" : p === "Aswan" ? "Aswan Governorate" : "Red Sea Governorate");

export function feedRows(items: PropertyFeedItem[], paused = false): string[][] {
  return items.map((p) => [
    p.id,
    p.name,
    p.description,
    // paused in the CMS ("Show homes for sale in the feeds" off): Meta stops showing them
    paused ? "off_market" : "for_sale",
    `${p.price} EUR`,
    p.url,
    `${FEED_SITE}/api/feed-card-home/${encodeURIComponent(p.id)}?v=${cardVersion(p.card)}`,
    "Luxor Rising card",
    // No street addresses in the listings: the district stands in for addr1.
    p.district,
    p.place === "Hurghada" ? "Hurghada" : p.place,
    REGION_OF_PLACE(p.place),
    "Egypt",
    "",
    p.lat != null ? String(p.lat) : "",
    p.lng != null ? String(p.lng) : "",
    p.district,
    p.beds != null ? String(p.beds) : "",
    p.baths != null ? String(p.baths) : "",
    p.size != null ? String(p.size) : "",
    p.size != null ? "sq_m" : "",
    p.type,
    "for_sale_by_agent",
    p.yearBuilt ? String(p.yearBuilt) : "",
    p.place,
    p.band,
    p.set,
    priceBand(p.price),
    rankBucket(p.rank),
  ]);
}

export async function buildPropertyCsv(paused = false): Promise<string> {
  const rows = feedRows(await getPropertyFeed(), paused);
  return [FEED_COLUMNS.join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n") + "\n";
}

export const BAND_NAMES = BANDS.map((b) => b.name);

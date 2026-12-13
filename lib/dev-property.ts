// The property search for Hurghada, Marsa Alam, Luxor and Aswan (/property). Reads the
// collected public listings (facts only, with links to the source) and
// adds the "honest reading": price in EUR, area benchmark, short-let estimate,
// buying costs, residency tier and risk flags.

export type RawListing = {
  id: string;
  sources: { name: string; url: string }[];
  type: "studio" | "apartment" | "penthouse" | "duplex" | "villa" | "townhouse" | "chalet" | "other";
  district: string | null;
  compound: string | null;
  developer: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  sizeM2: number | null;
  price: number;
  currency: string;
  floor: number | null;
  floorsTotal: number | null;
  view: string | null;
  distanceToBeachM: number | null;
  beach: "private" | "shared" | "public" | null;
  pool: boolean | null;
  furnished: "furnished" | "partly" | "unfurnished" | null;
  status: "ready" | "off-plan" | "under construction" | null;
  deliveryYear: number | null;
  paymentPlan: { downPct: number | null; years: number | null } | null;
  maintenanceFee: { amount: number; currency: string; per: string } | null;
  features: string[];
  listedDate: string | null;
  lat: number | null;
  lng: number | null;
  language: string;
  collectedAt: string;
};

export type Rates = Record<string, number>; // 1 EUR = rates[cur]

export type Listing = RawListing & {
  priceEur: number;
  priceUsd: number;
  eurM2: number | null;
  area: string; // the district we benchmark against
  bench: { median: number; p25: number; p75: number; n: number; scope: string } | null;
  delta: number | null; // vs area median €/m², e.g. -0.12 = 12% below
  confidence: "high" | "medium" | "low";
  shortLet: { adrEur: number; occ: [number, number, number]; grossEur: [number, number, number]; netEur: [number, number, number]; netYield: [number, number, number]; scope: string } | null;
  costs: { label: string; eur: number | null; note: string }[];
  residency: 0 | 1 | 3 | 5; // years of residency the USD price qualifies for
  flags: { level: "info" | "watch" | "risk"; text: string }[];
  score: number;
  scoreParts: { label: string; pts: number }[];
  daysListed: number | null;
  loc?: { hub: string; hubKm: number; sights: number; exact: boolean } | null; // set by the loader
  liv?: Living | null; // set by the loader
};

// ---- Regions: two on the Red Sea, two on the Nile ----
export type RegionKey = "hurghada" | "marsa-alam" | "luxor" | "aswan";
export type Region = {
  key: RegionKey;
  name: string;
  water: "sea" | "nile";
  airport: { code: string; name: string; lat: number; lng: number };
  /** Foreign ownership in one line (checked against research_notes/, Dec 2026). */
  law: string;
  centre: { lat: number; lng: number };
};
export const REGIONS: Record<RegionKey, Region> = {
  hurghada: { key: "hurghada", name: "Hurghada", water: "sea", airport: { code: "HRG", name: "Hurghada Airport (HRG)", lat: 27.1783, lng: 33.7994 }, centre: { lat: 27.2226, lng: 33.8307 }, law: "Red Sea tourist areas follow a 2005 decree: foreigners buy like Egyptians after a security approval and may resell straight away." },
  "marsa-alam": { key: "marsa-alam", name: "Marsa Alam", water: "sea", airport: { code: "RMF", name: "Marsa Alam Airport (RMF)", lat: 25.5571, lng: 34.5837 }, centre: { lat: 25.535, lng: 34.632 }, law: "Red Sea tourist areas follow a 2005 decree: foreigners buy like Egyptians after a security approval and may resell straight away." },
  luxor: { key: "luxor", name: "Luxor", water: "nile", airport: { code: "LXR", name: "Luxor Airport (LXR)", lat: 25.671, lng: 32.7066 }, centre: { lat: 25.6995, lng: 32.639 }, law: "Outside the Red Sea tourist areas the general rules apply (Law 230/1996): up to two homes for living in, no resale for five years, no farmland, and no plots in areas classed as historical." },
  aswan: { key: "aswan", name: "Aswan", water: "nile", airport: { code: "ASW", name: "Aswan Airport (ASW)", lat: 23.9644, lng: 32.82 }, centre: { lat: 24.0889, lng: 32.8998 }, law: "Outside the Red Sea tourist areas the general rules apply (Law 230/1996): up to two homes for living in, no resale for five years, no farmland, and no plots in areas classed as historical." },
};
export const REGION_ORDER: RegionKey[] = ["hurghada", "marsa-alam", "luxor", "aswan"];

// Hurghada's districts north → south along the coast, then the other three regions.
export const COAST: { name: string; note: string; lat: number; lng: number; region?: RegionKey }[] = [
  { name: "El Gouna", note: "Lagoon town, own marina, highest prices", lat: 27.3935, lng: 33.6782 },
  { name: "Al Ahyaa", note: "North Hurghada, new builds near the sea", lat: 27.2935, lng: 33.7445 },
  { name: "El Helal", note: "Between the old town and the north", lat: 27.262, lng: 33.795 },
  { name: "Dahar", note: "Old town, souq, local prices", lat: 27.244, lng: 33.8195 },
  { name: "Hadaba", note: "Hill above Dahar, sea views", lat: 27.229, lng: 33.837 },
  { name: "Sekalla", note: "Centre, walkable, older stock", lat: 27.2235, lng: 33.842 },
  { name: "El Mamsha", note: "Promenade, sea-front compounds", lat: 27.203, lng: 33.839 },
  { name: "El Kawther", note: "Residential, popular with Europeans", lat: 27.198, lng: 33.813 },
  { name: "Intercontinental", note: "Hotel strip, beach access", lat: 27.18, lng: 33.833 },
  { name: "Village Road", note: "Busy strip, shops and hotels", lat: 27.19, lng: 33.831 },
  { name: "Mubarak / Arabia", note: "Arabia area, mid-rise compounds", lat: 27.165, lng: 33.825 },
  { name: "Magawish", note: "Quieter south, sea-front land", lat: 27.135, lng: 33.827 },
  { name: "Sahl Hasheesh", note: "Planned bay, promenade, resort living", lat: 27.042, lng: 33.883 },
  { name: "Makadi Bay", note: "Resort bay, 30 min south", lat: 26.989, lng: 33.899 },
  { name: "Soma Bay", note: "Golf and kite peninsula, 45 min south", lat: 26.848, lng: 33.989 },
  { name: "Marsa Alam", note: "Port Ghalib marina and quiet reef bays, 3½ h south of Hurghada", lat: 25.535, lng: 34.632, region: "marsa-alam" },
  { name: "Luxor", note: "On the Nile: temples, village gardens and the Theban hills", lat: 25.7, lng: 32.63, region: "luxor" },
  { name: "Aswan", note: "Nubian Nile town with granite islands and winter sun", lat: 24.089, lng: 32.9, region: "aswan" },
];
/** The region an area belongs to (Hurghada's districts and resorts are all "hurghada"). */
export function regionOf(area: string | null | undefined): Region {
  const c = COAST.find((x) => x.name === area);
  return REGIONS[c?.region ?? "hurghada"];
}

const DISTRICT_ALIASES: [RegExp, string][] = [
  // The Nile and the deep south first, so "centre" or "old town" in a Luxor address stays in Luxor.
  [/luxor|lu[qk]sor|ramla|gezira|djorf|gorf|medinet habu|\bhabu\b|qurna|gurna|memnon|bairat|baairat|karnak|baharuba|\btod\b|kabawy/i, "Luxor"],
  [/aswan|koubanya|kubaniya|elephantine|soheil/i, "Aswan"],
  [/marsa ?alam|ghalib|coraya|abu dabbab|wadi el gemal/i, "Marsa Alam"],
  [/gouna/i, "El Gouna"],
  [/ahya|ahyaa|ahiaa/i, "Al Ahyaa"],
  [/helal|hilal/i, "El Helal"],
  [/dahar|downtown|old town/i, "Dahar"],
  [/hadaba/i, "Hadaba"],
  [/sekalla|sakkala|sakala|center|centre/i, "Sekalla"],
  [/mamsha|promenade/i, "El Mamsha"],
  [/kawther|kawthar|kauther|kosar/i, "El Kawther"],
  [/intercontinental|inter ?conti|hotels? (area|zone)/i, "Intercontinental"],
  [/village road|sheraton/i, "Village Road"],
  [/arabia|mubarak|mubark|el ?nasr/i, "Mubarak / Arabia"],
  [/magawish|mega ?wish|hurghada south/i, "Magawish"],
  [/sahl|hasheesh|hashish/i, "Sahl Hasheesh"],
  [/makadi/i, "Makadi Bay"],
  [/soma|almaza/i, "Soma Bay"],
];

export function normDistrict(d: string | null): string {
  if (!d) return "Hurghada (area not stated)";
  for (const [re, name] of DISTRICT_ALIASES) if (re.test(d)) return name;
  return d;
}

const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const quant = (a: number[], q: number) => {
  const s = [...a].sort((x, y) => x - y);
  const i = (s.length - 1) * q;
  const lo = Math.floor(i), hi = Math.ceil(i);
  return s[lo] + (s[hi] - s[lo]) * (i - lo);
};

const isHouse = (t: string) => t === "villa" || t === "townhouse";

// Short-let base: AirROI, Hurghada, 12 months to Oct 2026 (1,470 listings):
// occupancy 35.9 %, average daily rate EGP 4,087. El Gouna: occupancy 45.7 %
// on only 37 listings. Everything else is a scaled assumption, labelled so.
// Revenue is calibrated on the measured median 1-bed income (EGP 135k a year);
// the average listing earns EGP 291k, which is the "strong" end.
// Luxor: AirROI, 281 listings, 12 months to Oct 2026: occupancy 31 %, average
// revenue EGP 264k. Aswan: AirROI, 49 listings, Nov 2025–Oct 2026: 23.8 %,
// average EGP 173k. Marsa Alam: AirROI, only 38 listings to May 2025, 16.7 %
// and EGP 415k (mostly villas). Their 1-bed income is scaled from the average
// with Hurghada's median-to-average ratio (135k / 291k): our assumption.
const SHORTLET = {
  hurghada: { occ: 0.359, rev1bedEgp: 135000, scope: "AirROI Hurghada, 1,470 listings, 12 months to Oct 2026" },
  gouna: { occ: 0.457, rev1bedEgp: 135000 * 2.5, scope: "AirROI El Gouna, 37 listings (thin), Oct 2026" },
  "marsa-alam": { occ: 0.25, rev1bedEgp: 115000, scope: "AirROI Marsa Alam, 38 listings (thin), 12 months to May 2025; 1-bed income is our estimate" },
  luxor: { occ: 0.31, rev1bedEgp: 122000, scope: "AirROI Luxor, 281 listings, 12 months to Oct 2026; 1-bed income scaled from the average (our assumption)" },
  aswan: { occ: 0.238, rev1bedEgp: 80000, scope: "AirROI Aswan, 49 listings (thin), Nov 2025–Oct 2026; 1-bed income scaled from the average (our assumption)" },
};
export const SHORTLET_URL: Record<RegionKey, string> = {
  hurghada: "https://www.airroi.com/airbnb-data/egypt/red-sea-governorate/hurghada",
  "marsa-alam": "https://www.airroi.com/airbnb-data/egypt/red-sea-governorate/marsa-alam",
  luxor: "https://airroi.com/airbnb-data/egypt/luxor",
  aswan: "https://airroi.com/airbnb-data/egypt/aswan-governorate/aswan",
};
const BED_FACTOR = (beds: number | null, type: string) => {
  if (isHouse(type)) return 3.2;
  if (beds == null) return 1;
  return [0.8, 1, 1.5, 2][Math.min(beds, 3)] ?? 2;
};

// One unit listed by several agencies → one record, all sources kept.
function dedupe(raw: RawListing[], toEur: (v: number, c: string) => number): RawListing[] {
  const out: RawListing[] = [];
  const seenIds = new Set<string>();
  for (const r of raw) {
    if (!r || typeof r.price !== "number" || seenIds.has(r.id)) continue;
    seenIds.add(r.id);
    const e = toEur(r.price, r.currency);
    const twin = out.find(
      (o) =>
        o.sizeM2 != null && o.sizeM2 === r.sizeM2 && o.bedrooms === r.bedrooms &&
        normDistrict(o.district) === normDistrict(r.district) &&
        (!o.compound || !r.compound || o.compound.toLowerCase() === r.compound.toLowerCase()) &&
        Math.abs(toEur(o.price, o.currency) - e) / e < 0.03
    );
    if (twin) {
      for (const s of r.sources ?? []) if (!twin.sources.some((x) => x.url === s.url)) twin.sources.push(s);
      for (const key of ["compound", "view", "distanceToBeachM", "floor", "status", "pool", "furnished", "beach", "developer"] as const)
        if (twin[key] == null && r[key] != null) (twin as Record<string, unknown>)[key] = r[key];
      continue;
    }
    out.push({ ...r, sources: [...(r.sources ?? [])], features: r.features ?? [] });
  }
  return out;
}

export function enrich(input: RawListing[], rates: Rates, today = new Date("2026-12-08")): Listing[] {
  const toEur = (v: number, cur: string) => (cur === "EUR" ? v : v / (rates[cur] ?? NaN));
  const raw = dedupe(input, toEur);
  const base = raw
    .map((r) => {
      const priceEur = Math.round(toEur(r.price, r.currency));
      const area = normDistrict(r.district);
      const eurM2 = r.sizeM2 && r.sizeM2 > 15 ? priceEur / r.sizeM2 : null;
      return { r, priceEur, area, eurM2 };
    })
    // Under €10k or €300/m² is almost always a deposit or instalment shown as the price.
    .filter((x) => Number.isFinite(x.priceEur) && x.priceEur >= 10000 && (x.eurM2 == null || x.eurM2 >= 300));

  // Benchmarks: area × (flat | house), fall back to the whole region for the class.
  const groups = new Map<string, number[]>();
  for (const x of base) {
    if (x.eurM2 == null) continue;
    const cls = isHouse(x.r.type) ? "house" : "flat";
    for (const k of [`${x.area}|${cls}`, `*${regionOf(x.area).key}|${cls}`]) {
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k)!.push(x.eurM2);
    }
  }
  const benchFor = (area: string, cls: string) => {
    const own = groups.get(`${area}|${cls}`) ?? [];
    const all = groups.get(`*${regionOf(area).key}|${cls}`) ?? [];
    const use = own.length >= 5 && !area.startsWith("Hurghada (") ? own : all;
    if (use.length < 3) return null;
    return {
      median: median(use),
      p25: quant(use, 0.25),
      p75: quant(use, 0.75),
      n: use.length,
      scope: own.length >= 5 && !area.startsWith("Hurghada (") ? `${area}, ${cls === "house" ? "villas & townhouses" : "apartments"}` : `all ${regionOf(area).name} area, ${cls === "house" ? "villas & townhouses" : "apartments"}`,
    };
  };

  const eurUsd = rates.USD ?? 1.16;
  const eurEgp = rates.EGP ?? 62;

  return base.map(({ r, priceEur, area, eurM2 }) => {
    const cls = isHouse(r.type) ? "house" : "flat";
    const bench = benchFor(area, cls);
    const delta = bench && eurM2 ? (eurM2 - bench.median) / bench.median : null;
    const ownN = (groups.get(`${area}|${cls}`) ?? []).length;
    const confidence: Listing["confidence"] = !bench || !eurM2 ? "low" : ownN >= 15 ? "high" : ownN >= 5 ? "medium" : "low";

    // Short-let estimate
    const reg = regionOf(area);
    const src = area === "El Gouna" ? SHORTLET.gouna : SHORTLET[reg.key];
    const viewF = r.view === "sea" || r.view === "nile" ? 1.15 : r.view === "partial sea" ? 1.07 : 1;
    const occ: [number, number, number] = [Math.max(0.22, src.occ - 0.1), src.occ, Math.min(0.65, src.occ + 0.15)];
    const mid = (src.rev1bedEgp / eurEgp) * BED_FACTOR(r.bedrooms, r.type) * viewF;
    const gross = [mid * 0.7, mid, mid * 2.1] as [number, number, number];
    const adrEur = mid / (365 * src.occ);
    const feeEur = maintenanceEur(r, eurEgp, eurUsd);
    // 20 % platform + management, 10 % cleaning/utilities/wear, then the compound fee.
    const net = gross.map((g) => g * 0.7 - (feeEur ?? priceEur * 0.008)) as [number, number, number];
    const shortLet = {
      adrEur,
      occ,
      grossEur: gross,
      netEur: net,
      netYield: net.map((n) => n / priceEur) as [number, number, number],
      scope: src.scope + (OUTSIDE_TOWN.includes(area) ? `; no own data for ${area}, Hurghada used (assumption)` : ""),
    };

    const priceUsd = priceEur * eurUsd;
    // Only a finished home can be registered, and only a registered home counts
    // towards residency: off-plan and under-construction homes get no tier.
    const residency: Listing["residency"] = r.status !== "ready" ? 0 : priceUsd >= 200000 ? 5 : priceUsd >= 100000 ? 3 : priceUsd >= 50000 ? 1 : 0;

    const costs: Listing["costs"] = [
      { label: "Asking price", eur: priceEur, note: `${fmtMoney(r.price, r.currency)} as listed` },
      { label: "Independent lawyer & title check", eur: Math.max(600, Math.round(priceEur * 0.01)), note: "Assumption: about 1 %, min. €600" },
      { label: "Registration fee", eur: Math.round(2000 / eurEgp), note: "Fixed EGP 500–2,000 by floor area" },
      { label: "Maintenance deposit (if the compound asks)", eur: Math.round(priceEur * 0.05), note: "Often 5–10 % at hand-over; ask before you sign" },
    ];
    if (feeEur) costs.push({ label: "Yearly compound fee", eur: Math.round(feeEur), note: "As listed, every year" });

    const flags: Listing["flags"] = [];
    if (r.status === "off-plan" || r.status === "under construction")
      flags.push({ level: "risk", text: `Not built yet${r.deliveryYear ? ` (delivery ${r.deliveryYear})` : ""}. Delays of years are common; pay in stages, never in full.` });
    if (!r.sizeM2) flags.push({ level: "watch", text: "No floor area given, so the price can't be compared fairly." });
    if (r.currency === "EGP") flags.push({ level: "watch", text: "Priced in Egyptian pounds: the euro price moves with the exchange rate." });
    if (!r.compound) flags.push({ level: "info", text: "Compound not named. Ask which one, then check its developer and fees." });
    if (r.beach === "private") flags.push({ level: "info", text: "\"Private beach\" is the seller's claim. Ask for the beach contract and the walking route." });
    if (delta != null && delta < -0.3) flags.push({ level: "watch", text: "Far below the area level. Could be a real deal, or missing facts: confirm size, floor and title." });
    if (reg.key === "luxor" || reg.key === "aswan") flags.push({ level: "watch", text: reg.law + " Check the plot with your own lawyer." });
    if (residency > 0) flags.push({ level: "info", text: `At this price, a ${residency}-year residency is reported to be possible once the home is registered, if paid in foreign currency from abroad (check with a lawyer).` });

    const daysListed = r.listedDate ? Math.round((today.getTime() - new Date(r.listedDate).getTime()) / 86400000) : null;
    if (daysListed != null && daysListed > 180) flags.push({ level: "watch", text: `Listed ${Math.round(daysListed / 30)} months ago: room to negotiate, or a reason it hasn't sold.` });

    // Transparent score (0–100)
    const parts: { label: string; pts: number }[] = [];
    if (delta != null) parts.push({ label: delta <= 0 ? `${Math.round(-delta * 100)} % below area €/m²` : `${Math.round(delta * 100)} % above area €/m²`, pts: Math.round(Math.max(-20, Math.min(25, -delta * 80))) });
    if (r.distanceToBeachM != null) parts.push({ label: `${r.distanceToBeachM} m to the beach`, pts: r.distanceToBeachM <= 300 ? 10 : r.distanceToBeachM <= 800 ? 5 : 0 });
    if (r.view === "sea") parts.push({ label: "Sea view", pts: 6 });
    else if (r.view === "partial sea") parts.push({ label: "Partial sea view", pts: 3 });
    if (r.status === "ready") parts.push({ label: "Ready to move in", pts: 6 });
    if (r.status === "off-plan" || r.status === "under construction") parts.push({ label: "Not built yet", pts: -8 });
    if (r.pool) parts.push({ label: "Pool", pts: 3 });
    parts.push({ label: `Data confidence: ${confidence}`, pts: confidence === "high" ? 5 : confidence === "medium" ? 2 : -6 });
    const score = Math.max(0, Math.min(100, Math.round(40 + parts.reduce((s, p) => s + p.pts, 0))));

    return { ...r, priceEur, priceUsd, eurM2, area, bench, delta, confidence, shortLet, costs, residency, flags, score, scoreParts: parts, daysListed };
  });
}

const OUTSIDE_TOWN = ["Sahl Hasheesh", "Makadi Bay", "Soma Bay"];

function maintenanceEur(r: RawListing, eurEgp: number, eurUsd: number): number | null {
  const m = r.maintenanceFee;
  if (!m) return null;
  const perCur = m.currency === "EUR" ? 1 : m.currency === "USD" ? 1 / eurUsd : m.currency === "EGP" ? 1 / eurEgp : null;
  if (perCur == null) return null;
  const yearly = m.per === "month" ? m.amount * 12 : m.per === "m2/year" ? m.amount * (r.sizeM2 ?? 0) : m.amount;
  return yearly * perCur;
}

export function fmtMoney(v: number, cur: string) {
  const sym: Record<string, string> = { EUR: "€", USD: "$", GBP: "£" };
  const n = Math.round(v).toLocaleString("en-GB");
  return sym[cur] ? `${sym[cur]}${n}` : `${cur} ${n}`;
}

// ---- Extra material (top 100 dossier, area pack, nearby places) ----
export type Media = {
  photos: { file: string; sourceName: string; sourceUrl: string }[];
  coords: { lat: number; lng: number; precision: string } | null;
  facts: Partial<RawListing> & { yearBuilt?: number; titleFacts?: string[] };
  amenities: string[];
  note?: string | null;
};
export type AreaPack = {
  slug: string;
  lat: number;
  lng: number;
  character: string;
  highlights: string[];
  buyers: string;
  downsides: string[];
  airportKm: number;
  airportMin: number;
  marinaKm: number;
  photos: { file: string; author: string; license: string; licenseUrl: string; pageUrl: string; nearby: boolean }[];
};
type Near = { name?: string | null; m: number } | null;
export type Nearby = {
  lat: number;
  lng: number;
  precision: string;
  beach: Near;
  supermarket: Near;
  pharmacy: Near;
  hospital: Near;
  eatsWithin600m: number;
  airportKm: number;
  marinaKm: number;
};

/** Fill gaps in a listing from its dossier, never overwrite what the listing says. */
export function applyMedia(raw: RawListing[], media: Record<string, Media>): RawListing[] {
  return raw.map((r) => {
    const m = media[r.id];
    if (!m) return r;
    const out = { ...r } as Record<string, unknown>;
    for (const [k, v] of Object.entries(m.facts ?? {})) if (out[k] == null && v != null) out[k] = v;
    if ((out.lat == null || out.lng == null) && m.coords) {
      out.lat = m.coords.lat;
      out.lng = m.coords.lng;
    }
    out.features = [...new Set([...(r.features ?? []), ...(m.amenities ?? [])])];
    const fu = String(out.furnished ?? "").toLowerCase();
    if (fu) out.furnished = /part|semi/.test(fu) ? "partly" : /un|no/.test(fu) ? "unfurnished" : "furnished";
    return out as RawListing;
  });
}

// ---- Stat sheet: neutral 0–100 readings, like a character sheet ----
/** How each Value Score reading is worked out (shown in the "i" boxes and filter tips). */
export const STAT_HOW: Record<string, string> = {
  price: "The home's price per m² against the middle asking price per m² of comparable homes in the same area (apartments with apartments, villas with villas). At the middle it scores 50; every 1 % cheaper adds a point, every 1 % dearer takes one off.",
  beach: "Distance to the nearest beach, or in Luxor and Aswan to the Nile bank. Within 150 m scores 100; each further 24 m takes a point off, so 2.5 km scores 0.",
  let: "Expected net holiday-let return a year, after 30 % for platform, management and cleaning and the compound fee. 7 % net or more scores 100; 3.5 % scores 50.",
  location: "Closeness to a town centre (marina, promenade or old town) counts 60 %: within 500 m is full marks, each further km takes 12 points off. Things to do within 1.5 km count 40 %: beaches, marinas, dive centres, restaurants, cafés and malls; 40 or more is full marks.",
  ready: "Built and ready scores 100, under construction 45, off-plan 25. Delays of years are common on the coast, so a finished home carries less risk.",
  airport: "Distance to the region's international airport: Hurghada (HRG), Marsa Alam (RMF), Luxor (LXR) or Aswan (ASW). Within 5 km scores 100; each further km takes 2.5 points off. Drive time assumes roads 1.3 × the straight line at about 45 km/h.",
  living: "Everyday life within reach, from places mapped in OpenStreetMap: a supermarket (30 %, full marks within 300 m), a pharmacy (20 %, full marks within 300 m), a clinic or hospital (20 %, full marks within 1 km), places to eat within 600 m (20 %, 15 or more is full marks) and a school (10 %, full marks within 1.5 km). Each step further takes points off.",
  standard: "How close the home and its compound come to what a European buyer expects, from the listing and its photos: 24-hour security and a pool (15 points each), furnished (15, partly 7), a lift where one is needed, parking, a gym or spa, a named developer and a registered (green) contract (10 each), and a balcony, terrace or garden (5). What a listing does not say earns nothing, so thin listings score lower.",
  modern: "How new the building is. The year comes from the listing's delivery year, or our table of compound build years (first homes finished, from dated reports and project pages), or 2027 for a home stated as off-plan or under construction. Built this year or later scores 100; each year older takes 4 points off, down to 15 for 21 years or more. A listing that calls the home brand new, modern, renovated or fully finished adds 5, or scores 70 when we know no year. With no year and no such words it is unknown. Not scored because we cannot see them: registration, service fees, the developer's record, finishing level and orientation. Ask for each before you pay.",
  invest: "Kept out of the score because it reuses some of the same readings. It weighs what makes a home a sound investment, from data we hold: estimated net holiday-let return (35 %, 7 % net or more is full marks), price headroom against the area's middle €/m² (25 %; at the middle 50, 20 % below about 80), the area's euro price path in our base case (15 %: integrated resorts 80, Hurghada town and Marsa Alam 60, Luxor and Aswan 40), resale depth, from how many comparable homes are for sale in the area (15 %; 200 or more is full marks) and build risk, from whether it is built and how new it is (10 %). Unknowns count as 40. The figure beside it is our base-case return a year over 10 years: rent after costs plus the area's price path, minus buying costs. An estimate, not a forecast or advice.",
  data: "How much of the reading rests on real data: enough comparable listings (up to 60), the listing's own photos (20) and an exact map pin (20). Missing data is a risk, so it lowers the score.",
};

export type Stat = { key: string; label: string; value: number | null; shown: string; note: string; how: string; data: string };
const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const distTxt = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);

// Hurghada International Airport (HRG) and the coast's town centres: marinas,
// promenades and old towns where the restaurants, shops and boat trips are.
export const HRG = { lat: 27.1783, lng: 33.7994 };
const HUBS: { name: string; lat: number; lng: number }[] = [
  { name: "Luxor Temple & Corniche", lat: 25.6995, lng: 32.639 },
  { name: "Gezira ferry landing", lat: 25.7015, lng: 32.6305 },
  { name: "Aswan Corniche & souq", lat: 24.0905, lng: 32.899 },
  { name: "Port Ghalib marina", lat: 25.5315, lng: 34.6355 },
  { name: "Marsa Alam town", lat: 25.0676, lng: 34.879 },
  { name: "Hurghada Marina", lat: 27.2232, lng: 33.8455 },
  { name: "El Mamsha promenade", lat: 27.2035, lng: 33.8395 },
  { name: "Dahar old town & souq", lat: 27.2575, lng: 33.8115 },
  { name: "El Gouna Downtown & Abu Tig Marina", lat: 27.3986, lng: 33.6787 },
  { name: "Sahl Hasheesh Old Town", lat: 27.0448, lng: 33.8848 },
  { name: "Makadi Bay centre", lat: 26.9895, lng: 33.8987 },
  { name: "Soma Bay centre", lat: 26.8505, lng: 33.9875 },
];
const SIGHT_TYPES = new Set(["marina", "beach", "dive_centre", "mall", "restaurant", "cafe"]);
export type Poi = { name: string | null; type: string; lat: number; lng: number };
export const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371, dLat = ((b.lat - a.lat) * Math.PI) / 180, dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

/** Where a listing sits: its own pin, else its compound pin, else the middle of its area. */
export function positionOf(l: Listing, near?: Nearby | null): { lat: number; lng: number; exact: boolean } | null {
  if (near) return { lat: near.lat, lng: near.lng, exact: near.precision !== "area" };
  if (l.lat != null && l.lng != null) return { lat: l.lat, lng: l.lng, exact: true };
  const c = COAST.find((x) => x.name === l.area);
  return c ? { lat: c.lat, lng: c.lng, exact: false } : null;
}
/** Distance and drive time to the region's airport (road ≈ 1.3 × straight line, ~45 km/h in town). */
export function airportOf(l: Listing, near?: Nearby | null) {
  const p = positionOf(l, near);
  if (!p) return null;
  const reg = regionOf(l.area);
  const k = near?.airportKm ?? km(p, reg.airport);
  return { km: k, min: Math.round((k * 1.3 * 60) / 45 + 5), exact: p.exact, code: reg.airport.code, name: reg.airport.name };
}
// Places to do things (OpenStreetMap), bucketed on a ~1 km grid so the
// 1.5 km count stays cheap across thousands of listings.
let GRID = new Map<string, Poi[]>();
let DAILY = new Map<string, Poi[]>();
const DAILY_TYPES = new Set(["supermarket", "convenience", "pharmacy", "clinic", "hospital", "school", "restaurant", "cafe"]);
const cell = (lat: number, lng: number) => `${Math.floor(lat * 100)}:${Math.floor(lng * 100)}`;
export function setPois(p: Poi[]) {
  GRID = new Map();
  DAILY = new Map();
  for (const x of p) {
    const k = cell(x.lat, x.lng);
    if (SIGHT_TYPES.has(x.type)) {
      if (!GRID.has(k)) GRID.set(k, []);
      GRID.get(k)!.push(x);
    }
    if (DAILY_TYPES.has(x.type)) {
      if (!DAILY.has(k)) DAILY.set(k, []);
      DAILY.get(k)!.push(x);
    }
  }
}
/** A shop or café on a street near the home (25–260 m), where Street View can
 *  start and look towards the home. Null when there is none. */
export function streetStartNear(p: { lat: number; lng: number }): Poi | null {
  const types = new Set(["supermarket", "convenience", "pharmacy", "restaurant", "cafe", "clinic"]);
  let best: Poi | null = null, bestM = 260;
  const cy = Math.floor(p.lat * 100), cx = Math.floor(p.lng * 100);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const x of DAILY.get(`${cy + dy}:${cx + dx}`) ?? []) {
    if (!types.has(x.type)) continue;
    const m = km(p, x) * 1000;
    if (m > 25 && m < bestM) { best = x; bestM = m; }
  }
  return best;
}
/** Nearest everyday place of the given types within about 3 km, in metres. */
function nearestM(p: { lat: number; lng: number }, types: string[]) {
  let best: number | null = null;
  const cy = Math.floor(p.lat * 100), cx = Math.floor(p.lng * 100);
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) for (const x of DAILY.get(`${cy + dy}:${cx + dx}`) ?? []) {
    if (!types.includes(x.type)) continue;
    const m = km(p, x) * 1000;
    if (best == null || m < best) best = m;
  }
  return best;
}
function countWithin(p: { lat: number; lng: number }, types: string[], r: number) {
  let c = 0;
  const cy = Math.floor(p.lat * 100), cx = Math.floor(p.lng * 100);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const x of DAILY.get(`${cy + dy}:${cx + dx}`) ?? []) if (types.includes(x.type) && km(p, x) <= r) c++;
  return c;
}
export type Living = { shopM: number | null; pharmM: number | null; docM: number | null; eats: number; schoolM: number | null; exact: boolean };
/** Everyday places around a home: shop, pharmacy, doctor, places to eat, school. */
export function livingOf(l: Listing, near?: Nearby | null): Living | null {
  if (l.liv !== undefined) return l.liv;
  const p = positionOf(l, near);
  if (!p) return null;
  return {
    shopM: near?.supermarket?.m ?? nearestM(p, ["supermarket", "convenience"]),
    pharmM: near?.pharmacy?.m ?? nearestM(p, ["pharmacy"]),
    docM: near?.hospital?.m ?? nearestM(p, ["clinic", "hospital"]),
    eats: near?.eatsWithin600m ?? countWithin(p, ["restaurant", "cafe"], 0.6),
    schoolM: nearestM(p, ["school"]),
    exact: p.exact,
  };
}
const has = (l: Listing, re: RegExp) => (l.features ?? []).some((f) => re.test(f));
/** What a European buyer would look for in the home and its compound, and what was found. */
export function standardOf(l: Listing): { value: number | null; found: string[] } {
  const found: string[] = [];
  let v = 0;
  const add = (pts: number, label: string) => { v += pts; found.push(label); };
  if (has(l, /security|gated/i)) add(15, "security");
  if (l.pool || has(l, /pool/i)) add(15, "pool");
  if (l.furnished === "furnished") add(15, "furnished"); else if (l.furnished === "partly") add(7, "part-furnished");
  if (has(l, /elevator|lift/i) || /villa|townhouse/.test(l.type) || (l.floor != null && l.floor <= 1)) add(10, "lift or low floor");
  if (has(l, /parking|garage/i)) add(10, "parking");
  if (has(l, /gym|spa/i)) add(10, "gym or spa");
  if (l.developer) add(10, "named developer");
  if (has(l, /green contract|registered/i)) add(10, "green contract");
  if (has(l, /balcony|terrace|garden/i)) add(5, "outdoor space");
  const known = (l.features?.length ?? 0) > 0 || l.pool != null || l.furnished != null || !!l.developer;
  return { value: known ? Math.min(100, v) : null, found };
}
// First homes finished in the compound (2027+ = still being built). From dated
// news, project pages or several listings agreeing; see research_notes/Egypt
// property search terms and market/buyer_investor_criteria.md. Compounds whose
// year sources disagree are left out.
const COMPOUND_YEAR: Record<string, number> = {
  "florenza khamsin": 2013,
  "turtles beach": 2015,
  "veranda": 2017,
  "al dau heights": 2017,
  "tiba resort": 2017,
  "lavanda beach resort": 2024,
  "scandic resort": 2025,
  "iconic resort": 2027,
  "aqua orgwan": 2028,
  "blue crest": 2028,
  "one7 residence": 2028,
  "premier beachfront": 2028,
  "tamaraya": 2028,
  "athena resort": 2029,
};
const NOW_YEAR = 2026;
const MODERN_WORDS = /brand-new|new-build|newly-built|modern|renovated|refurbished|fully-finished/i;
/** How new the building is, 0–100, and where the year came from. */
export function modernOf(l: Listing): { value: number | null; year: number | null; basis: string } {
  const words = MODERN_WORDS.test(l.sources.map((s) => s.url).join(" "));
  const cy = l.compound ? COMPOUND_YEAR[l.compound.trim().toLowerCase()] : undefined;
  let year: number | null = null, basis = "";
  if (l.deliveryYear) { year = l.deliveryYear; basis = "delivery year in the listing"; }
  else if (cy) { year = cy; basis = cy > NOW_YEAR ? "compound still being built" : "compound's first homes finished"; }
  else if (l.status === "off-plan" || l.status === "under construction") { year = 2027; basis = "new build, year not stated"; }
  if (year != null && l.status === "ready" && year > NOW_YEAR) year = NOW_YEAR;
  if (year == null) return words ? { value: 70, year: null, basis: "listing calls it new, modern or renovated" } : { value: null, year: null, basis: "no year given" };
  const age = Math.max(0, NOW_YEAR - year);
  return { value: clamp(Math.max(15, 100 - age * 4) + (words ? 5 : 0)), year, basis };
}

function sightsNear(p: { lat: number; lng: number }, r = 1.5) {
  let n = 0;
  const cy = Math.floor(p.lat * 100), cx = Math.floor(p.lng * 100);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) for (const x of GRID.get(`${cy + dy}:${cx + dx}`) ?? []) if (km(p, x) <= r) n++;
  return n;
}
/** Closest town centre and the number of things to do within 1.5 km. */
export function locationOf(l: Listing, near?: Nearby | null) {
  if (l.loc !== undefined) return l.loc;
  const p = positionOf(l, near);
  if (!p) return null;
  let hub = HUBS[0], hubKm = Infinity;
  for (const h of HUBS) { const d = km(p, h); if (d < hubKm) { hub = h; hubKm = d; } }
  return { hub: hub.name, hubKm, sights: sightsNear(p), exact: p.exact };
}

/** Investment potential (estimated), 0–100, and the base-case return a year over 10 years. Not part of the Value Score. */
export function investOf(l: Listing): { value: number; perYear: number | null; parts: { label: string; value: number | null; w: number }[] } {
  const y = l.shortLet?.netYield[1];
  const g = growthOf(l);
  const ready = l.status === "ready" ? 100 : l.status === "under construction" ? 45 : l.status === "off-plan" ? 25 : null;
  const mod = modernOf(l).value;
  const risk = ready == null && mod == null ? null : ((ready ?? 50) + (mod ?? 50)) / 2;
  const parts = [
    { label: "Net rent, est.", value: y == null ? null : clamp((y / 0.07) * 100), w: 0.35 },
    { label: "Price headroom", value: l.delta == null ? null : clamp(50 - l.delta * 150), w: 0.25 },
    { label: "Area price path", value: clamp(((g.base + 0.01) / 0.05) * 100), w: 0.15 },
    { label: "Resale depth", value: l.bench ? clamp((Math.log10(Math.max(1, l.bench.n)) / Math.log10(200)) * 100) : null, w: 0.15 },
    { label: "Build risk", value: risk == null ? null : clamp(risk), w: 0.1 },
  ];
  const value = clamp(parts.reduce((s, p) => s + (p.value ?? 40) * p.w, 0));
  const pr = projectionOf(l, 10);
  return { value, perYear: Number.isFinite(pr.rows.base.perYear) ? pr.rows.base.perYear : null, parts };
}
export const pctYear = (v: number | null) => (v == null ? "–" : `${v < 0 ? "−" : ""}${Math.abs(v * 100).toFixed(1)} % a year`);

/** The four key numbers in the listing's dark summary column (and on its Meta card):
 *  each with a 0–100 reading for its meter and a tone. Investment and return are estimates. */
export type KeyNumber = { k: string; v: string; sub: string; score: number | null; tone: "good" | "mid" | "warn" };
export function keyNumbersOf(l: Listing): KeyNumber[] {
  const iv = investOf(l);
  const netY = l.shortLet?.netYield[1] ?? null;
  return [
    { k: "Investment", v: `${iv.value}`, sub: "/100, est.", score: iv.value, tone: iv.value >= 70 ? "good" : iv.value >= 45 ? "mid" : "warn" },
    { k: "Price vs area", v: l.delta == null ? "–" : `${l.delta < 0 ? "−" : "+"}${Math.round(Math.abs(l.delta) * 100)} %`, sub: l.delta == null ? "no comparables" : l.delta <= 0 ? "below the middle" : "above the middle", score: l.delta == null ? null : Math.max(0, Math.min(100, 50 - l.delta * 150)), tone: l.delta == null ? "mid" : l.delta < -0.05 ? "good" : l.delta > 0.1 ? "warn" : "mid" },
    { k: "Net rent", v: netY == null ? "–" : `${(Math.max(0, netY) * 100).toFixed(1)} %`, sub: "a year, est.", score: netY == null ? null : Math.max(0, Math.min(100, (netY / 0.07) * 100)), tone: netY == null ? "mid" : netY >= 0.04 ? "good" : netY >= 0.02 ? "mid" : "warn" },
    { k: "Return", v: iv.perYear == null ? "–" : pctYear(iv.perYear).replace(" a year", ""), sub: "a year over 10 yrs, est.", score: iv.perYear == null ? null : Math.max(0, Math.min(100, ((iv.perYear + 0.02) / 0.1) * 100)), tone: iv.perYear == null ? "mid" : iv.perYear >= 0.05 ? "good" : iv.perYear >= 0.02 ? "mid" : "warn" },
  ];
}

export function statsOf(l: Listing, near?: Nearby | null, hasPhotos = false): Stat[] {
  const beachM = near?.beach?.m ?? l.distanceToBeachM;
  const y = l.shortLet?.netYield[1];
  const loc = locationOf(l, near);
  const air = airportOf(l, near);
  const reg = regionOf(l.area);
  const nile = reg.water === "nile";
  return [
    {
      key: "price",
      label: "Fair price",
      value: l.delta == null ? null : clamp(50 - l.delta * 100),
      shown: l.delta == null ? "no data" : `${l.delta < 0 ? "−" : "+"}${Math.round(Math.abs(l.delta) * 100)} %`,
      note: l.bench ? `€/m² against ${l.bench.n} comparable asking prices` : "Not enough comparable listings",
      how: STAT_HOW.price,
      data: "Asking prices from the property websites we read, converted to euros at the day's mid-market rate. Egypt publishes no sold prices.",
    },
    {
      key: "beach",
      label: nile ? "Nile" : "Beach",
      value: beachM == null ? null : clamp(100 - (beachM - 150) / 24),
      shown: beachM == null ? "unknown" : distTxt(beachM),
      note: near?.beach ? (nile ? "Straight line to the mapped Nile bank" : "Straight line to the nearest mapped beach") : beachM != null ? "As stated in the listing" : "No position or distance given",
      how: STAT_HOW.beach,
      data: nile ? "Straight line to the Nile bank mapped in OpenStreetMap, from the home's pin or its village's middle." : "Straight line to the nearest beach mapped in OpenStreetMap from the home's pin, or the distance the listing states.",
    },
    {
      key: "let",
      label: "Rent income",
      value: y == null ? null : clamp((y / 0.07) * 100),
      shown: y == null ? "–" : `${(Math.max(0, y) * 100).toFixed(1)} % net`,
      note: `Measured ${reg.name} income, after running costs`,
      how: STAT_HOW.let,
      data: reg.key === "hurghada" ? "AirROI short-let data for Hurghada (1,470 listings, 12 months to Oct 2026) and El Gouna, scaled by bedrooms and view." : `${l.shortLet?.scope ?? "AirROI"}, scaled by bedrooms and view.`,
    },
    {
      key: "location",
      label: "Location",
      value: loc ? clamp(0.6 * (100 - Math.max(0, loc.hubKm - 0.5) * 12) + 0.4 * Math.min(loc.sights, 40) * 2.5) : null,
      shown: loc ? `${loc.hubKm < 1 ? `${Math.round((loc.hubKm * 1000) / 10) * 10} m` : `${loc.hubKm.toFixed(1)} km`} to centre · ${loc.sights} places` : "unknown",
      note: loc ? `Nearest centre: ${loc.hub}${loc.exact ? "" : " (area position)"}` : "No position",
      how: STAT_HOW.location,
      data: "The home's pin (or its area's middle when the listing gives no address) and places mapped in OpenStreetMap.",
    },
    {
      key: "ready",
      label: "Ready",
      value: l.status === "ready" ? 100 : l.status === "under construction" ? 45 : l.status === "off-plan" ? 25 : null,
      shown: l.status === "ready" ? "ready" : l.status === "under construction" ? "building" : l.status === "off-plan" ? `off-plan${l.deliveryYear ? ` ${l.deliveryYear}` : ""}` : "unknown",
      note: "Built units carry no delivery risk",
      how: STAT_HOW.ready,
      data: "The status stated in the listing.",
    },
    {
      key: "airport",
      label: "Airport",
      value: air ? clamp(100 - (air.km - 5) * 2.5) : null,
      shown: air ? `${air.km.toFixed(0)} km · ~${air.min} min` : "–",
      note: air ? `To ${air.name}${air.exact ? "" : ", from the area's middle"}` : "No position",
      how: STAT_HOW.airport,
      data: "Straight line from the home's pin, or its area's middle, to the airport.",
    },
    (() => {
      const lv = livingOf(l, near);
      const sc = (m: number | null, full: number, per: number) => (m == null ? 0 : clamp(100 - Math.max(0, m - full) / per));
      const v = lv ? clamp(0.3 * sc(lv.shopM, 300, 25) + 0.2 * sc(lv.pharmM, 300, 25) + 0.2 * sc(lv.docM, 1000, 50) + 0.2 * Math.min(lv.eats, 15) * (100 / 15) + 0.1 * sc(lv.schoolM, 1500, 40)) : null;
      return {
        key: "living",
        label: "Livability",
        value: v,
        shown: lv ? `shop ${lv.shopM == null ? "3 km+" : distTxt(lv.shopM)} · ${lv.eats} places to eat` : "unknown",
        note: lv ? `Pharmacy ${lv.pharmM == null ? "3 km+" : distTxt(lv.pharmM)}, doctor ${lv.docM == null ? "3 km+" : distTxt(lv.docM)}${lv.exact ? "" : " (from the area's middle)"}` : "No position",
        how: STAT_HOW.living,
        data: "Shops, pharmacies, clinics, schools and places to eat mapped in OpenStreetMap, measured from the home's pin or its area's middle.",
      };
    })(),
    (() => {
      const st = standardOf(l);
      return {
        key: "standard",
        label: "Standard",
        value: st.value,
        shown: st.value == null ? "unknown" : st.found.slice(0, 3).join(" · ") || "little stated",
        note: st.value == null ? "The listing says almost nothing about the building" : `Found: ${st.found.join(", ") || "nothing we check for"}`,
        how: STAT_HOW.standard,
        data: "The features, furnishing and developer stated in the listing, and what its photos show.",
      };
    })(),
    (() => {
      const m = modernOf(l);
      return {
        key: "modern",
        label: "Modern",
        value: m.value,
        shown: m.year == null ? (m.value == null ? "unknown" : "stated new") : m.year > NOW_YEAR ? `new, ${m.year}` : `built ~${m.year}`,
        note: m.basis.charAt(0).toUpperCase() + m.basis.slice(1),
        how: STAT_HOW.modern,
        data: "The delivery year or status stated in the listing, our table of compound build years, and words like new or renovated in the listing.",
      };
    })(),
    {
      key: "data",
      label: "Info quality",
      value: clamp((l.confidence === "high" ? 60 : l.confidence === "medium" ? 40 : 15) + (hasPhotos ? 20 : 0) + (near && near.precision !== "area" ? 20 : 0)),
      shown: `${l.confidence}${hasPhotos ? " · photos" : ""}${near && near.precision !== "area" ? " · pin" : ""}`,
      note: "How much of this reading rests on real data",
      how: STAT_HOW.data,
      data: "Our count of comparable listings, and whether the listing published photos and a position.",
    },
    (() => {
      const iv = investOf(l);
      return {
        key: "invest",
        label: "Investment, est.",
        value: iv.value,
        shown: `~${pctYear(iv.perYear)}, est.`,
        note: `Base case over 10 years: ${iv.parts.map((p) => `${p.label.toLowerCase()} ${p.value ?? "unknown"}`).join(", ")}`,
        how: STAT_HOW.invest,
        data: "Our rent estimate (AirROI data), the area price comparison, our euro price paths for each area and the listing's status and build year. Egypt publishes no sold prices or price index for these towns.",
      };
    })(),
  ];
}

const WEIGHTS: Record<string, number> = { price: 0.24, let: 0.12, beach: 0.12, location: 0.1, ready: 0.08, airport: 0.04, data: 0.12, living: 0.07, standard: 0.06, modern: 0.05 };
export const STAT_WEIGHTS = WEIGHTS;
/** Readings shown beside the Value Score but not mixed into it. */
export const OUTSIDE_SCORE = new Set(["invest"]);
/** Net-return spread across the listings: the middle and the best performers (estimates). */
export function yieldSpread(listings: Listing[]) {
  const ys = listings.map((l) => l.shortLet?.netYield[1]).filter((v): v is number => v != null && Number.isFinite(v)).sort((a, b) => a - b);
  const q = (p: number) => (ys.length ? ys[Math.min(ys.length - 1, Math.floor(ys.length * p))] : null);
  return { mid: q(0.5), top25: q(0.75), top10: q(0.9), n: ys.length };
}
// The weighted mix sits in a narrow band, so it is stretched onto 0–100:
// STRETCH.from maps to 0 and STRETCH.to to 100 (set from the spread of the
// whole coast). Bands: Superb 90+, A 80+, B 70+, C 60+, D below.
export const STRETCH = { from: 5.4, to: 84.5 }; // 11 Dec 2026, ten readings, four regions (2,888 homes): the 10th-best ≈ 90, the 100th ≈ 80, the middle ≈ 54
export const BANDS = [
  { letter: "S", name: "Superb", min: 90 },
  { letter: "A", name: "Very good", min: 80 },
  { letter: "B", name: "Good", min: 70 },
  { letter: "C", name: "Fair", min: 60 },
  { letter: "D", name: "Weak or unclear", min: 0 },
] as const;
export function rawOf(stats: Stat[]) {
  let sum = 0, w = 0;
  // Unknowns count as a below-middle 40: missing data is a risk, not a pass.
  for (const s of stats) { sum += (s.value ?? 40) * (WEIGHTS[s.key] ?? 0); w += WEIGHTS[s.key] ?? 0; }
  return w ? sum / w : 0;
}
export function gradeOf(stats: Stat[]): { overall: number; letter: "S" | "A" | "B" | "C" | "D"; band: string } {
  const lin = ((rawOf(stats) - STRETCH.from) / (STRETCH.to - STRETCH.from)) * 100;
  // Above 90 the scale tightens by half, so no home reads as a perfect 100.
  const overall = clamp(lin > 90 ? 90 + (lin - 90) / 2 : lin);
  const b = BANDS.find((x) => overall >= x.min)!;
  return { overall, letter: b.letter, band: b.name };
}

export type Ranked = { l: Listing; overall: number; letter: string; rank: number };
/** Every listing by Value Score; the first 100 are the Top 100. */
export function rankAll(listings: Listing[], media: Record<string, Media>, nearby: Record<string, Nearby>): Ranked[] {
  return listings
    .map((l) => ({ l, ...gradeOf(statsOf(l, nearby[l.id], !!media[l.id]?.photos?.length)) }))
    .sort((a, b) => b.overall - a.overall || a.l.priceEur - b.l.priceEur)
    .map((x, i) => ({ l: x.l, overall: x.overall, letter: x.letter, rank: i + 1 }));
}
/** The Luxor Rising Selection: the best 10 of the Top 100 that we can show properly (own photos, sound data), one per compound. */
export function selectionOf(ranked: Ranked[], media: Record<string, Media>, n = 10): Ranked[] {
  const out: Ranked[] = [];
  const seen = new Set<string>();
  for (const r of ranked.slice(0, 100)) {
    if ((media[r.l.id]?.photos?.length ?? 0) < 3 || r.l.confidence === "low") continue;
    const key = (r.l.compound ?? r.l.id).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
    if (out.length === n) break;
  }
  return out;
}

// ---- Value over time: three euro scenarios, not a promise ----
// Egypt has no official house-price index. Our yearly euro growth assumptions
// rest on El Gouna's developer price per m² (≈ +13.6 %/yr in euros 2021–25,
// flat to down in 2026), Aqarmap's national asking-price index (≈ −32 % in
// euros 2022–25 while doubling in pounds) and IMF/Fitch inflation outlooks.
// Integrated resorts have held euro value better than town stock.
const RESORTS = ["El Gouna", "Sahl Hasheesh", "Makadi Bay", "Soma Bay"];
export function growthOf(l: Listing): { low: number; base: number; high: number; scope: string } {
  const reg = regionOf(l.area).key;
  // No index at all for the Nile towns or Marsa Alam: cautious paths, labelled as ours.
  if (reg === "luxor" || reg === "aswan") return { low: -0.03, base: 0.01, high: 0.04, scope: `${regionOf(l.area).name}, a Nile town with no price index` };
  if (reg === "marsa-alam") return { low: -0.02, base: 0.02, high: 0.05, scope: "Marsa Alam, no price index" };
  return RESORTS.includes(l.area)
    ? { low: -0.01, base: 0.03, high: 0.07, scope: "integrated resort" }
    : { low: -0.02, base: 0.02, high: 0.05, scope: "Hurghada town" };
}
export function projectionOf(l: Listing, years: number) {
  const g = growthOf(l);
  const buyCosts = l.costs.slice(1, 4).reduce((s, c) => s + (c.eur ?? 0), 0);
  const rent = Math.max(0, l.shortLet?.netEur[1] ?? 0);
  const row = (rate: number) => {
    const value = l.priceEur * (1 + rate) ** years;
    let rentSum = 0;
    for (let t = 0; t < years; t++) rentSum += rent * (1 + rate) ** t;
    const invested = l.priceEur + buyCosts;
    const total = value + rentSum - invested;
    return { rate, value, rentSum, total, perYear: Math.sign(1 + total / invested) * Math.abs(1 + total / invested) ** (1 / years) - 1 };
  };
  const areaM2 = l.bench?.median ?? null;
  return {
    ...g,
    rows: { low: row(g.low), base: row(g.base), high: row(g.high) },
    buyCosts,
    rent,
    // The same floor area at the area's middle price, on the base path.
    areaValue: areaM2 && l.sizeM2 ? areaM2 * l.sizeM2 * (1 + g.base) ** years : null,
  };
}

// ---- Names and URLs ----
const TYPE_NAMES: Record<string, string> = { studio: "studio", apartment: "apartment", penthouse: "penthouse", duplex: "duplex", villa: "villa", townhouse: "townhouse", chalet: "chalet", other: "property" };
export const areaName = (l: Listing) => (l.area.startsWith("Hurghada (") ? "Hurghada" : l.area);
export function listingTitle(l: Listing) {
  const t = TYPE_NAMES[l.type] ?? "property";
  if (l.type === "studio" || l.bedrooms === 0) return "Studio";
  const s = l.bedrooms != null ? `${l.bedrooms}-bed ${t}` : t;
  return s[0].toUpperCase() + s.slice(1);
}
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
export const PROPERTY_BASE = "/property";
export function listingSlug(l: Listing) {
  const reg = regionOf(l.area);
  const words = [listingTitle(l), "for sale", areaName(l), l.compound ?? "", reg.key !== "hurghada" || areaName(l) === "Hurghada" ? "" : "hurghada"].filter(Boolean).join(" ");
  return `${slugify(words).slice(0, 80)}--${encodeURIComponent(l.id)}`;
}
export const listingHref = (l: Listing) => `${PROPERTY_BASE}/${listingSlug(l)}`;
export const idFromSlug = (slug: string) => decodeURIComponent(slug.split("--").pop() ?? "");

/** Built units listed well below their area's level, with enough neighbours to compare. */
export function featuredDeals(listings: Listing[], media: Record<string, Media>, n = 9) {
  return listings
    .filter((l) => l.status !== "off-plan" && l.status !== "under construction" && l.confidence !== "low" && l.delta != null && l.delta <= -0.12 && l.delta > -0.4 && l.sizeM2 && !l.area.startsWith("Hurghada ("))
    .sort((a, b) => Number(!!media[b.id]?.photos?.length) - Number(!!media[a.id]?.photos?.length) || a.delta! - b.delta!)
    .slice(0, n);
}

// The upper end of the market, one home per slide: the priciest fifth of
// listings that carry their own photos and a sound reading, best grade first,
// one per area so the slides show the coast's range.
export function premiumPicks(listings: Listing[], media: Record<string, Media>, nearby: Record<string, Nearby>, n = 5) {
  const prices = listings.map((l) => l.priceEur).sort((a, b) => a - b);
  const floor = prices[Math.floor(prices.length * 0.8)] ?? 0;
  const pool = listings
    .filter((l) => l.priceEur >= floor && (media[l.id]?.photos?.length ?? 0) >= 3 && l.confidence !== "low" && l.sizeM2 && !l.area.startsWith("Hurghada ("))
    .map((l) => ({ l, g: gradeOf(statsOf(l, nearby[l.id], true)) }))
    .sort((a, b) => b.g.overall - a.g.overall);
  const out: Listing[] = [];
  const seen = new Set<string>();
  for (const { l } of pool) {
    if (seen.has(l.area)) continue;
    seen.add(l.area);
    out.push(l);
    if (out.length === n) break;
  }
  return out;
}

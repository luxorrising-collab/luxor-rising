// Area by area: executive summary, price history, what is being built and an
// outlook, for the expandable rows on /property and the area pages at
// /property/area/[slug]. Every number links to its
// source; our own arithmetic is marked as such.
import type { Listing } from "./dev-property";

export type PricePoint = {
  year: number;
  /** Euros per m² (converted at that year's average rate where the source gives pounds or dollars). */
  eurM2: number;
  kind: "measured" | "anecdotal" | "ours";
  note: string;
  src: string;
  url: string;
};
export type Pipeline = { t: string; d: string; when?: string; src: string; url: string };
export type AreaInsight = {
  verdict: string;
  suits: string;
  popularity: string;
  /** Where today's euro price sits against its own history. */
  now: { level: "low" | "middle" | "high" | "unknown"; text: string };
  pipeline: Pipeline[];
  /** Own history if the area has one; otherwise the page uses the coast series. */
  history?: PricePoint[];
  /** Our euro scenarios a year, not forecasts. */
  outlook: { low: number; base: number; high: number; text: string };
  strengths?: string[];
  weaknesses?: string[];
  /** Source for the popularity line. */
  popUrl?: string;
  /** The history is a developer's new-build average: don't set our resale asking level against it. */
  newBuild?: boolean;
};

export type AreaNumbers = {
  n: number;
  flats: number;
  medM2: number | null;
  p25: number | null;
  p75: number | null;
  medPrice: number | null;
  medYield: number | null;
  readyShare: number | null;
  top100: number;
  /** Middle holiday-let income a year for a flat here: before and after costs. */
  medGross: number | null;
  medNet: number | null;
  medAdr: number | null;
  medOcc: number | null;
};

const mid = (v: number[]) => (v.length ? v[Math.floor(v.length / 2)] : null);
const q = (v: number[], p: number) => (v.length ? v[Math.min(v.length - 1, Math.floor(v.length * p))] : null);

/** Live numbers for one area from the listings we read. */
export function areaNumbers(listings: Listing[], name: string, ranks: Record<string, number> = {}): AreaNumbers {
  const ls = listings.filter((l) => l.area === name);
  const flats = ls.filter((l) => l.eurM2 && l.type !== "villa" && l.type !== "townhouse");
  const m2 = flats.map((l) => l.eurM2!).sort((a, b) => a - b);
  const price = ls.map((l) => l.priceEur).filter(Boolean).sort((a, b) => a - b);
  const y = ls.map((l) => l.shortLet?.netYield[1]).filter((v): v is number => v != null).sort((a, b) => a - b);
  const known = ls.filter((l) => l.status);
  return {
    n: ls.length,
    flats: flats.length,
    medM2: mid(m2),
    p25: q(m2, 0.25),
    p75: q(m2, 0.75),
    medPrice: mid(price),
    medYield: mid(y),
    readyShare: known.length ? known.filter((l) => l.status === "ready").length / known.length : null,
    top100: ls.filter((l) => (ranks[l.id] ?? 1e9) <= 100).length,
    medGross: mid(flats.map((l) => l.shortLet?.grossEur[1]).filter((v): v is number => v != null).sort((a, b) => a - b)),
    medNet: mid(flats.map((l) => l.shortLet?.netEur[1]).filter((v): v is number => v != null).sort((a, b) => a - b)),
    medAdr: mid(flats.map((l) => l.shortLet?.adrEur).filter((v): v is number => v != null).sort((a, b) => a - b)),
    medOcc: mid(flats.map((l) => l.shortLet?.occ[1]).filter((v): v is number => v != null).sort((a, b) => a - b)),
  };
}

/** The euro level of today's asking price against the history points. */
export function nowAgainst(history: PricePoint[] | undefined, today: number | null) {
  if (!history?.length || !today) return null;
  const vals = history.map((h) => h.eurM2);
  const hi = Math.max(...vals), lo = Math.min(...vals);
  const peak = history.find((h) => h.eurM2 === hi)!;
  return { vsPeak: today / hi - 1, peakYear: peak.year, lo, hi };
}

// ---- Sources (research notes: research_notes/.../area_history_and_pipeline.md, 10 Dec 2026) ----
const ODE_DECK = "https://odh-space.fra1.digitaloceanspaces.com/b66445f1711b9c86512e92bfb617c263.pdf";
const ODE_1H26 = "https://odh-space.fra1.digitaloceanspaces.com/b5dfcf79fae7b5a88f866128ef1af4ff.pdf";
const ODH_2023 = "https://assets-global.website-files.com/56cca922ce8e1eec0c1ff977/650211ad02a6f2e28a68dae1_ODH%20-%20Investora%20September%202023_NEU_13.9.2023.pdf";
const ENT_1118 = "https://enterpriseam.com/egypt/2026/11/18/731814/";
const ENT_HOTEL = "https://enterpriseam.com/egypt/2026/12/02/the-hotel-pipeline/";
const ENT_SPILL = "https://enterpriseam.com/egypt/2026/12/02/the-spillover/";
const REALTING = "https://realting.com/news/where-to-buy-property-in-egypt-in-2026";
const HOMES_2014 = "https://www.homesoverseas.ru/eng/articles/4830";
const NUMBEO = "https://www.numbeo.com/property-investment/in/Hurghada-Egypt";
const FAZWAZ = "https://www.fazwaz.com.eg/en/property-for-sale/egypt/red-sea/hurghada/sahl-hasheesh";
const AIRROI = "https://www.airroi.com/airbnb-data/egypt/red-sea-governorate/hurghada";
const AIRPORT_T3 = "https://www.esteri.it/en/sala_stampa/archivionotizie/diplomazia-economica/2026/01/il-programma-egiziano-di-privatizzazione-degli-aeroporti-parte-da-hurghada/";
const DESAL = "https://enterpriseam.com/egypt/2026/10/19/govt-plans-five-ppp-desalination-plants-worth-usd-800-mn-with-operations-expected-to-begin-in-2030/";
// Marsa Alam, Luxor and Aswan (research_notes/.../tourism_demand.md and price_growth_forecasts.md, 11 Dec 2026)
const AIRPORTS_2025 = "https://egyptian-gazette.com/skyward/egyptian-airports-achieve-record-growth-amidst-ambitious-development-push/";
const AIRROI_ASWAN = "https://airroi.com/airbnb-data/egypt/aswan-governorate/aswan";
const CAPMAS_SITES = "https://www.globaltourismstatistics.com/egypt";
const AQARMAP_ASWAN = "https://aqarmap.com.eg/en/for-sale/apartment/aswan/";
const NILE_CRUISE = "https://larevuedeshotels.com/en/luxury-nile-cruise-luxor-aswan";
const OURS = "/property#results";

// Pounds (or Swiss francs) per m² converted at each year's average rate:
// World Bank EGP/USD × FRED USD/EUR (2017 18.., 2025 55.66, 2026 to date 56.84).
const ode = (year: number, eurM2: number, note: string, url = ODE_DECK): PricePoint => ({ year, eurM2, kind: "measured", note, src: "Orascom Development results", url });

const COAST_OUTLOOK_TOWN = { low: -0.02, base: 0.02, high: 0.05, text: "Our euro scenarios for a town flat: −2 % if the pound keeps falling faster than pound prices rise, +2 % if they keep pace, +5 % if tourism growth reaches town stock. Arithmetic, not a forecast." };

/** Hurghada town and the coast as a whole: scattered points, mixed definitions. */
export const COAST_HISTORY: PricePoint[] = [
  { year: 2011, eurM2: 505, kind: "anecdotal", note: "centre, $400–1,000/m² (middle of the range)", src: "Homesoverseas", url: "https://www.homesoverseas.ru/eng/articles/1164" },
  { year: 2014, eurM2: 600, kind: "anecdotal", note: "first line, Intercontinental and Dahar, $700–900/m²", src: "Homesoverseas", url: HOMES_2014 },
  { year: 2019, eurM2: 290, kind: "anecdotal", note: "city centre, Numbeo (6 contributors), after the 2016 float", src: "Numbeo (archived)", url: "https://web.archive.org/web/20191022140114/" + NUMBEO },
  { year: 2023, eurM2: 250, kind: "anecdotal", note: "city centre, Numbeo (12 contributors)", src: "Numbeo (archived)", url: "https://web.archive.org/web/20230325170259/" + NUMBEO },
  { year: 2024, eurM2: 480, kind: "anecdotal", note: "city centre, Numbeo (4 contributors)", src: "Numbeo (archived)", url: "https://web.archive.org/web/20241210015036/" + NUMBEO },
  { year: 2026, eurM2: 600, kind: "anecdotal", note: "city centre, Numbeo (6 contributors), Dec 2026", src: "Numbeo", url: NUMBEO },
];
export const COAST_NOW =
  "Ordinary Hurghada flats cost roughly what they did around 2010–2014 in euros, which is cheaper once inflation is counted (€1 of 2011 is about €1.38 today). The low was 2019–2023, after the pound was floated in 2016. Resorts run by a developer (El Gouna, Makadi Heights) are at record euro prices.";

export const INSIGHTS: Record<string, AreaInsight> = {
  "El Gouna": {
    verdict: "A managed lagoon town with an audited price record since 2017: new-build prices tripled in euros since 2017 and paused in 2026.",
    suits: "Lifestyle and second-home buyers who want a managed, European-feel town and accept premium prices.",
    popularity: "Foreigners bought 29 % of Orascom's El Gouna homes in the first half of 2026, led by the UK, Germany, Belgium, France, Switzerland and the Netherlands.",
    popUrl: ENT_1118,
    now: { level: "high", text: "At a record in euros: Orascom's average new-build price rose from about €1,780/m² (2017) to €5,440 (2025), then held flat in 2026. Resale flats ask far less, about half the new-build average." },
    newBuild: true,
    history: [
      ode(2017, 1780, "average new-build sale, CHF 1,981/m²", ODH_2023),
      ode(2018, 1950, "EGP 40,975/m²"),
      ode(2019, 2715, "EGP 50,940/m²"),
      ode(2020, 3145, "EGP 56,581/m²"),
      ode(2021, 3305, "EGP 61,193/m²"),
      ode(2022, 3570, "EGP 72,039/m²"),
      ode(2023, 3885, "EGP 128,697/m²"),
      ode(2024, 4760, "EGP 233,250/m²"),
      ode(2025, 5440, "EGP 302,691/m²"),
      ode(2026, 5490, "first half 2026, EGP 312,021/m²", ODE_1H26),
    ],
    pipeline: [
      { t: "Tuban district and new neighbourhoods", d: "A new centre (Marina Island, Waterfalls) plus Highland by North Bay, Fanadir Shores, Kamaran and others; about 400 homes delivered in 2026 and some 15 million m² still undeveloped.", when: "2026 onwards", src: "Enterprise · Orascom", url: ENT_1118 },
      { t: "About 1,000 more hotel rooms", d: "Including a Sofitel (Accor); a DoubleTree opened in July 2025.", when: "2026–2028", src: "Enterprise", url: ENT_1118 },
      { t: "Land selling higher", d: "Orascom's land sales rose from $225/m² (2023) to $387/m² (June 2026).", when: "measured", src: "Orascom IR deck", url: ODE_DECK },
    ],
    outlook: { low: -0.03, base: 0.01, high: 0.05, text: "After +65 % in euros in 2021–25, prices paused in 2026: we use −3 %, +1 % and +5 % a year. Arithmetic, not a forecast." },
    strengths: ["Audited price record since 2017, homes priced in dollars", "Own schools, hospital, four marinas (650 berths) and town management"],
    weaknesses: ["Euro prices flat in 2026 after a big run", "High entry price and slow resale"],
  },
  "Makadi Bay": {
    verdict: "A resort bay 30 minutes south, where Orascom's Makadi Heights rose about 25 % in euros in the last year and sells mostly to foreign buyers.",
    suits: "Foreign buyers who want a quiet family resort with a large developer behind it, at about half El Gouna's price per m².",
    popularity: "63 % of Makadi Heights sales in the first half of 2026 went to foreign buyers, from more than 40 countries.",
    popUrl: ODE_1H26,
    now: { level: "high", text: "At a record in euros: Makadi Heights' average new-build price went from about €1,030/m² (2020) to €2,840 (first half 2026), +35 % in pounds in the last year." },
    newBuild: true,
    history: [
      ode(2020, 1030, "Makadi Heights, EGP 18,534/m²"),
      ode(2021, 1640, "EGP 30,339/m²"),
      ode(2022, 1760, "EGP 35,536/m²"),
      ode(2023, 1580, "EGP 52,344/m², a dip when the pound fell"),
      ode(2024, 1830, "EGP 89,748/m²"),
      ode(2025, 2215, "EGP 123,216/m²"),
      ode(2026, 2840, "first half 2026, EGP 161,366/m²", ODE_1H26),
    ],
    pipeline: [
      { t: "Makadi Heights grows to the beach", d: "About 1 million m² of beachfront land added in 2025 (4.8 million m² in all); Siyal, Aden and Ledge Valley launched in 2026; about 500 homes delivered this year.", when: "2025–2028", src: "Orascom", url: ODE_1H26 },
      { t: "Makadina by Travco", d: "A new project in Madinat Makadi, delivery listed for late 2030.", when: "2030", src: "Property Finder", url: "https://www.propertyfinder.eg/en/new-projects/travco-properties/makadina" },
    ],
    outlook: { low: -0.02, base: 0.02, high: 0.06, text: "Strong recent growth, but much of it is new-build mix; we use −2 %, +2 % and +6 % a year. Arithmetic, not a forecast." },
    strengths: ["+35 % in pounds in a year at Makadi Heights (about +25 % in euros)", "Hilltop sea views and resort hotels"],
    weaknesses: ["Makadi Heights sits 78 m above the sea: most homes are not on the beach", "About 30 minutes from town"],
  },
  "Sahl Hasheesh": {
    verdict: "A gated bay planned since 1995, close to the airport, with many resale homes and a big gap between beachfront and inland prices.",
    suits: "Buyers who want a resort-standard beach apartment at about a third of El Gouna's new-build price per m², near the airport.",
    popularity: "637 homes for sale on FazWaz on 10 December 2026, more than any other resort area there.",
    popUrl: FAZWAZ,
    now: { level: "middle", text: "No price series for the bay itself. Asking prices run about €1,500–2,000/m² (June 2026); beachfront asks well above inland." },
    pipeline: [
      { t: "New compounds", d: "Cala (delivery late 2027), Il Bayou (late 2028) and Hawaii (late 2026) are on sale off-plan.", when: "2026–2028", src: "Property Finder", url: "https://www.propertyfinder.eg/en/new-projects/lp/red-sea/hurghada-sahl-hasheesh" },
      { t: "U Residences & Hotel", d: "251 units with hotel management by AHS.", src: "Zawya", url: "https://www.zawya.com/en/business/travel-and-tourism/egypt-sea-view-partners-with-ahs-to-manage-sahl-hasheesh-hotel-eylqq29s" },
    ],
    outlook: { low: -0.02, base: 0.02, high: 0.05, text: "Resort stock in dollars, lots of resale supply: −2 %, +2 % and +5 % a year. Arithmetic, not a forecast." },
    strengths: ["18 km from the airport", "One master plan and a long beach promenade"],
    weaknesses: ["Lower rental returns than town, by agency accounts", "Many off-plan projects: check delivery records"],
  },
  "Soma Bay": {
    verdict: "A golf and kite peninsula 45 minutes south, with one master plan since 1991, doubling its hotel rooms while big new projects arrive next door.",
    suits: "Premium buyers who want a quiet beach peninsula and accept distance and new competing supply.",
    popularity: "30–35 % of Soma Bay homeowners are foreign, says its developer.",
    popUrl: ENT_1118,
    now: { level: "middle", text: "No price series. Asking prices around €1,700–2,500/m² (June 2026), above most of the coast." },
    pipeline: [
      { t: "Hotel rooms from 1,600 to about 3,000", d: "Plus Shams Soma (600+ homes and a hotel) and Mazij Soma (early 2027).", when: "within 3 years", src: "Enterprise", url: ENT_1118 },
      { t: "Marassi Red Sea", d: "Emaar Misr and Citystars: EGP 900 bn, 12 hotels and a marina over four years, reported near Soma Bay and Safaga (exact site not confirmed).", when: "2025–2029", src: "Enterprise", url: "https://enterpriseam.com/egypt/2025/09/08/emaar-misr-citystars-to-develop-a-egp-900-bn-marassi-on-the-red-sea/" },
      { t: "Qatari Diar site", d: "A 29 million m² site on the Hurghada–Safaga road, taken in September 2026.", when: "planning", src: "Enterprise", url: ENT_1118 },
    ],
    outlook: { low: -0.03, base: 0.01, high: 0.05, text: "Strong demand, but a lot of new supply nearby: −3 %, +1 % and +5 % a year. Arithmetic, not a forecast." },
    strengths: ["Golf, kitesurfing and long sandy beaches", "A single developer since 1991"],
    weaknesses: ["Far from town and the airport", "Marassi and Qatari Diar add competing homes over 2027–30"],
  },
  "El Mamsha": {
    verdict: "The sea-front promenade in south Hurghada: walkable, busy with tourists, priced above town average.",
    suits: "Short-let investors who want walkable restaurants and nightlife.",
    popularity: "Asking about $940–1,650/m² in June 2026.",
    popUrl: REALTING,
    now: { level: "middle", text: "Town stock: roughly the euro level of 2010–2014, cheaper after inflation." },
    pipeline: [],
    outlook: COAST_OUTLOOK_TOWN,
    weaknesses: ["Enterprise (Dec 2026): the promenade has lost much of its appeal", "Summer months fill poorly"],
  },
  "El Kawther": {
    verdict: "Central, residential and practical: supermarkets, hospitals and the promenade close by.",
    suits: "Long-stay residents on a mid budget.",
    popularity: "Asking about $615–1,325/m² in June 2026.",
    popUrl: REALTING,
    now: { level: "middle", text: "Town stock: roughly the euro level of 2010–2014, cheaper after inflation." },
    pipeline: [],
    outlook: COAST_OUTLOOK_TOWN,
    weaknesses: ["Not gated; street noise"],
  },
  Hadaba: {
    verdict: "The hill above the old town: sea views, compounds with pools and many holiday lets.",
    suits: "Budget buyers who want a compound with a pool and holiday-let demand.",
    popularity: "274 holiday lets on AirROI with 35 % of nights booked (12 months to Oct 2026).",
    popUrl: AIRROI,
    now: { level: "middle", text: "Town stock: roughly the euro level of 2010–2014, cheaper after inflation. Asking about $845–1,060/m² (June 2026)." },
    pipeline: [],
    outlook: COAST_OUTLOOK_TOWN,
    weaknesses: ["Compounds advertise “rental guarantees”: ask who pays and check the contract"],
  },
  Intercontinental: {
    verdict: "The hotel strip in the south with beach access: prices about flat in dollars for twelve years.",
    suits: "Value buyers who want hotel beaches nearby.",
    popularity: "First-line flats asked $700–900/m² in 2014 and $710–750 in 2026.",
    popUrl: REALTING,
    now: { level: "low", text: "About flat in dollars since 2014, so cheaper after inflation (agency figures)." },
    history: [
      { year: 2014, eurM2: 600, kind: "anecdotal", note: "first line, $700–900/m²", src: "Homesoverseas", url: HOMES_2014 },
      { year: 2026, eurM2: 660, kind: "anecdotal", note: "$710–750/m², June 2026", src: "Realting", url: REALTING },
    ],
    pipeline: [],
    outlook: COAST_OUTLOOK_TOWN,
  },
  "Al Ahyaa": {
    verdict: "North Hurghada: low prices, kitesurf shore and new state housing; for budget and rental buyers.",
    suits: "Budget investors chasing rent, and long-term renters.",
    popularity: "285 homes on FazWaz; 130 holiday lets on AirROI with 34 % of nights booked.",
    popUrl: AIRROI,
    now: { level: "middle", text: "Town stock at budget prices, about $300–500/m² by agency accounts (2026)." },
    pipeline: [{ t: "State housing in North Al Ahyaa", d: "116 buildings of the “Housing for All Egyptians” programme are going up.", src: "Ministry of Housing", url: "https://blogs.realestate.gov.eg/?p=68285" }],
    outlook: { low: -0.03, base: 0.01, high: 0.04, text: "Large new supply nearby: −3 %, +1 % and +4 % a year. Arithmetic, not a forecast." },
    weaknesses: ["Older buildings, noise and parking", "Some streets flood in rain, by agency accounts"],
  },
  "Mubarak / Arabia": {
    verdict: "The Arabia area: mid-rise compounds and beach hotels inside the city, with the widest price range in town.",
    suits: "Buyers who want a beach-hotel complex inside the city.",
    popularity: "450 homes on FazWaz (10 Dec 2026); asking $1,080–2,980/m² (June 2026).",
    popUrl: REALTING,
    now: { level: "middle", text: "Town stock: roughly the euro level of 2010–2014, cheaper after inflation." },
    pipeline: [],
    outlook: COAST_OUTLOOK_TOWN,
  },
  Magawish: {
    verdict: "The quieter south of Hurghada and its next growth axis: over a million m² just allocated for hotels and water parks.",
    suits: "Off-plan buyers betting on the southern growth axis.",
    popularity: "Asking about $680–865/m² (June 2026); only 18 homes on FazWaz.",
    popUrl: REALTING,
    now: { level: "middle", text: "Town-edge prices; growth depends on the new tourism land being built." },
    pipeline: [{ t: "South Magawish tourism land", d: "16 plots, over 1 million m², about 856 hotel rooms and two water parks allocated.", when: "Oct 2026", src: "Daily News Egypt", url: "https://www.dailynewsegypt.com/2026/10/06/egypt-allocates-over-1-million-sqm-for-tourism-projects-in-hurghada/" }],
    outlook: { low: -0.02, base: 0.02, high: 0.06, text: "Upside if the allocated hotels get built: −2 %, +2 % and +6 % a year. Arithmetic, not a forecast." },
    weaknesses: ["Years of building work nearby"],
  },
  Dahar: {
    verdict: "The old town: souq, harbour and everyday Egyptian life at low prices.",
    suits: "Buyers who want town life on a small budget, not a beach home.",
    popularity: "Asking about $480–1,100/m² (June 2026).",
    popUrl: REALTING,
    now: { level: "middle", text: "Town stock: roughly the euro level of 2010–2014, cheaper after inflation." },
    pipeline: [],
    outlook: COAST_OUTLOOK_TOWN,
    weaknesses: ["Not a beach area", "Older stock and parts of town still lack water and sewage connections"],
  },
};

// ---- The other three regions: no price index anywhere, so no history line ----
const NILE_OUTLOOK = { low: -0.03, base: 0.01, high: 0.04, text: "There is no index to read a trend from, and local prices rise in pounds while the pound falls. We use −3 %, +1 % and +4 % a year in euros. Arithmetic, not a forecast." };
Object.assign(INSIGHTS, {
  "Marsa Alam": {
    verdict: "The quiet south of the Red Sea coast: Port Ghalib's marina compounds, many still being built, asking about as much per m² as Hurghada's town compounds.",
    suits: "Divers and buyers who want a calm sea home near a small airport, and who can wait for an off-plan home to be finished.",
    popularity: "Marsa Alam holds about 16 % of the Red Sea's hotel rooms (Red Sea Hotel Establishments Chamber, Dec 2026).",
    popUrl: ENT_HOTEL,
    now: { level: "unknown", text: "No price series for Marsa Alam. Enterprise (Dec 2026) reports that price rises in Hurghada, Safaga and Marsa Alam are “not as pronounced” as in the resorts run by one developer." },
    pipeline: [
      { t: "More hotel rooms in the south", d: "Jaz Hotel Group plans about 1,200 rooms across Hurghada, Marsa Alam and Sharm El Sheikh in 2027; Red Sea hotels say the corridor needs 50–60 % more rooms.", when: "2027", src: "Enterprise", url: ENT_HOTEL },
    ],
    outlook: { low: -0.02, base: 0.02, high: 0.05, text: "Like Hurghada town, without a series of its own: −2 %, +2 % and +5 % a year in euros. Arithmetic, not a forecast." },
    strengths: ["Marsa Alam Airport (RMF) minutes from Port Ghalib", "Reef bays and a much quieter coast than Hurghada"],
    weaknesses: ["Most homes for sale are off-plan", "Few everyday services outside Port Ghalib"],
  },
  Luxor: {
    verdict: "A lifestyle market on the Nile: village houses and a few gated compounds, with no price index and resale locked for five years under the general ownership rules.",
    suits: "Buyers who want to live with the temples and the river, or run a small guest house; not a quick-resale investment.",
    popularity: "Luxor's archaeological sites had about 5.9 million visits in 2024, the most of any governorate (CAPMAS).",
    popUrl: CAPMAS_SITES,
    now: { level: "unknown", text: "No reliable series: Numbeo has two contributors for Luxor. A Ministry of Housing blog puts ordinary Luxor flats at EGP 8,000–12,000/m² (about €130–190), far below what compounds marketed abroad ask." },
    pipeline: [
      { t: "Luxor Airport to 6 million passengers", d: "Planned capacity, against about 1.3 million passengers in 2024.", src: "Egyptian Gazette", url: AIRPORTS_2025 },
      { t: "More Nile cruise ships", d: "Six luxury ships launched or announced since 2025 on the Luxor–Aswan run.", when: "2025–2027", src: "La Revue des Hotels", url: NILE_CRUISE },
    ],
    outlook: NILE_OUTLOOK,
    strengths: ["Temples, tombs and the Nile on the doorstep", "Holiday lets in the villages: AirROI counts 281, booked on 31 % of nights"],
    weaknesses: ["No resale for five years, no farmland", "Summer highs of 41–42 °C"],
  },
  Aswan: {
    verdict: "A small, quiet Nile market with very few homes listed online for foreign buyers: lovely to live in, hard to price.",
    suits: "Buyers who already know Aswan and want a winter home by the river.",
    popularity: "49 holiday lets on AirROI, booked on 24 % of nights (Nov 2025–Oct 2026).",
    popUrl: AIRROI_ASWAN,
    now: { level: "unknown", text: "No reliable series. Aqarmap's average for local Aswan flats is about EGP 13,700/m² (about €220, undated); Nile-view homes ask far more." },
    pipeline: [
      { t: "Aswan Airport to 2.5 million passengers", d: "Planned capacity under the national airport programme to 2030.", src: "Egyptian Gazette", url: AIRPORTS_2025 },
      { t: "More Nile cruise ships", d: "Six luxury ships launched or announced since 2025 on the Luxor–Aswan run.", when: "2025–2027", src: "La Revue des Hotels", url: NILE_CRUISE },
    ],
    outlook: NILE_OUTLOOK,
    strengths: ["Islands, Nubian villages and a dry, sunny winter", "Philae and the High Dam close by"],
    weaknesses: ["Too few listings online to score", "No resale for five years, no farmland"],
  },
} satisfies Record<string, AreaInsight>);

/** Coast-wide projects shown on every area page. */
export const COAST_PIPELINE: Pipeline[] = [
  { t: "Hurghada Airport: a third terminal", d: "Planned at 10–15 million passengers on top of today's 13 million capacity; Hurghada is the first airport in Egypt's privatisation programme. No timeline yet.", src: "Italian Foreign Ministry", url: AIRPORT_T3 },
  { t: "14 new Red Sea tourist centres", d: "Announced in September 2026, with inland zones for second homes; new land is paused while the master plan is redrawn and plots under 20 % built face seizure.", when: "2026", src: "Enterprise", url: ENT_1118 },
  { t: "New desalination plant", d: "A Hurghada plant is one of five public–private plants due to run from about 2030.", when: "~2030", src: "Enterprise", url: DESAL },
  { t: "Hotels under construction", d: "The Red Sea counts 572 hotel projects with 108,000 rooms, plus 57,000 rooms under construction.", src: "Enterprise", url: ENT_HOTEL },
];
export const TOWN_WATCH = { text: "Parts of Hurghada still lack water and sewage connections; the city grew plot by plot without a city-wide plan.", src: "Enterprise", url: ENT_SPILL };

/** Series for the stock-style chart: one per locality that has a price history. */
export type SeriesDef = { id: string; name: string; area: string | null; points: PricePoint[]; outlook: { low: number; base: number; high: number }; rentYield: number; note?: string; region: string };
export const CHART_SERIES: SeriesDef[] = [
  { id: "town", region: "Hurghada", name: "Hurghada town", area: null, points: COAST_HISTORY, outlook: COAST_OUTLOOK_TOWN, rentYield: 0.03, note: "Ordinary flats in the town centre: agency and crowd quotes with different definitions, so read the direction, not the exact level. We leave out 2008–09 quotes (about €150 and \"from €320\"): they mixed unfinished outskirts and starting prices, so they would flatter the rise." },
  { id: "gouna", region: "Hurghada", name: "El Gouna", area: "El Gouna", points: INSIGHTS["El Gouna"].history!, outlook: INSIGHTS["El Gouna"].outlook, rentYield: 0.03, note: "Orascom's audited average for new homes sold each year; a richer mix explains part of the rise, and resale flats ask about half." },
  { id: "makadi", region: "Hurghada", name: "Makadi Heights", area: "Makadi Bay", points: INSIGHTS["Makadi Bay"].history!, outlook: INSIGHTS["Makadi Bay"].outlook, rentYield: 0.03, note: "Orascom's audited average for new homes sold each year at Makadi Heights." },
  { id: "ic", region: "Hurghada", name: "Intercontinental", area: "Intercontinental", points: INSIGHTS.Intercontinental.history!, outlook: COAST_OUTLOOK_TOWN, rentYield: 0.03, note: "Two agency quotes twelve years apart: about flat in dollars." },
  // One point each: today's middle asking price, because no reliable history exists.
  { id: "marsa", region: "Marsa Alam", name: "Marsa Alam & Port Ghalib", area: "Marsa Alam", points: [{ year: 2026, eurM2: 1060, kind: "ours", note: "middle asking price of 45 flats we read, mostly Port Ghalib, 11 Dec 2026", src: "Our listings", url: OURS }], outlook: INSIGHTS["Marsa Alam"].outlook, rentYield: 0.03, note: "No price index or series exists for Marsa Alam, so the chart starts today: the middle asking price of the flats we read, mostly new Port Ghalib compounds, then our three scenarios. Asking prices; sold prices are usually lower." },
  { id: "luxor", region: "Luxor", name: "Luxor", area: "Luxor", points: [{ year: 2026, eurM2: 865, kind: "ours", note: "middle asking price of 12 flats we read, most in one gated Nile-side compound, 11 Dec 2026", src: "Our listings", url: OURS }], outlook: NILE_OUTLOOK, rentYield: 0.03, note: "No reliable price series exists for Luxor (Numbeo has two contributors), so the chart starts today: the middle of the flats we read, most in one compound marketed abroad. Ordinary local flats ask far less, about EGP 8,000–12,000/m² by a Ministry of Housing blog (€130–190)." },
  { id: "aswan", region: "Aswan", name: "Aswan", area: "Aswan", points: [{ year: 2026, eurM2: 220, kind: "anecdotal", note: "Aqarmap's average for Aswan apartments, EGP 13,700/m², undated, seen Dec 2026", src: "Aqarmap", url: AQARMAP_ASWAN }], outlook: NILE_OUTLOOK, rentYield: 0.02, note: "We found too few Aswan homes online to measure a price of our own, and no series exists. The single point is Aqarmap's undated average for ordinary local flats; Nile-view homes marketed abroad ask many times more." },
];
/** The series for one area: its own if it has one, else Hurghada town. */
export function seriesForArea(area: string | null | undefined): SeriesDef {
  return CHART_SERIES.find((x) => x.area === area) ?? { ...CHART_SERIES[0], outlook: (area && INSIGHTS[area]?.outlook) || COAST_OUTLOOK_TOWN };
}
/** The regions that have no price history at all (one point, today). */
export const NO_HISTORY = new Set(["Marsa Alam", "Luxor", "Aswan"]);

/** Yearly rate between the first and last point (for the "past trend" scenario). */
export function trendOf(points: PricePoint[], years?: number) {
  const ps = [...points].sort((a, b) => a.year - b.year);
  if (ps.length < 2) return null;
  const last = ps[ps.length - 1];
  const first = years ? ps.find((p) => p.year >= last.year - years) ?? ps[0] : ps[0];
  const span = last.year - first.year;
  if (span <= 0) return null;
  return { rate: (last.eurM2 / first.eurM2) ** (1 / span) - 1, from: first.year, to: last.year };
}

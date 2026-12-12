// "Why this place", in more depth: what makes each place different, what
// draws people, where prices stand and could go, and everyday life for a
// foreign owner. Keyed by the PLACES ids in lib/dev-property-content.ts.
// Sources: research_notes/Egypt property search terms and market/
// (why_these_places, area_history_and_pipeline, price_growth_forecasts,
// tourism_demand), checked 10–11 Dec 2026. Every number links to its source.

export type GuideSrc = { name: string; url: string };
export type GuidePoint = { t: string; d: string; src?: GuideSrc };
export type PlaceGuide = {
  unique: string;
  draws: GuidePoint[];
  prices: { text: string; outlook: string; src: GuideSrc[] };
  life: GuidePoint[];
  /** Resort bays and districts worth knowing apart (Hurghada only). */
  bays?: GuidePoint[];
  watch: GuidePoint[];
};

const CLIMATE: GuideSrc = { name: "Climates to Travel", url: "https://www.climatestotravel.com/climate/egypt" };
const ODE_DECK: GuideSrc = { name: "Orascom Development, 1H 2026 deck", url: "https://odh-space.fra1.digitaloceanspaces.com/b66445f1711b9c86512e92bfb617c263.pdf" };
const ODE_1H26: GuideSrc = { name: "Orascom Development, 12 Aug 2026", url: "https://odh-space.fra1.digitaloceanspaces.com/b5dfcf79fae7b5a88f866128ef1af4ff.pdf" };
const ENT_SPILL: GuideSrc = { name: "Enterprise, 2 Dec 2026", url: "https://enterpriseam.com/egypt/2026/12/02/the-spillover/" };
const ENT_HOTEL: GuideSrc = { name: "Enterprise, 2 Dec 2026", url: "https://enterpriseam.com/egypt/2026/12/02/the-hotel-pipeline/" };
const ENT_SOMA: GuideSrc = { name: "Enterprise, 18 Nov 2026", url: "https://enterpriseam.com/egypt/2026/11/18/731814/" };
const ENT_PLOTS: GuideSrc = { name: "Enterprise, 5 Oct 2026", url: "https://enterpriseam.com/egypt/2026/10/05/red-sea-hotel-developers-get-a-lifeline-as-mostakbal-misr-steps-in-with-discounted-settlement-framework/" };
const ENT_POWER: GuideSrc = { name: "Enterprise, 30 Sep 2026", url: "https://enterpriseam.com/egypt/2026/09/30/how-egypt-decides-who-loses-power-when-gas-runs-short/" };
const AIRPORTS: GuideSrc = { name: "Egyptian Gazette, 2025", url: "https://egyptian-gazette.com/skyward/egyptian-airports-achieve-record-growth-amidst-ambitious-development-push/" };
const HRG_AIR: GuideSrc = { name: "Travel Weekly", url: "https://travelweekly.co.uk/destinations/hurghada-popular-red-sea-resort-egypt" };
const NUMBEO_HRG: GuideSrc = { name: "Numbeo, 5 Dec 2026 (7 contributors)", url: "https://www.numbeo.com/cost-of-living/compare_cities.jsp?country1=Egypt&city1=Hurghada&country2=Slovakia&city2=Bratislava" };
const NUMBEO_LXR: GuideSrc = { name: "Numbeo, 5 Dec 2026 (4 contributors)", url: "https://www.numbeo.com/cost-of-living/compare_cities.jsp?country1=Egypt&city1=Luxor&country2=Austria&city2=Vienna" };
const GOVUK_HEALTH: GuideSrc = { name: "GOV.UK travel advice", url: "https://www.gov.uk/foreign-travel-advice/egypt/health" };
const NILE_CRUISE: GuideSrc = { name: "La Revue des Hotels", url: "https://larevuedeshotels.com/en/luxury-nile-cruise-luxor-aswan" };
const OURS: GuideSrc = { name: "Our listings, 11 Dec 2026", url: "/property#results" };

export const PLACE_GUIDE: Record<string, PlaceGuide> = {
  hurghada: {
    unique: "A working town on a reef coast, with resort bays strung along it. You can choose between town life with shops, schools and hospitals, and a gated resort, at very different prices per m².",
    draws: [
      { t: "Winter sun", d: "Days of about 22 °C and a sea of about 22 °C in January; about 3,530 hours of sun a year.", src: CLIMATE },
      { t: "Four hours from Vienna", d: "Direct flights take about 3 h 50 min.", src: { name: "Skyscanner", url: "https://www.skyscanner.net/routes/vie/hrg/vienna-to-hurghada.html" } },
      { t: "A busy airport, getting bigger", d: "11.4 million passengers in 2025; a third terminal is planned to lift capacity to 20 million.", src: HRG_AIR },
      { t: "Reefs and islands off the beach", d: "Giftun and the reefs offshore are a short boat ride away; diving and snorkelling are part of daily life." },
    ],
    prices: {
      text: "Two markets. Resorts run by one developer sit at record euro prices: El Gouna's new-build average was about €5,440/m² in 2025, up about 66 % in euros since 2021, and Makadi Heights about €2,800/m² in the first half of 2026. Ordinary town flats ask roughly what they did around 2010 in euros, which is cheaper after inflation.",
      outlook: "Our scenarios for a town flat: −2 %, +2 % or +5 % a year in euros. Arithmetic, not a forecast.",
      src: [ODE_DECK, ODE_1H26],
    },
    bays: [
      { t: "El Gouna", d: "A lagoon town 22 km north with its own schools and marina; holiday lets booked on about 46 % of nights.", src: { name: "AirROI, Oct 2026", url: "https://www.airroi.com/airbnb-data/egypt/red-sea-governorate/hurghada" } },
      { t: "Sahl Hasheesh", d: "A resort bay near the airport and the deepest resale market: 637 homes listed on FazWaz on 10 Dec 2026.", src: { name: "FazWaz", url: "https://www.fazwaz.com.eg/en/property-for-sale/egypt/red-sea/hurghada/sahl-hasheesh" } },
      { t: "Makadi Heights", d: "Hilltop sea views 30 minutes south; 63 % of its sales in the first half of 2026 went to buyers from abroad.", src: ODE_1H26 },
      { t: "Soma Bay", d: "A golf and kitesurf peninsula; 30–35 % of homeowners are foreign, and hotel rooms are set to grow from 1,600 to about 3,000.", src: ENT_SOMA },
    ],
    life: [
      { t: "Costs", d: "A one-bed flat in the centre rents for about €176 a month against €896 in Bratislava; a simple meal costs about €3.60. Small samples.", src: NUMBEO_HRG },
      { t: "Schools", d: "British, American, German and international curricula in Hurghada and El Gouna.", src: { name: "El Gouna", url: "https://www.elgouna.com/the-town/education/egis" } },
      { t: "Health", d: "Fine for everyday needs; serious cases often go to larger hospitals, so get insurance that covers evacuation.", src: GOVUK_HEALTH },
      { t: "Power and internet", d: "Internet is usually good; in 2026 the government cut shop hours rather than homes when gas ran short.", src: ENT_POWER },
    ],
    watch: [
      { t: "New supply", d: "Many resort projects are launching at once, while town services lag behind." },
    ],
  },
  "marsa-alam": {
    unique: "The quiet southern coast, opened up when its airport began flights in 2001: reef bays, turtles and a lot more space than Hurghada, with Port Ghalib's marina as its small centre.",
    draws: [
      { t: "Sun and a warm winter sea", d: "About 3,960 hours of sun a year, a sea of about 23 °C in January and almost no rain.", src: CLIMATE },
      { t: "Turtles and sea grass", d: "Green turtles are regularly seen at Abu Dabbab; dugongs feed there too, but sightings come and go.", src: { name: "Rufford field report", url: "https://media.rufford.org/media/project_reports/21354-2%20Final%20Report.pdf" } },
      { t: "Room to grow", d: "About 16 % of the Red Sea's hotel rooms; hotel groups plan more in the south from 2027.", src: ENT_HOTEL },
    ],
    prices: {
      text: "No price series exists. The flats we read ask about €1,060/m² in the middle, mostly new Port Ghalib compounds, about as much as Hurghada's town compounds. Analysts say price rises here are “not as pronounced” as in the resorts run by one developer.",
      outlook: "Our scenarios: −2 %, +2 % or +5 % a year in euros. Arithmetic, not a forecast.",
      src: [OURS, ENT_SPILL],
    },
    life: [
      { t: "Pace", d: "Life gathers around Port Ghalib's marina and the hotels; outside them, everyday services are few." },
      { t: "Getting there", d: "Marsa Alam Airport (RMF) is close to Port Ghalib and the southern bays." },
      { t: "Health", d: "Ask how far the nearest hospital is before you buy, and get insurance that covers evacuation.", src: GOVUK_HEALTH },
    ],
    watch: [
      { t: "Off-plan and unbuilt plots", d: "Most homes for sale are off-plan, and in early 2026 the state took back more than 200 unbuilt coastal plots in Marsa Alam, El Quseir and South Sinai.", src: ENT_PLOTS },
    ],
  },
  luxor: {
    unique: "Ancient Thebes, Egypt's capital in the Middle and New Kingdoms: temples, tombs and the Nile in one small town. Greek and Roman travellers left more than a thousand inscriptions in a single royal tomb; people have come to look for over two thousand years.",
    draws: [
      { t: "Visitors all year round", d: "About 5.9 million visits to its ancient sites in 2024.", src: { name: "CAPMAS via Global Tourism Statistics", url: "https://www.globaltourismstatistics.com/egypt" } },
      { t: "New reasons to come", d: "The Avenue of Sphinxes between Karnak and Luxor Temple reopened in November 2021.", src: { name: "PBS NewsHour (AP), Nov 2021", url: "https://www.pbs.org/newshour/arts/egypt-unveils-renovated-avenue-of-the-sphinxes-in-luxor" } },
      { t: "More Nile ships", d: "Six luxury cruise ships have launched or been announced since 2025 on the Luxor–Aswan run.", src: NILE_CRUISE },
      { t: "An airport with room to grow", d: "About 1.3 million passengers in 2024, with planned capacity of 6 million.", src: AIRPORTS },
    ],
    prices: {
      text: "Two price worlds. Ordinary local flats ask about EGP 8,000–12,000/m² (about €130–190); homes in compounds marketed abroad ask far more: the middle of the flats we read is about €865/m². No series exists, and local prices rise in pounds while the pound falls.",
      outlook: "Our scenarios: −3 %, +1 % or +4 % a year in euros. Arithmetic, not a forecast.",
      src: [{ name: "Ministry of Housing blog (undated)", url: "https://blogs.realestate.gov.eg/?p=91497" }, OURS],
    },
    life: [
      { t: "Seasons", d: "Winter days of about 23 °C and cool nights of about 7 °C; summer highs of about 41 °C.", src: CLIMATE },
      { t: "Costs", d: "A one-bed flat in the centre rents for about €115 a month against €1,184 in Vienna; a cappuccino about €1.20. Very small samples.", src: NUMBEO_LXR },
      { t: "Renting out", d: "AirROI counts 281 holiday lets, booked on about 31 % of nights.", src: { name: "AirROI, Oct 2026", url: "https://airroi.com/airbnb-data/egypt/luxor" } },
      { t: "Schools", d: "We found no international school in Luxor; check options before moving with children." },
    ],
    watch: [
      { t: "Five-year resale rule", d: "Under the general ownership law a foreigner cannot resell within five years without an exemption, and cannot buy farmland: many village houses stand on it.", src: { name: "GAFI, 2026", url: "https://www.investinegypt.gov.eg/PublishingImages/Lists/ContentPageDetails/AllItems/Ownership%20of%20Real%20Property%20for%20Private%20Residential%20Purposes%20by.pdf" } },
    ],
  },
  aswan: {
    unique: "A town of granite islands, Nubian villages and Philae, where Europeans have wintered since the railway arrived in 1898 and Thomas Cook built the Old Cataract Hotel in 1899.",
    draws: [
      { t: "Dry winter warmth", d: "About 3,865 hours of sun and 10 mm of rain a year; January days of about 23 °C.", src: CLIMATE },
      { t: "Islands, temples and the river", d: "Philae, the islands and day trips to Abu Simbel; the Luxor–Aswan cruise run is adding ships.", src: NILE_CRUISE },
      { t: "Better connections coming", d: "Aswan Airport is planned for 2.5 million passengers under the national airport programme.", src: AIRPORTS },
    ],
    prices: {
      text: "Very low for local flats: Aqarmap's average is about EGP 13,700/m² (about €220, undated) and New Aswan about EGP 11,100/m². Nile-view homes marketed abroad ask many times more, but we found only two online.",
      outlook: "Our scenarios: −3 %, +1 % or +4 % a year in euros. Arithmetic, not a forecast.",
      src: [{ name: "Aqarmap Aswan", url: "https://aqarmap.com.eg/en/for-sale/apartment/aswan/" }, { name: "Aqarmap New Aswan", url: "https://aqarmap.com.eg/en/for-sale/apartment/aswan/new-aswan/" }],
    },
    life: [
      { t: "Seasons", d: "Live here in winter: July and August average about 42 °C.", src: CLIMATE },
      { t: "Renting out", d: "Only 49 holiday lets on AirROI, booked on about 24 % of nights: a home to live in more than to let.", src: { name: "AirROI, Oct 2026", url: "https://airroi.com/airbnb-data/egypt/aswan-governorate/aswan" } },
      { t: "Pace", d: "A small, slow Nile town: feluccas, the corniche and the souq; Luxor lies north along the Nile." },
    ],
    watch: [
      { t: "Hard to price and resell", d: "Few homes are listed for foreign buyers, the five-year resale rule applies, and no farmland can be bought." },
    ],
  },
};

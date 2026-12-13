// Copy and sourced facts for the property search (/property).
// Research: reports/Egypt property search terms and market.md (Dec 2026).
// Every number links to where it comes from; our own arithmetic says so.

export type Fact = { tone: "up" | "watch"; title?: string; big: string; text: string; src: string; url: string };

/** The strip under the hero: why people buy here, with the honest counterweights. */
export const MARKET_STRIP: Fact[] = [
  { tone: "up", title: "Record visitors", big: "19M", text: "tourists visited Egypt in 2025, a record and 21 % more than in 2024", src: "Ministry of Tourism via Amwal Al Ghad", url: "https://en.amwalalghad.com/egypt-welcomes-record-19-mln-tourists-in-2025-outpacing-global-growth/" },
  { tone: "up", title: "Busy airport", big: "11.4M", text: "passengers used Hurghada Airport in 2025, its first year above 10 million", src: "Travel Weekly", url: "https://travelweekly.co.uk/destinations/hurghada-popular-red-sea-resort-egypt" },
  { tone: "up", title: "Growth target", big: "30M", text: "visitors a year is the government's target for 2031, with hotel rooms and flights to match", src: "OECD Tourism Trends 2026", url: "https://www.oecd.org/en/publications/oecd-tourism-trends-and-policies-2026_3fd3cd75-en/full-report/egypt_2a712392.html" },
  { tone: "up", title: "Resort prices up", big: "+66 %", text: "in euros: El Gouna's developer price per m², 2021 to 2025 (our conversion of the pound figures)", src: "Orascom Development results via Enterprise", url: "https://enterpriseam.com/egypt/2025/03/12/orascom-development-sees-revenues-rise-42-2-in-2024/" },
  { tone: "up", title: "Hotels filling up", big: "+11 %", text: "more hotel nights on the Red Sea in 2025, ahead of the Bahamas, Mauritius and the Dominican Republic", src: "STR–CoStar via Enterprise", url: "https://enterpriseam.com/egypt/2026/12/02/the-business-of-a-better-holiday/" },
  { tone: "up", title: "Foreign buyers in", big: "$2.8bn", text: "spent by non-residents on Egyptian property in 2025/26, up 47 % on the year before", src: "Central Bank via Time", url: "https://africa.time.com/africa/egypts-big-bet-on-exporting-real-estate/" },
  { tone: "watch", title: "Town prices down", big: "−32 %", text: "in euros: Egypt's national asking-price index 2022–25, while it doubled in pounds. Town stock lost value, resorts held it", src: "Aqarmap index via Global Property Guide", url: "https://www.globalpropertyguide.com/africa/egypt/price-history" },
  { tone: "up", title: "Sun all year", big: "3,500 h", text: "of sunshine a year in Hurghada; the sea is about 22 °C in January", src: "Climates to Travel", url: "https://www.climatestotravel.com/climate/egypt" },
  { tone: "up", title: "Close to Europe", big: "~4 h", text: "direct flight from Vienna to Hurghada", src: "FlightConnections", url: "https://www.flightconnections.com/flights-from-vie-to-hrg" },
  { tone: "up", title: "Luxor's pull", big: "5.9M", text: "visits to Luxor's ancient sites in 2024, more than any other governorate", src: "CAPMAS via Global Tourism Statistics", url: "https://www.globaltourismstatistics.com/egypt" },
  { tone: "watch", title: "Realistic rent", big: "2–5 %", text: "net rental return is a realistic range once management, fees and wear are paid", src: "AirROI, aqarproperty", url: "https://aqarproperty.com/red-sea-rental-yields-report/" },
  { tone: "watch", title: "No sold prices", big: "0", text: "official records of sold prices: every price you see is an asking price", src: "CBE price index work", url: "https://cures.hias.hit-u.ac.jp/wp-content/uploads/2026/02/Developing-a-Residential-Property-Price-Index-for-Egypt.pdf" },
];

export type Place = {
  id: string;
  name: string;
  line: string;
  photo: string;
  photoCredit: string;
  story: string;
  numbers: { big: string; text: string; url: string }[];
  watch: string;
  listings: "search" | "project" | "guide";
};

/** Why here: the long story first, then the numbers that matter to a buyer. */
export const PLACES: Place[] = [
  {
    id: "hurghada",
    name: "Hurghada",
    line: "Sea, sun and a working town",
    photo: "/images/rooftop-terrace-sunrise-sea_IMG_20251003_064411.jpg",
    photoCredit: "Hurghada · photo by Luxor Rising",
    story: "A fishing village until oil was found in 1913, Hurghada turned to tourism in the 1980s. Today it is a real town of shops, schools and hospitals on a reef coast, with resort bays (El Gouna, Sahl Hasheesh, Makadi, Soma Bay) along it.",
    numbers: [
      { big: "11.4M", text: "airport passengers in 2025", url: "https://travelweekly.co.uk/destinations/hurghada-popular-red-sea-resort-egypt" },
      { big: "22 °C", text: "sea in January, 28 °C in August", url: "https://www.climatestotravel.com/climate/egypt" },
      { big: "36 %", text: "of nights a typical holiday flat is booked", url: "https://www.airroi.com/airbnb-data/egypt/red-sea-governorate/hurghada" },
    ],
    watch: "Plenty of new supply; town flats have lost value in euros. Resorts with a track record have held it better.",
    listings: "search",
  },
  {
    id: "luxor",
    name: "Luxor",
    line: "People have come here for 3,000 years",
    photo: "/dev-property/project/rooftop.jpg",
    photoCredit: "Concept visualisation (AI), our Luxor project",
    story: "Ancient Thebes, capital of Egypt in the Middle and New Kingdoms and a UNESCO World Heritage Site since 1979. Greek and Roman travellers left over a thousand inscriptions in one royal tomb alone; Thomas Cook's first Nile steamer party came in 1869. A quiet Nile town with balloons at dawn.",
    numbers: [
      { big: "5.9M", text: "visits to its ancient sites in 2024", url: "https://www.globaltourismstatistics.com/egypt" },
      { big: "+8 %", text: "airport passengers, Jan–Sep 2026", url: "https://egyptian-gazette.com/skyward/egyptian-airports-record-positive-growth" },
      { big: "31 %", text: "of nights a typical holiday home is booked", url: "https://airroi.com/airbnb-data/egypt/luxor" },
    ],
    watch: "Summers reach 41 °C. Few foreign buyers, so resale takes time; local prices are low and rise mostly in pounds.",
    listings: "project",
  },
  {
    id: "aswan",
    name: "Aswan",
    line: "Egypt's winter town on the Nile",
    photo: "/images/experiences/philae-temple-aswan/gallery/2/image.jpg",
    photoCredit: "Philae, Aswan · Diego Delso, CC BY-SA 4.0, Wikimedia Commons",
    story: "A winter health resort since Thomas Cook built the Old Cataract Hotel in 1899, with Nubian villages, Philae and granite islands in the river. One of the sunniest towns in the world: about 3,860 hours a year.",
    numbers: [
      { big: "3,860 h", text: "of sunshine a year", url: "https://www.climatestotravel.com/climate/egypt" },
      { big: "2.5M", text: "planned airport capacity", url: "https://egyptian-gazette.com/skyward/egyptian-airports-achieve-record-growth-amidst-ambitious-development-push/" },
      { big: "24 %", text: "of nights a holiday home is booked", url: "https://airroi.com/airbnb-data/egypt/aswan-governorate/aswan" },
    ],
    watch: "A small market with little data. Best for living in winter, less for rental income.",
    listings: "guide",
  },
  {
    id: "marsa-alam",
    name: "Marsa Alam",
    line: "Reefs, turtles and space",
    photo: "/dev-property/areas/marsa-alam/1.jpg",
    photoCredit: "Marsa Alam coast · Roland Unger, CC BY-SA 4.0, Wikimedia Commons",
    story: "A newer resort coast south of Hurghada, opened up when its airport started flights in 2001. Known for reefs, green turtles and dugongs at Abu Dabbab, and a sunnier, quieter pace.",
    numbers: [
      { big: "3,960 h", text: "of sunshine a year", url: "https://www.climatestotravel.com/climate/egypt" },
      { big: "16 %", text: "of the Red Sea's hotel rooms", url: "https://enterpriseam.com/egypt/2026/12/02/the-hotel-pipeline/" },
      { big: "23 °C", text: "sea in January", url: "https://www.climatestotravel.com/climate/egypt" },
    ],
    watch: "Far from town services and hospitals; mostly resort stock with thin resale data.",
    listings: "guide",
  },
];

/** How the market moved: the only clean coastal series, and the national index for contrast. */
// Orascom Development's average El Gouna new-build price per m², converted at
// each year's average EGP/EUR (World Bank × FRED; 2026 = first half, rate to date).
export const EL_GOUNA_SERIES = [
  { year: 2018, egp: 40975, eurEgp: 21.0 },
  { year: 2019, egp: 50940, eurEgp: 18.77 },
  { year: 2020, egp: 56581, eurEgp: 17.98 },
  { year: 2021, egp: 61193, eurEgp: 18.51 },
  { year: 2022, egp: 72039, eurEgp: 20.18 },
  { year: 2023, egp: 128697, eurEgp: 33.13 },
  { year: 2024, egp: 233250, eurEgp: 49.01 },
  { year: 2025, egp: 302691, eurEgp: 55.66 },
  { year: 2026, egp: 312021, eurEgp: 56.84 },
].map((r) => ({ ...r, eur: Math.round(r.egp / r.eurEgp) }));

export const OUTLOOK: Fact[] = [
  { tone: "up", big: "30M", text: "tourists a year targeted by 2031, from 19M in 2025", src: "OECD", url: "https://www.oecd.org/en/publications/oecd-tourism-trends-and-policies-2026_3fd3cd75-en/full-report/egypt_2a712392.html" },
  { tone: "up", big: "20M", text: "passenger capacity planned for Hurghada Airport with a third terminal, from 13M today", src: "Travel Weekly", url: "https://travelweekly.co.uk/destinations/hurghada-popular-red-sea-resort-egypt" },
  { tone: "up", big: "~2029", text: "high-speed rail linking Hurghada and Safaga to Qena and the Nile Valley (delayed from 2026)", src: "Red Sea Developer", url: "https://redseadeveloper.com/2025/08/16/high-speed-rail-project-qena-safaga-hurghada/" },
  { tone: "up", big: "44–46k", text: "hotel rooms in Egypt's pipeline, 90 % upscale; delivery is slow", src: "Enterprise", url: "https://enterpriseam.com/egypt/2026/12/02/the-hotel-pipeline/" },
  { tone: "watch", big: "12–15 %", text: "inflation expected for 2026/27 (IMF 14.8 %, Fitch 12 %): prices rise in pounds, the pound falls against the euro", src: "Egypt Today / IMF", url: "https://www.egypttoday.com/Article/3/150203/Egypt’s-economy-set-to-grow-5-1-in-2026-IMF" },
  { tone: "watch", big: "−13 %", text: "developer sales on the Red Sea and Sokhna in the first nine months of 2026", src: "Daily News Egypt", url: "https://www.dailynewsegypt.com/2026/11/08/egypts-real-estate-sales-reach-egp-1-065trn-in-9m-2026-up-2/" },
];

/** Our scenarios for a home bought today, in euros a year. Not a forecast anyone published. */
export const SCENARIOS = [
  { id: "low", name: "Cautious", rate: -0.02, note: "The pound keeps falling faster than prices rise, as in 2022–25 for town stock." },
  { id: "base", name: "Middle", rate: 0.02, note: "Prices in pounds roughly keep pace with the pound's fall; tourism keeps growing." },
  { id: "high", name: "Strong", rate: 0.06, note: "Resort-style gains like El Gouna's 2021–25, held over time." },
] as const;

// ---- Our own project (working name), Luxor ----
export const PROJECT = {
  slug: "villa-sitamun",
  name: "Villa Sitamun",
  nameNote: "Named after Sitamun, a princess of ancient Thebes and eldest daughter of Amenhotep III, whose family lived in the palace of Malqata at Thebes, today's Luxor.",
  tag: "Our project · Luxor, Egypt",
  place: "By the Nile, Luxor",
  line: "Twelve homes with roof terraces by the Nile, built by a local family with local craftsmen.",
  status: "In planning",
  homes: "12 homes: 1–2 bed apartments with private roof terraces, and 3-bed garden villas",
  label: "Concept visualisations made with AI. Not photos of a finished building; plans, sizes and terms will change.",
  shots: [
    { file: "/dev-property/project/aerial.jpg", title: "The site at sunrise", text: "Low homes around a long pool garden, palm groves, the Nile and the Theban hills." },
    { file: "/dev-property/project/entrance.jpg", title: "The gate", text: "Lime-plaster walls, carved wood and bougainvillea, on a quiet lane." },
    { file: "/dev-property/project/courtyard.jpg", title: "The pool courtyard", text: "Shaded loggias and daybeds around one shared pool." },
    { file: "/dev-property/project/rooftop.jpg", title: "Your roof terrace", text: "Every home has one: balloons at dawn, the Nile at dusk." },
    { file: "/dev-property/project/living.jpg", title: "Living room", text: "Vaulted ceilings keep rooms cooler; local wood and handwoven rugs." },
    { file: "/dev-property/project/bedroom.jpg", title: "Bedroom under a dome", text: "Mashrabiya shutters for shade and air, a balcony to the hills." },
    { file: "/dev-property/project/kitchen.jpg", title: "Kitchen and dining", text: "Limestone, handmade tiles, doors open to the courtyard." },
    { file: "/dev-property/project/villa.jpg", title: "Garden villa", text: "Three bedrooms, a plunge pool and a shaded roof." },
    { file: "/dev-property/project/construction.jpg", title: "How it would be built", text: "A concrete frame with brick vaults, built in stages you can visit." },
    { file: "/dev-property/project/plan.jpg", title: "A 2-bed apartment", text: "Two bedrooms, two bathrooms, balcony and a private roof terrace." },
  ],
  perks: [
    { t: "Owned and built locally", d: "The land belongs to a Luxor family and a local builder does the work. You deal with the owners, not a chain of agents." },
    { t: "Everything is open to talk", d: "Price, payment plan, finishes, size and hand-over date. Tell us what works for you and we will shape the deal around it." },
    { t: "Pay as it is built", d: "Stage payments tied to what you can see on site, sent in euros from abroad through a licensed bank." },
    { t: "Rental if you want it", d: "Our Luxor team can let and look after your home while you are away, or keep it just for you." },
    { t: "Your trip counts", d: "If you buy, the price of your viewing trip comes off the purchase." },
    { t: "Craft, not catalogue", d: "Lime plaster, mashrabiya, local stone and wood, made by Luxor craftsmen." },
  ],
  stages: [
    { t: "Land and permits", d: "Title and building permit checked by an independent lawyer before anyone pays." },
    { t: "Frame and vaults", d: "Concrete frame and brick vaults; first stage payment." },
    { t: "Walls, roofs and terraces", d: "Lime plaster, mashrabiya, roof terraces; second stage." },
    { t: "Finishes and garden", d: "Kitchens, bathrooms, pool and planting; final stage." },
    { t: "Keys", d: "Hand-over with registered paperwork, and rental set-up if you want it." },
  ],
};

// ---- The viewing trip (services) ----
export const TRIP_TIERS = [
  {
    id: "adventure",
    name: "Adventure",
    sub: "A viewing day",
    rate: 330,
    points: [
      "Your concierge and a private car with driver for the day",
      "The homes on your list booked and confirmed in advance",
      "Our local contacts: agents, compound managers, builders",
      "Short notes after each viewing, so you can compare",
    ],
  },
  {
    id: "original",
    name: "Original",
    sub: "Viewings with research",
    rate: 450,
    points: [
      "Everything in Adventure",
      "A research pack per home before you fly: comparable prices, fees, the developer's record",
      "Every conversation interpreted in Arabic, price talks included",
      "Time for one Luxor or Red Sea experience",
    ],
  },
  {
    id: "signature",
    name: "Signature",
    sub: "Full support, start to finish",
    rate: 800,
    points: [
      "Everything in Original",
      "Deep research before you decide: we coordinate an independent lawyer's title check and document review",
      "Our market data for your price talks: €/m², how the area compares, estimated rent",
      "Hotel and airport transfers arranged, and follow-up after you fly home until signing, or until you decide not to buy",
    ],
  },
] as const;

/** The viewing day, told from the concierge's side: used wherever a home offers "see it in person". */
export const VIEWING_PITCH = {
  t: "Your concierge, on your side from the first viewing to your decision",
  lede: "You enjoy the holiday; we do the legwork. A fixed price for the day, the same whether you buy or not, so our only job is to get it right for you.",
  points: [
    ["Start to finish, no hassle", "we plan the route, book and confirm every viewing, and drive you between the homes. You just turn up."],
    ["Checked locally", "we ask the compound, the neighbours and the builders we know what the listing leaves out, before and during your visit."],
    ["An honest verdict", "we tell you plainly whether a home is worth it, and when it is not."],
    ["Every word in Arabic", "we interpret every conversation, price talks included, and bring our market data. You decide; the licensed agency makes the offer."],
    ["Your holiday, to the full", "mix in a temple at dawn, a felucca at sunset or a Red Sea reef, and live the place you might call home."],
  ] as [string, string][],
  price: "From €330 a day, priced by group size and days like every trip; interpreting in Arabic from the Original day, from €450. The day costs the same whether you buy or not.",
};

export const TRIP_PROMISE = "A fixed price for the day, the same whether you buy or not, and we tell you plainly when a home is not worth buying. You decide; the licensed agency makes the offer.";

/** The viewing day's scope, word for word the same in the Terms, the checkout
 *  and the property pages (Egypt's broker register, Decision 578/2025: a viewing
 *  day is a fixed-price service, not brokerage; any contingent fee only through a
 *  registered entity). Shorten only in tight UI, with a link. */
export const VIEWING_DAY = {
  product:
    "A fixed-price day with your own concierge. We plan the viewings with registered agencies, drive you between them, interpret every conversation in Arabic — price talks included — and check each home with you. We give you our local view and our market data: prices per m², how the area compares, estimated rent, the questions to ask. You decide; the licensed agency makes the offer. The day costs the same whether you buy or not.",
  short: "A fixed-price day: we plan the viewings, drive you, interpret every word in Arabic and give you our local view. You decide; the licensed agency makes the offer.",
  offer: [
    "Market information and our data",
    "Comparison of areas and homes",
    "Rent estimates (est.)",
    "A checklist of what to look at",
    "Questions for the agency and developer",
    "Introductions to independent licensed lawyers and registered agencies",
    "Interpreting and practical help all day",
    "Signature: a written data analysis of your shortlist (price vs market, risks, rent scenarios, est.)",
    "Signature: your purchase planned like a project, with a timeline, a document checklist and interpreted meetings",
    "Signature: a rental plan for pricing, listing and channels (est.)",
  ],
  dont: [
    "Not part of a viewing day: making offers, signing or handling purchase money (a registered agency does that)",
    "Legal advice",
    "Surveys or valuations",
    "Investment advice",
    "Running a rental or taking a share of rent",
  ],
  disclaimer:
    "We are not currently a registered estate agent or broker: we don't make offers, sign or hold money for you. The licensed agency makes the offer; we interpret every word and you decide.",
  terms: "/legal/terms#viewing-days",
} as const;
export const SHORTLIST_NOTE = "A personal shortlist made from public listings, for information only. Not an offer, not investment advice. Each home belongs to the agency that published it; we link to the source.";

/** "Why buy now": the three reasons, each with a number and a source. */
export const WHY_NOW: { big: string; t: string; d: string; src: string; url: string }[] = [
  {
    big: "−32 %",
    t: "Inflation made it cheap in euros",
    d: "Egypt's prices doubled in pounds from 2021 to 2025, but the pound fell faster, so the national asking-price index lost about a third in euros. For a buyer paying in euros, many homes cost less than five years ago.",
    src: "Global Property Guide",
    url: "https://www.globalpropertyguide.com/africa/egypt/price-history",
  },
  {
    big: "€1,000",
    t: "Budget buying on the sea",
    d: "A typical flat asks about €1,000 per m², and hundreds of homes ask under €50,000, on a coast with sun most of the year.",
    src: "Our count of listings",
    url: "#results",
  },
  {
    big: "2–5 %",
    t: "A long view, paid for by rent",
    d: "Holiday lets earn about 2–5 % a year after costs on measured data, while visitors rise from 19 million toward the 30 million target for 2031. Rent carries the home while you wait.",
    src: "AirROI · OECD",
    url: "https://www.oecd.org/en/publications/oecd-tourism-trends-and-policies-2026_3fd3cd75-en/full-report/egypt_2a712392.html",
  },
];
export const WHY_NOW_CAVEAT = "Nobody can time the bottom: if the pound falls again, homes priced in pounds lose euro value. Resorts with a track record have held up best.";

// "Life there": the everyday we know from living and working between the Red
// Sea and Luxor, with our own experiences as the way to try it. Experience
// links go to live product pages; titles are theirs.
export type LifePick = { slug: string; t: string };
export type LifePlace = { id: string; name: string; where: string; rhythm: [string, string][]; picks: LifePick[]; media: { img: string; video?: string; credit: string } };
export const LIFE = {
  eyebrow: "Life there",
  t: "Why millions choose Egypt, and what a week there feels like",
  lede: "We live and work between the Red Sea and Luxor. This is the everyday we know: the hours, the habits, what we do on a free day. Try it before you buy.",
  visitors: { big: "19 million", text: "visitors came to Egypt in 2025, more than ever before", src: "Ministry of Tourism via Amwal Al Ghad", url: "https://en.amwalalghad.com/egypt-welcomes-record-19-mln-tourists-in-2025-outpacing-global-growth/" },
  places: [
    {
      id: "sea", name: "On the Red Sea", where: "Hurghada, El Gouna, Marsa Alam",
      media: { img: "/images/beach-calm-sea-boat-swimmers_IMG_20251003_152455.jpg", credit: "Real photo · Luxor Rising · the Red Sea" },
      rhythm: [["Morning", "A swim before breakfast, while the sea is calm and the reef is clear."], ["Day", "Work from a shaded terrace, or take a boat out to the islands."], ["Evening", "The marina or the old souq once the heat drops; dinner late and outdoors."]],
      picks: [{ slug: "red-sea-boat-snorkelling", t: "A boat day on the reefs" }, { slug: "private-desert-safari", t: "The desert at sunset" }, { slug: "el-quseir-wadi-el-gemal", t: "El Quseir and Wadi el Gemal" }, { slug: "hurghada-to-luxor-crossing", t: "Across to Luxor" }],
    },
    {
      id: "luxor", name: "In Luxor", where: "Both banks of the Nile",
      media: { img: "/videos/real/g/village-poster.jpg", video: "/videos/real/g/village.mp4", credit: "Real film · Luxor Rising · the Theban hills at sunset" },
      rhythm: [["Morning", "Balloons over the hills at sunrise, then temples before the crowds."], ["Day", "Slow hours by the river; the market for bread, fruit and spices."], ["Evening", "A felucca at sunset, and the temples lit after dark."]],
      picks: [{ slug: "hot-air-balloon-luxor", t: "Balloon at dawn" }, { slug: "karnak-at-dawn", t: "Karnak at first light" }, { slug: "felucca-sunset-sail", t: "Felucca at sunset" }, { slug: "luxor-by-night", t: "Luxor by night" }],
    },
    {
      id: "aswan", name: "In Aswan", where: "Upper Egypt, a drive from Luxor",
      media: { img: "/images/cards/nubian-village-aswan-boat.jpg", credit: "Real photo · Luxor Rising · Aswan" },
      rhythm: [["Morning", "A boat to Philae while the water is still."], ["Day", "Islands, granite and Nubian villages with painted houses."], ["Evening", "Mint tea on the far bank as the dunes turn gold."]],
      picks: [{ slug: "philae-temple-aswan", t: "Philae by boat" }, { slug: "nubian-village-aswan-boat", t: "A Nubian village" }],
    },
  ] as LifePlace[],
  everyday: [
    ["Winter", "The best months: warm days, cool nights, and Europe about four hours away."],
    ["Summer", "Hot. Life moves to early mornings and late evenings, and the sea does the rest."],
    ["Costs", "Daily life costs little in pounds; imported goods, private schools and compound fees do not."],
    ["The year", "Many owners we meet split it: winters here, summers at home, the flat let in between."],
  ] as [string, string][],
};

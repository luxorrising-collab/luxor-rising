// The destination hubs (/luxor, /hurghada), in more depth: key facts, why
// people come, everyday life, the seasons, getting there and around, where to
// stay and a day in the life. Laid out like the property area pages, but only
// what a visitor needs: no homes, prices per m² or rents.
// Every number links to its source; checked 12 Dec 2026.

export type Src = { name: string; url: string };
export type Point = { t: string; d: string; src?: Src };
export type Scene = {
  time: string;
  label: string;
  title: string;
  text: string;
  img: string;
  video?: string;
  alt: string;
  picks: { href: string; t: string }[];
};
export type ClimateRow = { m: string; hi: number; lo: number; sea?: number };
export type DestinationGuide = {
  name: string;
  region: string;
  geo: { lat: number; lng: number };
  facts: { dt: string; dd: string }[];
  summary: string;
  tabs: { id: string; label: string; title: string; lead?: string; points: Point[] }[];
  day: { eyebrow: string; title: string; lede: string; scenes: Scene[] };
  climate: { rows: ClimateRow[]; note: string; src: Src };
  attractions: string[];
  faq: { question: string; answer: string }[];
  /** Local prototype only: the property area analysis for this place. */
  propertyHref: string;
};

const CLIMATE_LXR: Src = { name: "Climates to Travel, Luxor (1991–2020)", url: "https://www.climatestotravel.com/climate/egypt/luxor" };
const CLIMATE_HRG: Src = { name: "Climates to Travel, Hurghada (1991–2020)", url: "https://www.climatestotravel.com/climate/egypt/hurghada" };
const UNESCO: Src = { name: "UNESCO World Heritage Centre", url: "https://whc.unesco.org/en/list/87/" };
const WIKI_LXR: Src = { name: "Wikipedia, Luxor", url: "https://en.wikipedia.org/wiki/Luxor" };
const WIKI_LXR_AIR: Src = { name: "Wikipedia, Luxor International Airport", url: "https://en.wikipedia.org/wiki/Luxor_International_Airport" };
const WIKI_HRG: Src = { name: "Wikipedia, Hurghada", url: "https://en.wikipedia.org/wiki/Hurghada" };
const WIKI_HRG_AIR: Src = { name: "Wikipedia, Hurghada International Airport", url: "https://en.wikipedia.org/wiki/Hurghada_International_Airport" };
const VISITS: Src = { name: "CAPMAS via Global Tourism Statistics", url: "https://www.globaltourismstatistics.com/egypt" };
const SPHINX: Src = { name: "PBS NewsHour (AP), Nov 2021", url: "https://www.pbs.org/newshour/arts/egypt-unveils-renovated-avenue-of-the-sphinxes-in-luxor" };
const NILE_CRUISE: Src = { name: "La Revue des Hotels", url: "https://larevuedeshotels.com/en/luxury-nile-cruise-luxor-aswan" };
const AIRPORTS: Src = { name: "Egyptian Gazette, 2025", url: "https://egyptian-gazette.com/skyward/egyptian-airports-achieve-record-growth-amidst-ambitious-development-push/" };
const HRG_AIR: Src = { name: "Travel Weekly", url: "https://travelweekly.co.uk/destinations/hurghada-popular-red-sea-resort-egypt" };
const VIE_HRG: Src = { name: "Skyscanner", url: "https://www.skyscanner.net/routes/vie/hrg/vienna-to-hurghada.html" };
const GOVUK_HEALTH: Src = { name: "GOV.UK travel advice", url: "https://www.gov.uk/foreign-travel-advice/egypt/health" };
const NUMBEO_LXR: Src = { name: "Numbeo, Dec 2026 (small sample)", url: "https://www.numbeo.com/cost-of-living/compare_cities.jsp?country1=Egypt&city1=Luxor&country2=Austria&city2=Vienna" };
const NUMBEO_HRG: Src = { name: "Numbeo, Dec 2026 (small sample)", url: "https://www.numbeo.com/cost-of-living/compare_cities.jsp?country1=Egypt&city1=Hurghada&country2=Slovakia&city2=Bratislava" };
const GOUNA_SCHOOLS: Src = { name: "El Gouna", url: "https://www.elgouna.com/the-town/education/egis" };
const SOMA: Src = { name: "Enterprise, 18 Nov 2026", url: "https://enterpriseam.com/egypt/2026/11/18/731814/" };
const POWER: Src = { name: "Enterprise, 30 Sep 2026", url: "https://enterpriseam.com/egypt/2026/09/30/how-egypt-decides-who-loses-power-when-gas-runs-short/" };
const CROSSING: Src = { name: "Our Hurghada → Luxor day", url: "/experiences/hurghada-to-luxor-crossing" };

export const DESTINATION_GUIDE: Record<string, DestinationGuide> = {
  luxor: {
    name: "Luxor",
    region: "Luxor Governorate",
    geo: { lat: 25.6872, lng: 32.6396 },
    facts: [
      { dt: "Ancient Thebes", dd: "UNESCO, 1979" },
      { dt: "From Cairo", dd: "about 670 km" },
      { dt: "Airport", dd: "LXR · 6 km" },
      { dt: "January days", dd: "about 23 °C" },
      { dt: "Rain", dd: "almost none" },
    ],
    summary:
      "Luxor is ancient Thebes, the capital of Egypt in the Middle and New Kingdoms, and a town of about 285,000 people on the Nile. Karnak and Luxor Temple stand in the town; across the river lie the Valley of the Kings, the Valley of the Queens and the memorial temples. Come between October and April, and start at opening time.",
    tabs: [
      {
        id: "why",
        label: "Why people come",
        title: "Why people come to Luxor",
        lead: "Thebes was the city of the god Amun and the seat of the pharaohs at the height of their power. Much of it is still standing, on both sides of one river.",
        points: [
          { t: "Ancient Thebes, on the World Heritage list", d: "Karnak, Luxor Temple, the Valley of the Kings and the Valley of the Queens were inscribed together as “Ancient Thebes with its Necropolis” in 1979.", src: UNESCO },
          { t: "Visitors all year round", d: "About 5.9 million visits to its ancient sites in 2024.", src: VISITS },
          { t: "A reopened processional road", d: "The Avenue of Sphinxes between Karnak and Luxor Temple reopened in November 2021.", src: SPHINX },
          { t: "More ships on the Nile", d: "Six luxury cruise ships have launched or been announced since 2025 on the Luxor–Aswan run.", src: NILE_CRUISE },
          { t: "A living town", d: "About 285,000 people live in Luxor (2023): temples, churches and mosques side by side, a working souq and fields to the river's edge.", src: WIKI_LXR },
        ],
      },
      {
        id: "life",
        label: "Everyday life",
        title: "Everyday life in Luxor",
        points: [
          { t: "Two seasons", d: "Winter days of about 23 °C and nights of about 7 °C; July highs of about 42 °C, so summer life moves to early mornings and late evenings.", src: CLIMATE_LXR },
          { t: "The pace", d: "A small town of two riverbanks: the Corniche, the souq and the temples on one side, villages and fields under the hills on the other." },
          { t: "Everyday costs", d: "Daily life costs little in pounds: a cappuccino is about €1.20. Imported goods do not.", src: NUMBEO_LXR },
          { t: "Health", d: "Fine for everyday needs; serious cases often go to larger hospitals, so travel with insurance that covers evacuation.", src: GOVUK_HEALTH },
        ],
      },
      {
        id: "getting",
        label: "Getting there & around",
        title: "Getting to Luxor and around it",
        points: [
          { t: "By air", d: "Luxor International Airport (LXR) is 6 km east of the town.", src: WIKI_LXR_AIR },
          { t: "An airport with room to grow", d: "About 1.3 million passengers in 2024, with planned capacity of 6 million.", src: AIRPORTS },
          { t: "By train", d: "Day and sleeper trains on the Cairo–Aswan line stop at a station about 400 m from Luxor Temple.", src: WIKI_LXR },
          { t: "By road from the Red Sea", d: "About 3.5–4 hours from Hurghada across the Eastern Desert, door to door by private car.", src: CROSSING },
          { t: "By river", d: "Aswan is about 220 km upriver, and cruise ships sail between the two, with temples on the way.", src: WIKI_LXR },
          { t: "Across the Nile", d: "The local ferry leaves from a landing opposite Luxor Temple; a road bridge opened in 1998 a few kilometres upstream.", src: WIKI_LXR },
        ],
      },
      {
        id: "stay",
        label: "Where to stay",
        title: "Where to stay in Luxor",
        points: [
          { t: "By the temples", d: "Hotels along the Corniche put Luxor Temple, the souq, the station and the ferry within walking distance, and Karnak a short drive away." },
          { t: "Across the river, by the tombs", d: "Guesthouses and small hotels among the fields and villages: quieter evenings, and the closest start for the Valley of the Kings and Medinet Habu at dawn." },
          { t: "On the river", d: "A Nile ship as a moving base between Luxor and Aswan, with the temples on the way.", src: NILE_CRUISE },
        ],
      },
    ],
    day: {
      eyebrow: "A day in Luxor",
      title: "Dawn, the slow middle hours, and the river at sunset",
      lede: "The day here is shaped by the light. This is how we spend it with our guests.",
      scenes: [
        {
          time: "05:45",
          label: "Morning",
          title: "Balloons, then a temple before the crowds",
          text: "Balloons rise over the hills at sunrise; by opening time we are at the gate, while the stone is still cool.",
          img: "/videos/real/g/dawn-poster.jpg",
          video: "/videos/real/g/dawn.mp4",
          alt: "Sunrise over the rooftops of Luxor",
          picks: [
            { href: "/experiences/hot-air-balloon-luxor", t: "Balloon at dawn" },
            { href: "/experiences/karnak-at-dawn", t: "Karnak at first light" },
          ],
        },
        {
          time: "12:00",
          label: "Day",
          title: "Slow hours by the river",
          text: "Shade, lunch and the market for bread, fruit and spices, while the heat passes over the fields.",
          img: "/videos/real/g/fields-poster.jpg",
          video: "/videos/real/g/fields.mp4",
          alt: "Green fields and a palm at first light, the hills behind",
          picks: [
            { href: "/experiences/valley-of-the-kings-and-rest-there", t: "The Valley of the Kings, and rest there" },
            { href: "/medinet-habu", t: "Medinet Habu" },
          ],
        },
        {
          time: "18:00",
          label: "Evening",
          title: "A felucca at sunset, the temples lit",
          text: "Sail as the light goes gold, then walk Luxor Temple lit against the dark.",
          img: "/videos/real/g/felucca-poster.jpg",
          video: "/videos/real/g/felucca.mp4",
          alt: "A boat on the Nile against the setting sun",
          picks: [
            { href: "/experiences/felucca-sunset-sail", t: "Felucca at sunset" },
            { href: "/experiences/luxor-by-night", t: "Luxor by night" },
          ],
        },
      ],
    },
    climate: {
      rows: [
        { m: "Jan", hi: 23, lo: 7 }, { m: "Feb", hi: 25, lo: 9 }, { m: "Mar", hi: 30, lo: 13 }, { m: "Apr", hi: 35, lo: 17 },
        { m: "May", hi: 39, lo: 22 }, { m: "Jun", hi: 41, lo: 25 }, { m: "Jul", hi: 42, lo: 26 }, { m: "Aug", hi: 41, lo: 26 },
        { m: "Sep", hi: 39, lo: 23 }, { m: "Oct", hi: 36, lo: 20 }, { m: "Nov", hi: 29, lo: 13 }, { m: "Dec", hi: 24, lo: 9 },
      ],
      note: "Average daily highs and lows in °C. Rain falls on about two days a year, and the sun shines about 3,450 hours. October to April is comfortable; November, February and March are quieter than December and January.",
      src: CLIMATE_LXR,
    },
    attractions: ["Karnak", "Luxor Temple", "Valley of the Kings", "Valley of the Queens", "Medinet Habu", "Temple of Hatshepsut"],
    faq: [
      { question: "What is the weather like in Luxor?", answer: "Dry and sunny almost every day. In January days reach about 23 °C and nights fall to about 7 °C; in July highs average about 42 °C. October to April is the comfortable season." },
      { question: "How far is Luxor from Hurghada, Aswan and Cairo?", answer: "About 3.5–4 hours by road from Hurghada, about 220 km from Aswan (by road, train or a Nile cruise) and about 670 km from Cairo, by air or by day and sleeper trains." },
      { question: "Where should I stay in Luxor?", answer: "By the temples on the Corniche if you want Luxor Temple, the souq and the ferry on foot; across the river among the villages if you want quiet evenings and an early start at the tombs." },
      { question: "How far is Luxor airport from the town?", answer: "Luxor International Airport (LXR) is about 6 km east of the town, a short drive by car." },
    ],
    propertyHref: "/property/area/luxor",
  },
  hurghada: {
    name: "Hurghada",
    region: "Red Sea Governorate",
    geo: { lat: 27.2579, lng: 33.8116 },
    facts: [
      { dt: "Coast", dd: "about 40 km" },
      { dt: "Sea in January", dd: "about 22 °C" },
      { dt: "Sunshine", dd: "about 3,530 h a year" },
      { dt: "Airport", dd: "HRG · 5 km" },
      { dt: "To Luxor", dd: "3.5–4 h by road" },
    ],
    summary:
      "Hurghada is the capital of Egypt's Red Sea Governorate: a fishing village founded in the early 20th century that now stretches about 40 km along the coast, with islands and reefs offshore and resort bays to the north and south. It is a good base for sea days and for a private day inland to Luxor.",
    tabs: [
      {
        id: "why",
        label: "Why people come",
        title: "Why people come to Hurghada",
        lead: "Sun in winter, a warm sea with reefs a short boat ride away, and flights of about four hours from Central Europe.",
        points: [
          { t: "Winter sun and a warm sea", d: "Days of about 22 °C and a sea of about 22 °C in January; about 3,530 hours of sun a year.", src: CLIMATE_HRG },
          { t: "About four hours from Vienna", d: "Direct flights take about 3 h 50 min.", src: VIE_HRG },
          { t: "Islands and reefs offshore", d: "Giftun, Magawish, Abu Ramada and other islands lie within the city's waters; snorkelling and diving are part of daily life here.", src: WIKI_HRG },
          { t: "A busy airport, getting bigger", d: "11.4 million passengers in 2025; a third terminal is planned to lift capacity to 20 million.", src: HRG_AIR },
          { t: "The story", d: "Ababda fishermen settled the natural harbour in the late 19th century; the town was established in 1905 and grew into a resort from the 1980s. A Roman fort at Abu Sha'ar, 20 km north, dates from 309–311.", src: WIKI_HRG },
        ],
      },
      {
        id: "life",
        label: "Everyday life",
        title: "Everyday life in Hurghada",
        points: [
          { t: "Two seasons", d: "Winter days of about 22–24 °C; summer highs of about 37–38 °C, softened by the sea at 27–28 °C.", src: CLIMATE_HRG },
          { t: "Everyday costs", d: "A simple meal costs about €3.60; imported goods and resort prices are higher.", src: NUMBEO_HRG },
          { t: "Schools", d: "British, American, German and international curricula in Hurghada and El Gouna.", src: GOUNA_SCHOOLS },
          { t: "Health", d: "Fine for everyday needs; serious cases often go to larger hospitals, so travel with insurance that covers evacuation.", src: GOVUK_HEALTH },
          { t: "Power and internet", d: "Internet is usually good; in 2026 the government cut shop hours rather than homes when gas ran short.", src: POWER },
        ],
      },
      {
        id: "getting",
        label: "Getting there & around",
        title: "Getting to Hurghada and around it",
        points: [
          { t: "By air", d: "Hurghada International Airport (HRG) is 5 km south-west of El Dahar, the old centre.", src: WIKI_HRG_AIR },
          { t: "By road", d: "About 455 km from Cairo on the Hurghada–Sokhna road; Luxor is about 3.5–4 hours inland through Safaga and Qena, a road we drive with experienced drivers.", src: WIKI_HRG },
          { t: "By bus", d: "Long-distance buses to Cairo and Upper Egypt leave from El Dahar.", src: WIKI_HRG },
          { t: "By boat", d: "Giftun and the reefs are a short boat ride from the marinas; a private boat sets its own pace." },
        ],
      },
      {
        id: "stay",
        label: "Where to stay",
        title: "Where to stay: the town and the bays",
        lead: "Hurghada is a working town with resort bays strung along it. Each part has a different feel.",
        points: [
          { t: "El Dahar", d: "The old centre, with the traditional bazaar, the post office and the long-distance bus stations.", src: WIKI_HRG },
          { t: "Sakkala", d: "The oldest part of town, settled by fishermen around its natural harbour, and today the busy centre around Sheraton Road: hotels, shops and restaurants.", src: WIKI_HRG },
          { t: "El Mamsha", d: "The seafront promenade with many of the newer hotels, restaurants and shops.", src: WIKI_HRG },
          { t: "El Gouna", d: "A lagoon town 22 km north, with its own schools and marina.", src: GOUNA_SCHOOLS },
          { t: "Sahl Hasheesh and Makadi Bay", d: "Resort bays south of the town, with large hotels on their own beaches.", src: WIKI_HRG },
          { t: "Soma Bay", d: "A golf and kitesurf peninsula further south; its hotel rooms are set to grow from about 1,600 to about 3,000.", src: SOMA },
        ],
      },
    ],
    day: {
      eyebrow: "A day on the Red Sea",
      title: "The sea in the morning, the desert at night",
      lede: "Between sea days, the desert and the temples are close. This is how a good day here can run.",
      scenes: [
        {
          time: "07:00",
          label: "Morning",
          title: "Breakfast in the desert dawn",
          text: "Ride out as the light comes up over the mountains, and eat where the sand turns gold.",
          img: "/images/destinations/desert-road.jpg",
          alt: "A desert road through the mountains behind the Red Sea coast",
          picks: [{ href: "/experiences/camel-bedouin-breakfast", t: "Bedouin breakfast" }],
        },
        {
          time: "13:00",
          label: "Day",
          title: "Out on the water, or inland to Luxor",
          text: "A private boat to the reefs, or the day that turns a beach holiday into a journey: the temples of Luxor, door to door.",
          img: "/images/destinations/red-sea-boat.jpg",
          alt: "A boat on clear Red Sea water",
          picks: [
            { href: "/experiences/hurghada-to-luxor-crossing", t: "Hurghada → Luxor" },
            { href: "/experiences/el-quseir-wadi-el-gemal", t: "El Quseir & Wadi el-Gemal" },
          ],
        },
        {
          time: "19:30",
          label: "Evening",
          title: "A fire and the stars",
          text: "Twenty minutes past the last lights, dinner by a fire and more stars than you have seen in years.",
          img: "/images/destinations/desert-night.jpg",
          alt: "A night sky full of stars over the desert",
          picks: [{ href: "/experiences/private-desert-safari", t: "A night in the desert" }],
        },
      ],
    },
    climate: {
      rows: [
        { m: "Jan", hi: 22, lo: 11, sea: 22 }, { m: "Feb", hi: 24, lo: 12, sea: 21 }, { m: "Mar", hi: 26, lo: 15, sea: 21 }, { m: "Apr", hi: 30, lo: 19, sea: 22 },
        { m: "May", hi: 34, lo: 23, sea: 24 }, { m: "Jun", hi: 36, lo: 26, sea: 26 }, { m: "Jul", hi: 37, lo: 28, sea: 27 }, { m: "Aug", hi: 38, lo: 28, sea: 28 },
        { m: "Sep", hi: 35, lo: 26, sea: 27 }, { m: "Oct", hi: 32, lo: 22, sea: 26 }, { m: "Nov", hi: 28, lo: 18, sea: 25 }, { m: "Dec", hi: 24, lo: 13, sea: 23 },
      ],
      note: "Average daily highs and lows and the sea temperature, in °C. About 25 mm of rain a year. The sea is good all year; spring and autumn suit both the sea and a day inland to Luxor.",
      src: CLIMATE_HRG,
    },
    attractions: ["Giftun Island", "El Gouna", "Sahl Hasheesh", "Makadi Bay", "Soma Bay"],
    faq: [
      { question: "What is the weather like in Hurghada in winter?", answer: "Mild and sunny: January days reach about 22 °C, nights about 11 °C, and the sea stays about 22 °C. Summer highs average 37–38 °C." },
      { question: "How far is Hurghada airport from the town?", answer: "Hurghada International Airport (HRG) is about 5 km south-west of El Dahar, the old centre, a short drive to most hotels." },
      { question: "Which part of Hurghada should I stay in?", answer: "Sakkala and El Mamsha for restaurants and the town on foot; El Gouna for a lagoon town with its own marina; Sahl Hasheesh, Makadi Bay or Soma Bay for a quieter resort beach." },
    ],
    propertyHref: "/property/area/hurghada",
  },
};

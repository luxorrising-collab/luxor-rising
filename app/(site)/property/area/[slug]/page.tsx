import type { Metadata } from "next";
import Link from "next/link";
import { experienceHref } from "@/lib/public-slug";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import ExperienceCard from "@/components/ExperienceCard";
import KnowPlace, { SrcLink } from "@/components/destination/KnowPlace";
import DayReel from "@/components/destination/DayReel";
import dg from "@/components/destination/destination.module.css";
import dt from "@/components/DestinationTemplate.module.css";
import { DESTINATION_GUIDE, type Scene, type Src } from "@/lib/destination-guide";
import { reader } from "@/lib/keystatic-reader";
import { COAST, gradeOf, investOf, listingHref, listingTitle, PROPERTY_BASE, rankAll, regionOf, statsOf, yieldSpread, type AreaPack, type Listing } from "@/lib/dev-property";
import { BUYER_FAQ, FAQ_CHECKED } from "@/lib/dev-property-faq";
import { areaNumbers, COAST_HISTORY, COAST_NOW, COAST_PIPELINE, INSIGHTS, seriesForArea, TOWN_WATCH, trendOf } from "@/lib/dev-property-area-insight";
import Disclaimer from "../../Disclaimer";
import { LIFE, SHORTLIST_NOTE, VIEWING_PITCH } from "@/lib/dev-property-content";
import { PLACE_GUIDE } from "@/lib/dev-property-place-guide";
import { loadAll } from "@/lib/dev-property-load";
import { Freshness } from "../../Freshness";
import TopMore from "./TopMore";
import MiniMap from "../../MiniMap";
import PlaceGuidePanel from "../../PlaceGuide";
import PriceHistory from "../../PriceHistory";
import { Grade } from "../../StatSheet";
import ValueSlider from "../../ValueSlider";
import { AddToViewing, CompareHeart, ReserveViewingCard, ViewingBar } from "../../ViewingUI";
import s from "../../property.module.css";
import a from "./area.module.css";

// One place, one page, all in one: the destination (what it is like, the
// seasons, a day there), the experiences we arrange there, and the property
// analysis (prices, rent, outlook, the best-scoring homes, the viewing trip).
// Hurghada's districts, the resort bays, Marsa Alam, Luxor and Aswan.
// The destination parts are the /luxor and /hurghada guides, reused here,
// never the reverse.
const SITE = "https://www.luxorrising.com";
const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const pct = (v: number) => `${(v * 100).toFixed(1).replace(/\.0$/, "")} %`;

// The experiences we arrange around each region (live product pages).
const EXPERIENCES: Record<string, string[]> = {
  luxor: ["karnak-at-dawn", "valley-of-the-kings", "hot-air-balloon-luxor", "medinet-habu", "felucca-sunset-sail", "hatshepsut-temple", "luxor-temple", "luxor-by-night"],
  hurghada: ["giftun-island-private-boat", "red-sea-boat-snorkelling", "horse-ride-beach-hurghada", "hurghada-museum-souq-evening", "private-desert-safari", "hurghada-to-luxor-crossing"],
  "marsa-alam": ["abu-dabbab-turtles-marsa-alam", "el-quseir-wadi-el-gemal", "coast-road-trip-egypt", "red-sea-boat-snorkelling"],
  aswan: ["philae-temple-aswan", "nubian-village-aswan-boat", "elephantine-island-satet-aswan", "unfinished-obelisk-nubian-museum", "tombs-of-the-nobles-aswan-st-simeon", "abu-simbel-private-road-trip", "kom-ombo-temple", "luxor-to-aswan-temples-private"],
};

// A day there, for the places without a destination guide of their own:
// the "Life there" rhythm, one card photo per hour.
const LIFE_DAY: Record<string, { id: string; imgs: [string, string, string]; times: [string, string, string] }> = {
  aswan: { id: "aswan", imgs: ["/images/cards/philae-temple-aswan.jpg", "/images/cards/elephantine-island-satet-aswan.jpg", "/images/cards/nubian-village-aswan-boat.jpg"], times: ["07:00", "13:30", "17:30"] },
  "marsa-alam": { id: "sea", imgs: ["/images/experiences/red-sea-boat-snorkelling/gallery/0/image.jpg", "/images/cards/el-quseir-wadi-el-gemal.jpg", "/dev-property/areas/marsa-alam/3.jpg"], times: ["06:30", "13:00", "19:30"] },
};

async function experiencesFor(key: string) {
  const out = await Promise.all(
    (EXPERIENCES[key] ?? []).map(async (slug) => {
      const e = await reader.collections.experiences.read(slug).catch(() => null);
      if (!e || !e.isActive) return null;
      return { slug, name: e.name || e.title, hook: e.hook, price: e.basePrice };
    }),
  );
  return out.filter((x): x is NonNullable<typeof x> => !!x);
}

async function get(slug: string) {
  const all = await loadAll();
  const entry = Object.entries(all.areas).find(([, a]) => a.slug === slug);
  if (!entry) return null;
  const [name, area] = entry as [string, AreaPack];
  const coast = COAST.find((c) => c.name === name);
  const ranked = rankAll(all.listings, all.media, all.nearby);
  const ranks = Object.fromEntries(ranked.map((r) => [r.l.id, r.rank]));
  // Hurghada's own page counts the whole coast: every district and resort bay.
  const whole = name === "Hurghada";
  const inPlace = (l: Listing) => (whole ? regionOf(l.area).key === "hurghada" : l.area === name);
  const mine = all.listings.filter(inPlace);
  const nums = areaNumbers(whole ? mine.map((l) => ({ ...l, area: name })) : all.listings, name, ranks);
  const top = ranked.filter((r) => inPlace(r.l)).slice(0, 10);
  const placeAreas = [...new Set(mine.map((l) => l.area))];
  const asOf = mine.reduce((m, l) => (l.collectedAt && l.collectedAt > m ? l.collectedAt : m), "");
  // Other area pages, for internal links: the region's own areas first, then the other regions.
  const reg = regionOf(name);
  const others = Object.entries(all.areas as Record<string, AreaPack>).filter(([n]) => n !== name).map(([n, a]) => ({ name: n, slug: a.slug, region: regionOf(n) }));
  const exps = await experiencesFor(reg.key);
  return { name, area, coast, nums, top, mine, placeAreas, asOf, total: ranked.length, ins: INSIGHTS[name], reg, others, exps, ...all };
}

// Every place page is built ahead and refreshed daily.
export const revalidate = 86400;
export async function generateStaticParams() {
  const { areas } = await loadAll();
  return Object.values(areas).map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await get((await params).slug);
  if (!d) return { title: "Area not found" };
  // Hurghada's districts carry "Hurghada"; the other regions stand alone with "Egypt".
  const where = d.reg.key !== "hurghada" ? `${d.name}, Egypt` : d.name === "Hurghada" ? "Hurghada" : `${d.name}, Hurghada`;
  const title = `${where}: Things to Do, Life There & Property for Sale`;
  const description = `${d.name}${d.reg.water === "nile" ? " on the Nile" : " on the Red Sea"}: the private experiences we arrange, what everyday life is like, and ${d.nums.n} homes for sale${d.nums.medM2 ? ` (flats around ${eur(d.nums.medM2)}/m²)` : ""} with prices, rent estimates and the outlook, in euros.`;
  return {
    title,
    openGraph: { title, description, url: `${SITE}${PROPERTY_BASE}/area/${d.area.slug}`, type: "website", images: [{ url: `/api/og/property?kind=area&slug=${d.area.slug}`, width: 1200, height: 630, alt: `${d.name}, Egypt: things to do and homes for sale` }] },
    twitter: { card: "summary_large_image", title, description, images: [`/api/og/property?kind=area&slug=${d.area.slug}`] },
    icons: { icon: [{ url: "/icon.png", sizes: "64x64", type: "image/png" }], apple: [{ url: "/dev-property/share/apple-icon-180.png", sizes: "180x180" }, { url: "/dev-property/share/apple-icon-512.png", sizes: "512x512" }] },
    description,
    alternates: { canonical: `${PROPERTY_BASE}/area/${d.area.slug}` },
  };
}

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = await get((await params).slug);
  if (!d) notFound();
  const { name, area, coast, nums, top, mine, ins, media, reg, others, exps, placeAreas, asOf, total } = d;
  const asOfDate = asOf ? new Date(asOf) : null;
  const asOfLabel = asOfDate && !isNaN(+asOfDate) ? asOfDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const whole = name === "Hurghada";
  const allHref = `${PROPERTY_BASE}?area=${placeAreas.map(encodeURIComponent).join("|")}#results`;
  const hrg = reg.key === "hurghada";
  const guide = DESTINATION_GUIDE[reg.key];
  const place = PLACE_GUIDE[reg.key];
  const ser = seriesForArea(name);
  // Outside Hurghada there is no coast history to fall back on: one dated point, today.
  const history = ins?.history?.length ? ins.history : hrg ? COAST_HISTORY : ser.area === name ? ser.points : [];
  const own = !!ins?.history?.length;
  const single = !hrg && !own;
  const tr = trendOf(history);
  const oc = ins?.outlook ?? ser.outlook;
  const lic = "Holiday lets need a Touristic Eligibility Certificate (Decree 209/2025), applied for online; rent is taxed in Egypt even if you live abroad.";
  const resort = ["El Gouna", "Sahl Hasheesh", "Makadi Bay", "Soma Bay"].includes(name);
  const size = 70;
  const strengths = [...new Set([...(ins?.strengths ?? []), ...area.highlights])].slice(0, 6);
  const weaknesses = [...new Set([...(ins?.weaknesses ?? []), ...area.downsides, ...(resort || !hrg ? [] : [TOWN_WATCH.text])])].slice(0, 5);
  const pipeline = [...(ins?.pipeline ?? []), ...(hrg ? COAST_PIPELINE : [])];

  // Market numbers for the place: average (trimmed) and middle €/m², rent
  // estimates incl. the best tenth, and the middle investment potential.
  const m2s = mine.map((l) => l.eurM2).filter((v): v is number => !!v).sort((x, y) => x - y);
  const cut = Math.floor(m2s.length * 0.05);
  const trimmed = m2s.slice(cut, m2s.length - cut || undefined);
  const avgM2 = trimmed.length ? trimmed.reduce((t, v) => t + v, 0) / trimmed.length : null;
  const ys = yieldSpread(mine);
  const inv = mine.map((l) => investOf(l).value).sort((x, y) => x - y);
  const invMid = inv.length ? inv[Math.floor(inv.length / 2)] : null;

  // The destination part: the committed guide where there is one (Luxor, the
  // Hurghada coast), else the "Life there" rhythm and the place guide.
  const life = LIFE_DAY[reg.key];
  const lp = life ? LIFE.places.find((p) => p.id === life.id) : undefined;
  const scenes: Scene[] = guide
    ? guide.day.scenes
    : lp && life
      ? lp.rhythm.map(([label, text], i) => ({
          time: life.times[i],
          label,
          title: label === "Morning" ? `Morning in ${reg.name}` : label === "Day" ? `The middle of the day` : `Evening`,
          text,
          img: life.imgs[i],
          alt: `${reg.name}, ${label.toLowerCase()}`,
          picks: lp.picks.slice(i, i + 2).map((p) => ({ href: experienceHref(p.slug), t: p.t })),
        }))
      : [];

  const regionPlace = { "@type": "City", name: reg.name, address: { "@type": "PostalAddress", addressLocality: reg.name, addressRegion: reg.key === "luxor" ? "Luxor Governorate" : reg.key === "aswan" ? "Aswan Governorate" : "Red Sea Governorate", addressCountry: "EG" } };
  const url = `${PROPERTY_BASE}/area/${area.slug}`;
  // FAQ, answer first, each answer standing on its own (it is quoted as is by
  // search and AI answers). Visitor questions first, then the buyer's; the
  // visible text and the FAQPage JSON-LD are the same strings.
  type Faq = { q: string; a: string; src?: Src[] };
  const buyerSrc = (start: string) => BUYER_FAQ.flatMap((g) => g.items).find((i) => i.q.startsWith(start))?.src ?? [];
  const climateSrc = guide?.climate.src ?? place?.draws[0]?.src;
  const fromHere = name !== reg.name ? ` From ${name} it is about ${area.airportKm} km, roughly ${area.airportMin} minutes by car.` : "";
  const expNames = exps.slice(0, 5).map((e) => e.name);
  const expList = expNames.length > 1 ? `${expNames.slice(0, -1).join(", ")} and ${expNames[expNames.length - 1]}` : expNames[0];
  const thingsToDo: Faq | null = exps.length
    ? {
        q: `What is there to do in ${name}?`,
        a: `${reg.key === "luxor" && guide ? `The temples and tombs of ancient Thebes, a UNESCO World Heritage site since 1979: ${guide.attractions.join(", ")}. ` : ""}We arrange ${exps.length} private experiences around ${reg.name}, among them ${expList}. Each is door to door with your own concierge and a guide, and several can be woven into one day of your own, planned around your pace and the light.`,
        src: [{ name: "Our experiences", url: "/experiences" }],
      }
    : null;
  const VISIT: Record<string, Faq[]> = {
    luxor: [
      { q: "What is the weather like in Luxor?", a: "Dry and sunny almost every day, with almost no rain. In January days reach about 23 °C and nights fall to about 7 °C; in July highs average about 42 °C. October to April is the comfortable season to visit or to live here, and all year the temples are best at opening time, before the heat of the late morning.", src: climateSrc ? [climateSrc] : [] },
      { q: "How far is Luxor from Hurghada, Aswan and Cairo?", a: `About 3.5–4 hours by road from Hurghada, about 220 km from Aswan (by road, train or a Nile cruise) and about 670 km from Cairo, by air or by day and sleeper trains. Luxor Airport (LXR) is about 6 km east of the town, a short drive by car.${fromHere}` },
      { q: "Where should I stay in Luxor?", a: "By the temples on the Corniche if you want Luxor Temple, the souq and the ferry on foot; across the river among the villages if you want quiet evenings and an early start at the tombs. Buying is the same choice: flats in town, or houses in the villages, where a lawyer must first confirm the land is not farmland.", src: buyerSrc("Can I buy a house with land near the Nile") },
    ],
    hurghada: [
      { q: "What is the weather like in Hurghada?", a: "Mild and sunny in winter: January days reach about 22 °C, nights about 11 °C, and the sea stays about 22 °C. Summer highs average 37–38 °C. With about 3,530 hours of sunshine a year, winter suits boat days, the desert and a day inland to Luxor; in summer, go to sea early and rest at midday.", src: climateSrc ? [climateSrc] : [] },
      { q: `How far is ${name} from the airport and from Luxor?`, a: `Hurghada International Airport (HRG) is about 5 km south-west of El Dahar, the old centre, a short drive to most hotels.${fromHere} Luxor is about 3.5–4 hours across the desert by road, close enough for a private day among the temples and back to the sea the same night.` },
      { q: "Which part of Hurghada should I stay in?", a: "Sakkala and El Mamsha for restaurants and the town on foot; El Gouna for a lagoon town with its own marina; Sahl Hasheesh, Makadi Bay or Soma Bay for a quieter resort beach. Buyers face the same choice: town districts have shops, schools and hospitals at lower prices per m², the gated resort bays more calm at higher ones." },
    ],
    "marsa-alam": [
      { q: "What is the weather like in Marsa Alam?", a: "Sunny and almost dry: about 3,960 hours of sun a year, almost no rain, and a sea of about 23 °C in January. That makes winter the easy season for days on the reefs while Europe is cold. Summer is hotter, so plan the sea for the morning and keep the middle of the day in the shade.", src: climateSrc ? [climateSrc] : [] },
      { q: "Can you see turtles in Marsa Alam?", a: "Often, but never on demand. Green turtles are regularly seen grazing the sea grass at Abu Dabbab bay, north of Marsa Alam; dugongs feed there too, but sightings come and go, so no one can promise one. Go early, with a guide who keeps you at a respectful distance, and leave the sea grass untouched.", src: place?.draws[1]?.src ? [place.draws[1].src] : [] },
      { q: "How do I get to Marsa Alam?", a: `Marsa Alam Airport (RMF), which began flights in 2001, is close to Port Ghalib and the southern bays.${fromHere} Hurghada is about 3½ hours north by the coast road, a road trip in its own right, with El Quseir's old harbour on the way.` },
    ],
    aswan: [
      { q: "What is the weather like in Aswan?", a: "Dry and sunny in winter: about 3,865 hours of sun and 10 mm of rain a year, with January days of about 23 °C. July and August average about 42 °C, so October to April is the season to visit, and the season most foreigners choose to live here. Plan temples and boat trips for the morning or late afternoon.", src: climateSrc ? [climateSrc] : [] },
      { q: "How do I get to Aswan?", a: `Aswan Airport (ASW) is about ${area.airportKm} km from the town, roughly ${area.airportMin} minutes by car. Luxor lies about 220 km north, by road, train or a Nile cruise between the two towns, and Abu Simbel is a long day by road to the south, which we arrange privately with an early start.` },
      { q: "Why do people winter in Aswan?", a: "For dry warmth and a slow Nile pace. Europeans have wintered here since the railway arrived in 1898, and Thomas Cook built the Old Cataract Hotel in 1899. Life moves with the feluccas, the corniche and the souq, and Philae, the granite islands and the Nubian villages are a short boat ride away." },
    ],
  };
  const districtQ: Faq | null =
    name !== reg.name
      ? { q: `What is ${name} like?`, a: `${area.character}${coast?.note ? ` In short: ${coast.note.charAt(0).toLowerCase() + coast.note.slice(1)}.` : ""} It suits ${(ins?.suits ?? area.buyers).replace(/^\w/, (c) => c.toLowerCase()).replace(/\.?$/, ".")} It is part of Hurghada, about ${area.airportKm} km from the airport, with ${nums.n} homes for sale in our listings${nums.medM2 ? ` and flats asking about ${eur(nums.medM2)}/m² in the middle` : ""}.` }
      : null;
  const visitAll = VISIT[reg.key] ?? [];
  // Districts: what the district is like, the weather, things to do, getting there (4).
  const visitor: Faq[] = (districtQ ? [districtQ, visitAll[0], thingsToDo, visitAll[1]] : [visitAll[0], thingsToDo, ...visitAll.slice(1)]).filter((x): x is Faq => !!x).slice(0, 4);
  const rentSrc: Src[] = reg.key === "hurghada" ? [{ name: "AirROI, Hurghada", url: "https://www.airroi.com/airbnb-data/egypt/red-sea-governorate/hurghada" }] : reg.key === "luxor" ? [{ name: "AirROI, Luxor", url: "https://airroi.com/airbnb-data/egypt/luxor" }] : reg.key === "aswan" ? [{ name: "AirROI, Aswan", url: "https://airroi.com/airbnb-data/egypt/aswan-governorate/aswan" }] : [];
  const ours: Src = { name: `Our listings${asOfLabel ? `, ${asOfLabel}` : ""}`, url: `${PROPERTY_BASE}#results` };
  const buyer: Faq[] = [
    { q: `How much does a flat cost in ${name}?`, a: nums.medM2 ? `Apartments in ${name} ask about ${eur(nums.medM2)} per m² in the middle of the ${nums.flats} we read (half between ${eur(nums.p25!)} and ${eur(nums.p75!)}), so a ${size} m² flat is about ${eur(nums.medM2 * size)}. These are asking prices from public listings; sold prices are usually lower, and there is no public register of what homes actually sell for.` : `Too few apartment listings in ${name} to give a fair middle price: we read ${nums.n} home${nums.n === 1 ? "" : "s"} for sale online. Most homes here are sold locally and never listed; on a viewing trip we ask around for you, and a local lawyer can tell you what similar homes have sold for.`, src: [ours] },
    { q: `Is ${name} a good place to buy?`, a: `${ins ? `${ins.verdict} It suits ${ins.suits.charAt(0).toLowerCase() + ins.suits.slice(1)}` : `${area.character} It suits: ${area.buyers}`}`.replace(/\.?$/, ".") + ` In our listings: ${nums.n} home${nums.n === 1 ? "" : "s"} for sale${nums.readyShare != null ? `, ${Math.round(nums.readyShare * 100)} % built and ready` : ""}${nums.top100 ? `, ${nums.top100} in our Top 100` : ""}. See them in person before you decide.`, src: ins?.popUrl ? [{ name: "Demand data", url: ins.popUrl }] : [] },
    ...(nums.medYield != null ? [{ q: `What rent can a holiday flat earn in ${name}?`, a: `About ${pct(Math.max(0, nums.medYield))} a year after costs in the middle of our listings${nums.medGross ? ` (about ${eur(nums.medGross)} a year before costs, ${eur(Math.max(0, nums.medNet ?? 0))} after)` : ""}, on AirROI's measured ${hrg ? "Hurghada" : reg.name} data${hrg ? "" : " (a thin sample, partly our estimate)"}, scaled by size and view. These are estimates. ${lic}`, src: rentSrc }] : []),
    single
      ? { q: `How have prices in ${name} moved over the years?`, a: `${ins?.now.text ?? `No reliable price series exists for ${name}.`} We show only today's middle asking price and our scenarios. Without public sold prices, the best check is a local lawyer or agent who knows what similar homes sold for recently.`, src: place?.prices.src }
      : { q: `How have prices in ${name} moved over the years?`, a: tr ? `${own ? name : "Hurghada town (we have no series for " + name + " alone)"}: from about ${eur(history[0].eurM2)}/m² in ${tr.from} to ${eur(history[history.length - 1].eurM2)} in ${tr.to}, ${tr.rate >= 0 ? "+" : "−"}${Math.abs(tr.rate * 100).toFixed(1)} % a year in euros. ${ins?.now.text ?? COAST_NOW} Old points are partly agency quotes: read them as a direction, not an index.` : "We found no price history.", src: place?.prices.src },
    { q: `Where could prices in ${name} go?`, a: `Our euro scenarios are ${Math.round(oc.low * 100)} %, ${Math.round(oc.base * 100)} % and ${Math.round(oc.high * 100)} % a year${nums.medM2 ? `: on the middle one a flat at today's ${eur(nums.medM2)}/m² would be about ${eur(nums.medM2 * (1 + oc.base) ** 5)}/m² in five years` : `. Too few homes are listed here to anchor a price, so read them only as a range`}. This is arithmetic, not a forecast; we are not analysts, and the pound, new supply and tourism can all move prices either way.` },
    { q: `What are the risks of buying in ${name}?`, a: `${weaknesses.slice(0, 3).join(". ").replace(/\.\./g, ".")}. Across Egypt: the pound can fall again, off-plan projects can run years late, and there are no public sold prices. Use your own lawyer, ask for registered title, and pay off-plan homes in stages against what is built.`, src: buyerSrc("New from a developer") },
    { q: `Can a foreigner buy in ${name}?`, a: reg.water === "sea" ? "Yes. In Hurghada and the Red Sea tourist areas a 2005 decree treats foreigners like Egyptians after a security approval, and you may resell straight away. Pay in foreign currency from abroad through a licensed bank and register the title." : `Yes, under the general rules (Law 230/1996): up to two homes for living in, no resale for five years, no farmland, and nothing in areas classed as historical, which matters around ${name}'s monuments. Pay in foreign currency from abroad through a licensed bank, register the title and have your own lawyer check the plot.`, src: buyerSrc(reg.water === "sea" ? "Are the rules different in Hurghada" : "Can foreigners buy property in Luxor") },
    { q: `How can I see homes in ${name} before I buy?`, a: `In person, on a viewing trip. Photos and listings only tell part of it: we drive you between the homes you shortlist, meet the seller or agent with you, and check what the listing leaves out. ${VIEWING_PITCH.price}`, src: [{ name: "Reserve a viewing trip", url: "/concierge-day/reserve" }] },
  ];
  const faqs: Faq[] = [...visitor, ...buyer].slice(0, 12);
  const faq: [string, string][] = faqs.map((x) => [x.q, x.a]);

  const sources: Src[] = [];
  const addSrc = (x?: Src) => x && x.url.startsWith("http") && !sources.some((y) => y.url === x.url) && sources.push(x);
  guide?.tabs.forEach((t) => t.points.forEach((p) => addSrc(p.src)));
  addSrc(guide?.climate.src);
  if (place) [...place.draws, ...place.life, ...place.watch, ...(place.bays ?? [])].forEach((p) => addSrc(p.src));
  place?.prices.src.forEach(addSrc);
  faqs.forEach((x) => x.src?.forEach(addSrc));

  // "<Place> in short": the one paragraph a reader, or an AI answer, can lift whole.
  const firstSentence = (x: string) => x.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? x;
  const intro = firstSentence(name === reg.name ? (guide?.summary ?? place?.unique ?? area.character) : area.character);
  const inShort = [
    intro,
    `${nums.n.toLocaleString("en-GB")} home${nums.n === 1 ? " is" : "s are"} for sale in the listings we read${asOfLabel ? ` (as of ${asOfLabel})` : ""}${nums.medM2 ? `, with flats asking about ${eur(nums.medM2)}/m² in the middle` : ""}${nums.medYield != null ? ` and holiday lets earning about ${pct(Math.max(0, nums.medYield))} a year after costs, est.` : "."}`,
    exps.length ? `We arrange ${exps.length} private experiences around ${reg.name}, and viewing trips to see homes in person.` : "We arrange viewing trips to see homes here in person.",
  ].join(" ");

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      hrg && name !== "Hurghada"
        ? { "@type": ["TouristDestination", "Place"], "@id": SITE + url, name: `${name}, Hurghada, Egypt`, description: area.character, geo: { "@type": "GeoCoordinates", latitude: area.lat, longitude: area.lng }, containedInPlace: regionPlace }
        : { ...regionPlace, "@type": ["TouristDestination", "City"], "@id": SITE + url, name: `${name}, Egypt`, description: guide?.summary ?? area.character, geo: { "@type": "GeoCoordinates", latitude: area.lat, longitude: area.lng }, containedInPlace: { "@type": "Country", name: "Egypt" }, ...(guide && (name === "Luxor" || name === "Hurghada") ? { includesAttraction: guide.attractions.map((n) => ({ "@type": "TouristAttraction", name: n })) } : {}) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Property for sale in Egypt", item: SITE + PROPERTY_BASE },
        ...(hrg && name !== "Hurghada" ? [{ "@type": "ListItem", position: 2, name: "Hurghada", item: SITE + PROPERTY_BASE + "/area/hurghada" }] : []),
        { "@type": "ListItem", position: hrg && name !== "Hurghada" ? 3 : 2, name: `${name}`, item: SITE + url },
      ] },
      ...(exps.length ? [{ "@type": "ItemList", name: `Private experiences around ${reg.name}`, itemListElement: exps.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.name, url: `${SITE}${experienceHref(e.slug)}` })) }] : []),
      ...(top.length ? [{ "@type": "ItemList", "@id": SITE + url + "#top-homes", name: top.length >= 5 ? `Top-ranked homes for sale in ${name}` : `Homes for sale in ${name}`, numberOfItems: top.length, itemListOrder: "https://schema.org/ItemListOrderAscending", itemListElement: top.map(({ l: x }, i) => ({ "@type": "ListItem", position: i + 1, name: `${listingTitle(x)}${x.sizeM2 ? `, ${x.sizeM2} m²` : ""}, ${x.area}`, url: SITE + listingHref(x) })) }] : []),
      { "@type": "WebPage", "@id": SITE + url + "#page", url: SITE + url, name: `${name}: things to do, life there and property for sale`, inLanguage: "en", about: { "@id": SITE + url }, ...(asOf ? { dateModified: asOf.slice(0, 10) } : {}), publisher: { "@id": SITE + "/#org" } },
      { "@type": "FAQPage", mainEntity: faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })) },
    ],
  };

  const chips = [
    ["overview", "Overview"],
    ...(exps.length ? [["experiences", "Experiences"]] : []),
    ["property", "Property"],
    ...(top.length ? [["top-homes", "Top homes"]] : []),
    ...(scenes.length ? [["life", "Life"]] : []),
    ["faq", "FAQ"],
  ] as [string, string][];

  return (
    <>
      <JsonLd data={ld} />
      <Nav ctaHref="/concierge-day/reserve" ctaLabel="Plan a viewing trip" />
      <div className={s.page}>
        <section className={s.arHero} style={{ backgroundImage: `linear-gradient(0deg, rgba(18,13,8,.9), rgba(18,13,8,.45) 60%, rgba(18,13,8,.35)), url('${encodeURI(area.photos[0]?.file ?? "")}')` }}>
          <div className={s.arHeroIn}>
            <nav className={s.crumbs} aria-label="Breadcrumb"><Link href={PROPERTY_BASE}>Property for sale in Egypt</Link> <span>›</span> {hrg && name !== "Hurghada" && <><Link href={`${PROPERTY_BASE}/area/hurghada`}>Hurghada</Link> <span>›</span> </>}<span aria-current="page">{name}</span></nav>
            <p className="eyebrow">{hrg && name !== "Hurghada" ? "Hurghada, " : ""}{reg.water === "nile" ? "on the Nile, " : "Red Sea, "}Egypt · experiences, life &amp; property</p>
            <h1 className="display">{name}: things to do, life there and property for sale</h1>
            <p className={s.pjHeroLine}>{guide && (name === "Luxor" || name === "Hurghada") ? guide.summary : (ins?.verdict ?? area.character)}</p>
            <dl className={s.arFacts}>
              <div><dt>Homes for sale</dt><dd>{nums.n.toLocaleString("en-GB")}</dd></div>
              <div><dt>Flat, middle</dt><dd>{nums.medM2 ? `${eur(nums.medM2)}/m²` : "–"}</dd></div>
              <div><dt>Holiday-let net, est.</dt><dd>{nums.medYield != null ? `~${pct(Math.max(0, nums.medYield))}` : "–"}</dd></div>
              <div><dt>Experiences</dt><dd>{exps.length || "–"}</dd></div>
              <div><dt>To the airport</dt><dd>{area.airportKm} km · {area.airportMin} min</dd></div>
            </dl>
            <div className={a.heroCta}>
              {exps.length > 0 && <a className="btn btn-primary" href="#experiences">Things to do</a>}
              <a className="btn btn-ghost" href="#property">Homes &amp; prices</a>
            </div>
            {area.photos[0] && <span className={s.arCredit}>Area photo · {area.photos[0].author} ({area.photos[0].license}), Wikimedia Commons</span>}
          </div>
        </section>

        <nav className={a.chips} aria-label="On this page">
          <div className={a.chipsIn}>
            {chips.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={a.chip}>{label}</a>
            ))}
          </div>
        </nav>

        <article className={s.arMain}>
          {/* OVERVIEW: the destination first */}
          <section id="overview" className={a.anchor} aria-labelledby="overview-h">
            <h2 id="overview-h" className={a.h2}>{name} at a glance</h2>
            <p className={a.inShort}><b>{name} in short.</b> {inShort}</p>
            {guide ? (
              <>
                <dl className={`${dg.facts} ${a.facts}`}>
                  {guide.facts.map((f) => (
                    <div key={f.dt}><dt>{f.dt}</dt><dd>{f.dd}</dd></div>
                  ))}
                </dl>
                {name !== reg.name && <p className={a.lead}>{area.character} {coast?.note ? `${coast.note}.` : ""}</p>}
                <KnowPlace eyebrow={`Know ${reg.name}`} tabs={guide.tabs} />
              </>
            ) : (
              <p className={a.lead}>{place?.unique ?? area.character}</p>
            )}
            {place && (
              <div className={a.block}>
                <PlaceGuidePanel places={[{ id: reg.key, name: reg.name }]} />
              </div>
            )}
          </section>

          {/* EXPERIENCES */}
          {exps.length > 0 && (
            <section id="experiences" className={a.anchor} aria-labelledby="exp-h">
              <p className="eyebrow">Private, with your own concierge</p>
              <h2 id="exp-h" className={a.h2}>Things to do in and around {reg.name}</h2>
              <p className={a.lead}>The experiences we arrange around {reg.name}, each private and door to door. Pick one, or let us weave several into a day of your own.</p>
              <div className={`${dt.grid} ${a.expGrid}`}>
                {exps.map((e) => (
                  <ExperienceCard
                    key={e.slug}
                    href={experienceHref(e.slug)}
                    src={`/images/cards/${e.slug}.jpg`}
                    alt={e.name}
                    title={e.name}
                    hook={e.hook}
                    priceLabel="From"
                    priceValue={e.price ? eur(e.price) : "On request"}
                    ctaLabel="See the experience"
                    ctaVariant="secondary"
                    daySlug={e.slug}
                    dayName={e.name}
                  />
                ))}
              </div>
              <div className={a.ctaRow}>
                <Link className="btn btn-primary" href="/concierge-day">Design your day →</Link>
                {reg.key === "luxor" && <Link className={s.textLink} href="/experiences#signature">The Signature days →</Link>}
                <Link className={s.textLink} href="/experiences">All experiences →</Link>
              </div>
            </section>
          )}

          {/* PROPERTY */}
          <section id="property" className={a.anchor} aria-labelledby="prop-h">
            <p className="eyebrow">Property for sale · our analysis</p>
            <h2 id="prop-h" className={a.h2}>Buying a home in {name}</h2>
            <Freshness updatedAt={d.updatedAt} />
            <dl className={a.market}>
              <div><dt>Homes for sale</dt><dd>{nums.n.toLocaleString("en-GB")}</dd></div>
              <div><dt>Average asking</dt><dd>{avgM2 ? `${eur(avgM2)}/m²` : "–"}</dd></div>
              <div><dt>Middle flat</dt><dd>{nums.medM2 ? `${eur(nums.medM2)}/m²` : "–"}</dd></div>
              <div><dt>Rent, net, est.</dt><dd>{ys.mid != null ? `~${pct(Math.max(0, ys.mid))}` : "–"}</dd></div>
              <div><dt>Best 10 %, net, est.</dt><dd>{ys.top10 != null ? `~${pct(Math.max(0, ys.top10))}` : "–"}</dd></div>
              <div><dt>Investment potential, est.</dt><dd>{invMid != null ? `${Math.round(invMid)}/100` : "–"}</dd></div>
              <div><dt>In our Top 100</dt><dd>{nums.top100}</dd></div>
            </dl>
            <p className={s.note}>Asking prices from {nums.n} listings we read; rent and investment potential are our estimates, not a promise of income or advice.</p>

            <section className={s.arSummary}>
              <div className={s.panel}>
                <h3 className={s.panelT}>Executive summary</h3>
                <p className={s.arLead}>{area.character} {coast?.note ? `${coast.note}.` : ""}</p>
                <dl className={s.arKv}>
                  <div><dt>Who it suits</dt><dd>{ins?.suits ?? area.buyers}</dd></div>
                  {ins?.popularity && <div><dt>Popularity</dt><dd>{ins.popularity} {ins.popUrl && <a className={s.srcA} href={ins.popUrl} target="_blank" rel="noopener noreferrer nofollow">Source ↗</a>}</dd></div>}
                  <div><dt>Price now</dt><dd>{ins?.now.text ?? `No series for ${name} alone. On the Hurghada coast as a whole: ${COAST_NOW}`}</dd></div>
                  <div><dt>Ready homes</dt><dd>{nums.readyShare != null ? `${Math.round(nums.readyShare * 100)} % of listings are built and ready` : "–"}</dd></div>
                </dl>
              </div>
              <div className={s.arSW}>
                <div className={s.panel}>
                  <h3 className={s.panelT}>Strengths</h3>
                  <ul className={s.arPlus}>{strengths.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
                <div className={s.panel}>
                  <h3 className={s.panelT}>Weaknesses and risks</h3>
                  <ul className={s.arMinus}>{weaknesses.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              </div>
            </section>

            {/* TOP-RANKED HOMES: the shortlist for this place */}
            <section id="top-homes" className={`${s.panel} ${a.block} ${a.anchor}`} aria-labelledby="top-h">
              <h3 id="top-h" className={a.topH}>{top.length >= 5 ? `Top-ranked homes for sale in ${whole ? "Hurghada and its bays" : name}` : `Homes for sale in ${name}, and where they rank`}</h3>
              <p className={s.note}>
                {top.length >= 5
                  ? <>The {top.length} homes in {whole ? "Hurghada and its bays" : name} highest in our ranking of {total.toLocaleString("en-GB")} homes, scored on price per m², location, rent and condition{asOfLabel ? `, as of ${asOfLabel}` : ""}. Value Score letters and investment potential are our estimates.</>
                  : top.length
                    ? <>Only {top.length === 1 ? "one home" : `${top.length} homes`} in {name} {top.length === 1 ? "is" : "are"} listed online that we found{asOfLabel ? ` (as of ${asOfLabel})` : ""}; here is where {top.length === 1 ? "it stands" : "each stands"} in our ranking of {total.toLocaleString("en-GB")} homes. Value Score letters and investment potential are our estimates.</>
                    : <>We found no homes for sale in {name} online{asOfLabel ? ` as of ${asOfLabel}` : ""}.</>}
              </p>
              {top.length > 0 && (
                <TopMore count={top.length}>
                <ol className={a.topList}>
                  {top.map(({ l: x, rank }, i) => {
                    const gx = gradeOf(statsOf(x, d.nearby[x.id], !!media[x.id]?.photos?.length));
                    const title = `${listingTitle(x)}, ${x.area}`;
                    const img = media[x.id]?.photos?.[0]?.file;
                    return (
                      <li key={x.id} className={a.topRow}>
                        <span className={a.topN} aria-hidden="true">{i + 1}</span>
                        <Link href={listingHref(x)} className={a.topMain}>
                          {img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img className={a.topImg} src={img} alt={`${listingTitle(x)} in ${x.area}`} width={88} height={66} loading="lazy" decoding="async" />
                          ) : (
                            <span className={`${a.topImg} ${a.topImgNone}`} aria-hidden="true">No photo</span>
                          )}
                          <span className={a.topTxt}>
                            <b>{listingTitle(x)}{x.sizeM2 ? `, ${x.sizeM2} m²` : ""}</b>
                            <small>{x.area}{x.compound ? ` · ${x.compound}` : ""}</small>
                            <small>#{rank} of {total.toLocaleString("en-GB")} · investment {Math.round(investOf(x).value)}/100 est.</small>
                          </span>
                          <span className={a.topGrade}><Grade letter={gx.letter} overall={gx.overall} size="sm" /></span>
                          <span className={a.topP}>{eur(x.priceEur)}<small>{x.eurM2 ? `${eur(x.eurM2)}/m²` : "€/m² –"}</small></span>
                        </Link>
                        <span className={a.topAct}>
                          <CompareHeart id={x.id} title={title} />
                          <AddToViewing pick={{ id: x.id, title, href: listingHref(x), area: x.area, priceEur: x.priceEur, img }} size="sm" />
                        </span>
                      </li>
                    );
                  })}
                </ol>
                </TopMore>
              )}
              {top.length < 5 && (
                <div className={a.thin}>
                  <p><b>Few homes in {name} are listed online.</b> Most are sold locally, by word of mouth, and never reach the portals. On a viewing trip we ask around for you before you arrive, then go and see what we find together, with the seller or agent there.</p>
                  <Link className="btn btn-primary" href="/concierge-day/reserve">Reserve a viewing trip →</Link>
                </div>
              )}
              {mine.length > 0 && <Link className={s.textLink} href={allHref}>See all {mine.length.toLocaleString("en-GB")} home{mine.length === 1 ? "" : "s"} in {whole ? "Hurghada and its bays" : name} →</Link>}
              {top.length >= 5 && <ReserveViewingCard compact place={whole ? "Hurghada and its bays" : name} count={mine.length} />}
            </section>

            <div className={`${a.split} ${a.block}`}>
              <section className={s.panel}>
                <h3 className={s.panelT}>Where {name} is</h3>
                <MiniMap lat={area.lat} lng={area.lng} z={reg.water === "nile" ? 12 : 13} approx />
                <p className={s.note}>{reg.airport.name}: about {area.airportKm} km, {area.airportMin} min by car.</p>
              </section>
              <section className={`${s.panel} ${a.pitch}`}>
                <h3 className={s.panelT}>See the homes, live the place</h3>
                <p className={a.pitchT}>{VIEWING_PITCH.t}</p>
                <p className={a.pitchLede}>{VIEWING_PITCH.lede}</p>
                <ul className={a.pitchList}>
                  {VIEWING_PITCH.points.slice(0, 4).map(([b, t]) => <li key={b}><b>{b}</b> {t}</li>)}
                </ul>
                <Link className="btn btn-primary" href="/concierge-day/reserve">Reserve a viewing trip →</Link>
                <p className={s.note}>{VIEWING_PITCH.price}</p>
              </section>
            </div>

            {history.length > 0 && (
              <section className={`${s.panel} ${a.block}`}>
                <PriceHistory
                  series={[{ id: ser.id, name: own || single ? name : "Hurghada town", points: history, outlook: oc, rentYield: nums.medYield != null && nums.medYield > 0 ? nums.medYield : ser.rentYield }]}
                  title={own ? `${name}: price per m² in euros over the years` : single ? `${name}: price per m² in euros today, and our scenarios (no reliable price series)` : `The Hurghada coast: price per m² in euros over the years (no series for ${name} alone)`}
                  note={single ? (ser.note ?? "") : `${own ? (ins?.newBuild ? "Developer's average price for new homes sold that year; resale homes ask less. " : "") : COAST_NOW + " "}Today, ${name} flats in our listings ask about ${nums.medM2 ? `€${Math.round(nums.medM2).toLocaleString("en-GB")}` : "–"}/m² on the portals, a different measure from the line. Old points are scattered and partly agency quotes: read the line as a direction, not a precise index. Converted at each year's average rate.`}
                />
              </section>
            )}

            <section className={`${s.panel} ${a.block}`}>
              <h3 className={s.panelT}>What is being built and planned</h3>
              <ul className={s.arPipe}>
                {pipeline.map((p) => (
                  <li key={p.t}><b>{p.t}</b>{p.when && <small>{p.when}</small>}<span>{p.d} <a href={p.url} target="_blank" rel="noopener noreferrer nofollow">{p.src} ↗</a></span></li>
                ))}
              </ul>
              {!ins?.pipeline?.length && hrg && <p className={s.note}>We found no named projects for {name} itself; these coast-wide plans affect it.</p>}
              {!pipeline.length && <p className={s.note}>We found no named projects for {name}.</p>}
            </section>

            {nums.medM2 && (
              <section className={`${s.panel} ${a.block} ${a.clip}`}>
                <ValueSlider
                  title={`A ${size} m² flat in ${name}: 3, 5, 10 or 20 years on`}
                  priceEur={nums.medM2 * size}
                  buyCosts={Math.round(nums.medM2 * size * 0.06)}
                  rentNet={nums.medYield != null ? nums.medM2 * size * nums.medYield : 0}
                  growth={{ low: oc.low, base: oc.base, high: oc.high, scope: `${name} flat` }}
                  areaValue={null}
                  trend={tr && !single ? { ...tr, name: own ? name : "Hurghada town" } : null}
                />
                {ins?.outlook.text && <p className={s.note}>{ins.outlook.text}</p>}
              </section>
            )}
            <ReserveViewingCard place={whole ? "Hurghada and its bays" : name} count={mine.length} />
          </section>

          {/* LIFE: a day there, the seasons */}
          {scenes.length > 0 && (
            <section id="life" className={a.anchor} aria-labelledby="life-h">
              <div className={`${dg.day} ${a.life}`}>
                <div className={dg.dayIn}>
                  <div className={dg.dayHead}>
                    <p className={dg.dayEye}>{guide?.day.eyebrow ?? "A day there"}</p>
                    <h2 id="life-h" className={dg.dayH}>{guide?.day.title ?? `A day in ${reg.name}`}</h2>
                    <p className={dg.dayLede}>{guide?.day.lede ?? lp?.where ?? ""}</p>
                  </div>
                  <DayReel scenes={scenes} />
                </div>
              </div>
              {guide && (
                <div className={`${dg.panel} ${a.block}`}>
                  <h3 className={dg.panelT}>When to go: {reg.name} month by month</h3>
                  <div className={dg.tableWrap}>
                    <table className={dg.climate}>
                      <caption className={dg.srOnly}>Average temperatures in {reg.name}, °C</caption>
                      <thead>
                        <tr><th scope="col" />{guide.climate.rows.map((r) => <th scope="col" key={r.m}>{r.m}</th>)}</tr>
                      </thead>
                      <tbody>
                        <tr><th scope="row">Day</th>{guide.climate.rows.map((r) => <td key={r.m} className={r.hi >= 36 ? dg.hot : r.hi <= 30 ? dg.mild : undefined}>{r.hi}°</td>)}</tr>
                        <tr><th scope="row">Night</th>{guide.climate.rows.map((r) => <td key={r.m}>{r.lo}°</td>)}</tr>
                        {guide.climate.rows.some((r) => r.sea != null) && (
                          <tr><th scope="row">Sea</th>{guide.climate.rows.map((r) => <td key={r.m}>{r.sea != null ? `${r.sea}°` : "–"}</td>)}</tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <p className={dg.note}>{guide.climate.note} <SrcLink src={guide.climate.src} /></p>
                </div>
              )}
              <dl className={`${a.everyday} ${a.block}`}>
                {LIFE.everyday.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </section>
          )}

          {/* FAQ */}
          <section id="faq" className={`${s.faqSec} ${a.anchor}`} aria-labelledby="faq-h">
            <h2 id="faq-h" className={a.h2}>{name}: questions visitors and buyers ask</h2>
            <p className={s.note}>Answers checked {FAQ_CHECKED}{asOfLabel ? `; listing numbers as of ${asOfLabel}` : ""}. Not legal or investment advice.</p>
            <div className={`${s.faqList} ${s.faqWide}`}>
              {faqs.map((x, i) => (
                <details key={x.q} className={s.faqItem} open={i < 2}>
                  <summary><span>{x.q}</span><i aria-hidden="true" /></summary>
                  <div className={s.faqA}>
                    <p>{x.a}</p>
                    {!!x.src?.length && <p className={s.faqSrc}>Source{x.src.length > 1 ? "s" : ""}: {x.src.map((y, j) => <span key={y.url}>{j > 0 && " · "}<SrcLink src={y} /></span>)}</p>}
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section className={a.about} aria-labelledby="about-h">
            <h2 id="about-h" className={s.panelT}>Who wrote this page, and from what</h2>
            <p>Written by Luxor Rising, a private concierge based in Luxor that arranges experiences and viewing trips in Upper Egypt and on the Red Sea. Prices come from {nums.n.toLocaleString("en-GB")} public listings we read{asOfLabel ? ` (as of ${asOfLabel})` : ""}; each home links to its original listing. Rent, investment potential and the scenarios are our own estimates. We are not currently a registered estate agent or broker, nor lawyers or financial advisers: a viewing trip costs the same whether you buy or not.</p>
          </section>
          {sources.length > 0 && (
            <div className={dg.sources}>
              <details>
                <summary>Sources for the facts on this page</summary>
                <ul>{sources.map((x) => <li key={x.url}><SrcLink src={x} /></li>)}</ul>
              </details>
            </div>
          )}

          <nav className={s.panel} aria-label="Other areas">
            <h2 className={s.panelT}>Other places</h2>
            <p className={s.note}>
              {(["hurghada", "marsa-alam", "luxor", "aswan"] as const).map((k) => {
                const list = others.filter((o) => o.region.key === k);
                if (!list.length) return null;
                return <span key={k} style={{ display: "block", marginBottom: ".35rem" }}><b>{list[0].region.name}{k === "hurghada" ? " coast" : ""}:</b> {list.map((o, i) => <span key={o.slug}>{i > 0 && " · "}<Link href={`${PROPERTY_BASE}/area/${o.slug}`}>{o.name}</Link></span>)}</span>;
              })}
            </p>
          </nav>
          <Disclaimer />
          <p className={s.lpFoot}>Numbers from {nums.n} listings we read; history from the sources linked; scenarios are our arithmetic, not a forecast or advice. {SHORTLIST_NOTE}</p>
        </article>
        <ViewingBar />
      </div>
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

"use client";

import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import cd from "@/app/(site)/concierge-day/ConciergeDayPage.module.css";
import MapView from "./MapView";
import { BANDS, COAST, gradeOf, listingHref, OUTSIDE_SCORE, positionOf, PROPERTY_BASE, regionOf, STAT_HOW, STAT_WEIGHTS, statsOf, type AreaPack, type Listing, type Media, type Nearby } from "@/lib/dev-property";
import { EST_KEYS, Grade, Info, StatBars } from "./StatSheet";
import MiniMap from "./MiniMap";
import { Icon, iconFor } from "./Icons";
import ValueSlider from "./ValueSlider";
import type { ExploreAgg } from "@/lib/dev-property-explore";
import { CHART_SERIES, COAST_HISTORY, COAST_NOW, INSIGHTS, seriesForArea, trendOf } from "@/lib/dev-property-area-insight";
import PriceHistory from "./PriceHistory";
import PlaceGuidePanel from "./PlaceGuide";
import Disclaimer from "./Disclaimer";
import HowWeRank from "./HowWeRank";
import { BUYER_FAQ, FAQ_CHECKED } from "@/lib/dev-property-faq";
import { AddToViewing, ConciergePitch, RemoveListing, ReserveViewingCard, ViewingBar } from "./ViewingUI";
import { Freshness } from "./Freshness";
import SplitMedia, { useMediaParam } from "./SplitMedia";
import { areaPool, photosFor, streetOk, svStreetAt } from "@/lib/property-visuals";
import { LIFE, MARKET_STRIP, OUTLOOK, PLACES, SHORTLIST_NOTE, TRIP_PROMISE, WHY_NOW, WHY_NOW_CAVEAT } from "@/lib/dev-property-content";

import s from "./property.module.css";

type Fx = { EGP: number; USD: number; asOf: string | null };
type Sort = "score" | "priceAsc" | "priceDesc" | "m2Asc" | "yield" | "newest";
type Filters = {
  q: string;
  areas: string[];
  min: number | null;
  max: number | null;
  beds: number[]; // 0 = studio, 3 = 3+
  types: string[];
  minSize: number | null;
  chips: string[];
  grades: string[];
  mins: Record<string, number>; // stat key → minimum 0–100
};
const EMPTY: Filters = { q: "", areas: [], min: null, max: null, beds: [], types: [], minSize: null, chips: [], grades: [], mins: {} };

// Our nine stats, in plain words, for the "Must be good at" filter.
const STAT_FILTERS: { key: string; label: string; hint: string }[] = [
  { key: "price", label: "Fair price", hint: "Costs less per m² than homes around it" },
  { key: "beach", label: "Beach", hint: "A short walk to the sea" },
  { key: "let", label: "Rent income", hint: "Earns well as a holiday rental" },
  { key: "location", label: "Location", hint: "Close to a town centre and things to do" },
  { key: "ready", label: "Ready", hint: "Built: you can move in" },
  { key: "living", label: "Livability", hint: "Shop, pharmacy, doctor and cafés nearby" },
  { key: "standard", label: "Standard", hint: "Built and run to a European standard" },
  { key: "modern", label: "Modern", hint: "A newer building, not a tired one" },
  { key: "airport", label: "Airport", hint: "A short drive to the airport" },
  { key: "data", label: "Info quality", hint: "Photos, a map pin and clear facts" },
  { key: "invest", label: "Investment potential", hint: "Estimated: rent, price headroom, resale depth" },
];
/** How much a reading counts, in words: invest is shown beside the Value Score, not in it. */
const weightTxt = (key: string) => (OUTSIDE_SCORE.has(key) ? "an estimate shown beside the Value Score, not counted in it." : `${Math.round((STAT_WEIGHTS[key] ?? 0) * 100)} % of the Value Score.`);
const LEVELS: [string, number][] = [["Any", 0], ["Good", 60], ["Great", 80]];
const GRADES = ["S", "A", "B", "C", "D"] as const;
const GRADE_WORDS: Record<string, string> = { S: "Superb, 90+", A: "Very good, 80–89", B: "Good, 70–79", C: "Fair, 60–69", D: "Weak or unclear, under 60" };

// The preferences buyers ask for most on the coast, as one-tap filters.
const CHIPS: { id: string; label: string; test: (l: Listing) => boolean }[] = [
  { id: "selection", label: "★ Luxor Rising Selection", test: () => true },
  { id: "top100", label: "Top 100", test: () => true },
  { id: "dossier", label: "Real photos & map", test: () => true },
  { id: "sea", label: "Sea view", test: (l) => l.view === "sea" || l.view === "partial sea" || l.features.includes("sea view") },
  { id: "front", label: "Beachfront", test: (l) => (l.distanceToBeachM != null && l.distanceToBeachM <= 150) || l.features.some((f) => /beachfront|beach front|first line/i.test(f)) },
  { id: "beach", label: "Near the beach", test: (l) => (l.distanceToBeachM != null && l.distanceToBeachM <= 600) || l.beach === "private" || l.features.includes("beach access") },
  { id: "pool", label: "Pool", test: (l) => !!l.pool || l.features.some((f) => f.includes("pool")) },
  { id: "ready", label: "Ready / resale", test: (l) => l.status === "ready" },
  { id: "plan", label: "Payment plan", test: (l) => !!l.paymentPlan && (l.paymentPlan.years ?? 0) > 0 },
  { id: "furnished", label: "Furnished", test: (l) => l.furnished === "furnished" },
  { id: "under50", label: "Under €50k", test: (l) => l.priceEur < 50000 },
  { id: "residency", label: "Residency-level price", test: (l) => l.residency >= 3 },
  { id: "below", label: "Cheaper than the area", test: (l) => l.delta != null && l.delta < -0.05 },
];

const TYPES: [string, string][] = [
  ["studio", "Studio"], ["apartment", "Apartment"], ["penthouse", "Penthouse"], ["duplex", "Duplex"], ["villa", "Villa"], ["townhouse", "Townhouse"], ["chalet", "Chalet"],
];

const AREA_PHOTO: Record<string, string> = {
  "El Gouna": "/images/resort-pool-dusk-palms_IMG_20251004_182250.jpg",
  "Sahl Hasheesh": "/images/beach-buoy-line-calm-sea_IMG_20251003_162604.jpg",
  "Makadi Bay": "/images/beach-calm-sea-boat-swimmers_IMG_20251003_152455.jpg",
  "Soma Bay": "/images/destinations/red-sea-boat.jpg",
  "El Mamsha": "/images/rooftop-terrace-sunrise-sea_IMG_20251003_064411.jpg",
  Intercontinental: "/images/rooftop-terrace-sunrise-sea_IMG_20251003_064411.jpg",
  "Village Road": "/images/rooftop-terrace-sunrise-sea_IMG_20251003_064411.jpg",
  Dahar: "/images/rooftop-sunrise-red-sea-town_IMG_20250921_071224.jpg",
  Hadaba: "/images/rooftop-sunrise-red-sea-town_IMG_20250921_071224.jpg",
  Sekalla: "/images/rooftop-sunrise-red-sea-town_IMG_20250921_071224.jpg",
};
const SEA_POOL = [
  "/images/rooftop-terrace-dawn-sea-view_IMG_20250925_061644.jpg",
  "/images/rooftop-terrace-sunrise-sea_IMG_20251003_064411.jpg",
  "/images/beach-buoy-line-calm-sea_IMG_20251003_162604.jpg",
  "/images/destinations/red-sea-boat.jpg",
  "/images/rooftop-sunrise-red-sea-town_IMG_20250921_071224.jpg",
  "/images/beach-calm-sea-boat-swimmers_IMG_20251003_152455.jpg",
  "/images/resort-pool-dusk-palms_IMG_20251004_182250.jpg",
];
const VILLA_POOL = ["/images/private-villa-pool.jpg", "/images/resort-pool-dusk-palms_IMG_20251004_182250.jpg"];
const idHash = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const photoFor = (l: Listing) => {
  const villa = l.type === "villa" || l.type === "townhouse";
  const pool = villa ? VILLA_POOL : AREA_PHOTO[l.area] && idHash(l.id) % 3 === 0 ? [AREA_PHOTO[l.area]] : SEA_POOL;
  return encodeURI(pool[idHash(l.id) % pool.length]);
};

const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const k = (v: number) => (v >= 1000 ? `€${(v / 1000).toFixed(v >= 100000 ? 0 : 1).replace(/\.0$/, "")}k` : eur(v));
const pct = (v: number) => `${(v * 100).toFixed(1).replace(/\.0$/, "")} %`;
const bedLabel = (l: Listing) => (l.type === "studio" || l.bedrooms === 0 ? "Studio" : l.bedrooms != null ? `${l.bedrooms}-bed` : "");
const typeLabel = (t: string) => (TYPES.find(([id]) => id === t)?.[1] ?? "Property").toLowerCase();
const titleOf = (l: Listing) => {
  const b = bedLabel(l);
  const t = l.type === "studio" ? "" : typeLabel(l.type);
  return [b, t].filter(Boolean).join(" ").replace(/^./, (c) => c.toUpperCase()) || "Property";
};

// "2 bed sea view under 80k ready in El Kawther" → filters.
function parseQuery(q: string): Partial<Filters> {
  const t = q.toLowerCase();
  const out: Partial<Filters> = { chips: [], beds: [], types: [], areas: [] };
  const num = (s: string) => {
    const m = s.match(/(\d+(?:[.,]\d+)?)\s*(k|m)?/);
    if (!m) return null;
    const n = parseFloat(m[1].replace(",", "."));
    return m[2] === "m" ? n * 1e6 : m[2] === "k" || n < 1000 ? n * 1000 : n;
  };
  const max = t.match(/(?:under|below|max|up to|do|pod|<)\s*€?\s*([\d.,]+\s*[km]?)/);
  if (max) out.max = num(max[1]);
  const min = t.match(/(?:over|above|from|min|od|>)\s*€?\s*([\d.,]+\s*[km]?)/);
  if (min) out.min = num(min[1]);
  const beds = t.match(/(\d)\s*-?\s*(?:bed|br|bedroom|izb|room)/);
  if (beds) out.beds = [Math.min(3, +beds[1])];
  if (/studio|garsón/.test(t)) out.beds = [0];
  if (/sea ?view|more|výhľad/.test(t)) out.chips!.push("sea");
  if (/beach|pláž/.test(t)) out.chips!.push("beach");
  if (/pool|bazén/.test(t)) out.chips!.push("pool");
  if (/ready|resale|hotov/.test(t)) out.chips!.push("ready");
  if (/plan|instal|splát/.test(t)) out.chips!.push("plan");
  if (/furnish|zariad/.test(t)) out.chips!.push("furnished");
  if (/residen|pobyt/.test(t)) out.chips!.push("residency");
  if (/deal|cheap|bargain|below|lacn/.test(t) && !max) out.chips!.push("below");
  for (const [id] of TYPES) if (t.includes(id) && id !== "studio") out.types!.push(id);
  for (const c of COAST) if (t.includes(c.name.toLowerCase().split(" /")[0]) || (c.name === "Sahl Hasheesh" && t.includes("sahl"))) out.areas!.push(c.name);
  return out;
}

type Extras = { media: Record<string, Media>; areas: Record<string, AreaPack>; nearby: Record<string, Nearby>; ranks?: Record<string, number>; sel?: Set<string> };
const X = createContext<Extras>({ media: {}, areas: {}, nearby: {} });
const areaKey = (l: Listing) => (l.area.startsWith("Hurghada (") ? "Hurghada" : l.area);
function imageOf(l: Listing, x: Extras): { src: string; label: string; own: boolean } {
  const m = x.media[l.id]?.photos;
  if (m?.length) return { src: m[0].file, label: `Real photo · from the listing on ${m[0].sourceName}`, own: true };
  const a = x.areas[areaKey(l)] ?? x.areas["Hurghada"];
  if (a?.photos?.length) return { src: encodeURI(a.photos[idHash(l.id) % a.photos.length].file), label: `Area photo, not this home · ${areaKey(l)}, Wikimedia Commons`, own: false };
  return { src: photoFor(l), label: "Area photo by Luxor Rising, not this home", own: false };
}
const gmaps = (l: Listing, n?: Nearby) => {
  const lat = n?.lat ?? l.lat, lng = n?.lng ?? l.lng;
  const reg = regionOf(l.area);
  const q = lat && lng ? `${lat},${lng}` : encodeURIComponent([l.compound, areaKey(l), reg.key === "hurghada" ? "Hurghada, Egypt" : "Egypt"].filter(Boolean).join(", "));
  return {
    map: `https://www.google.com/maps/search/?api=1&query=${q}`,
    street: lat && lng ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}` : null,
    airport: `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(reg.airport.name.replace(/ \(.*\)$/, ""))}&destination=${q}`,
  };
};
const dist = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);

type Full = { listings: Listing[]; media: Record<string, Media>; nearby: Record<string, Nearby>; ranks: Record<string, number> };

// The page ships the Top 100 (and the Selection) with the figures for every home
// already worked out on the server (agg). Every other listing is fetched from
// /api/property/listings the first time a visitor filters, sorts, opens the map,
// compares or asks to see all homes.
export default function Explorer({ initial, agg, fx, media: media0 = {}, areas = {}, nearby: nearby0 = {}, featuredIds = [], ranks: ranks0 = {}, faq = [], updatedAt }: { initial: Listing[]; agg: ExploreAgg; fx: Fx; featuredIds?: string[]; ranks?: Record<string, number>; faq?: [string, string][]; updatedAt?: string } & Partial<Extras>) {
  const [full, setFull] = useState<Full | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const listings = full?.listings ?? initial;
  const media = full?.media ?? media0;
  const nearby = full?.nearby ?? nearby0;
  const ranks = full?.ranks ?? ranks0;
  const loadFull = useCallback(() => {
    if (full || loading) return;
    setLoading(true);
    setLoadFailed(false);
    fetch("/api/property/listings")
      .then((r) => (r.ok ? (r.json() as Promise<Full>) : Promise.reject(new Error(String(r.status)))))
      .then((d) => setFull(d))
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  }, [full, loading]);
  const sel = useMemo(() => new Set(featuredIds), [featuredIds]);
  const extras = useMemo(() => ({ media, areas, nearby, ranks, sel }), [media, areas, nearby, ranks, sel]);
  const sheets = useMemo(() => {
    const m = new Map<string, { stats: Record<string, number | null>; overall: number; letter: string }>();
    for (const l of listings) {
      const st = statsOf(l, nearby[l.id], !!media[l.id]?.photos?.length);
      const g = gradeOf(st);
      m.set(l.id, { stats: Object.fromEntries(st.map((x) => [x.key, x.value])), overall: g.overall, letter: g.letter });
    }
    return m;
  }, [listings, media, nearby]);
  const gradeCount = agg.gradeCount;
  const [f, setF] = useState<Filters>(EMPTY);
  const [sort, setSort] = useState<Sort>("score");
  const [open, setOpen] = useState<string | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [compare, setCompare] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [limit, setLimit] = useState(24);
  const [view, setView] = useState<"list" | "map">("list");
  const [showAll, setShowAll] = useState(false);
  // "How we rank homes": opened from beside Sort, the Top 100 heading, or #how-we-rank
  const [rankOpen, setRankOpen] = useState(false);
  const openRank = () => {
    setRankOpen(true);
    requestAnimationFrame(() => document.getElementById("how-we-rank")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash !== "#how-we-rank") return;
      setRankOpen(true);
      requestAnimationFrame(() => document.getElementById("how-we-rank")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    const id = requestAnimationFrame(onHash);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const a = qs.get("area");
    // One area, or several joined by "|" (the Hurghada page links to the whole coast).
    if (a) setF((c) => ({ ...c, areas: a.split("|").filter(Boolean) }));
    try {
      setSaved(JSON.parse(localStorage.getItem("lr-prop-shortlist") || "[]"));
    } catch {}
    if (qs.get("compare") === "1") setCompare(true);
  }, []);
  const toggleSave = (id: string) =>
    setSaved((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      try {
        localStorage.setItem("lr-prop-shortlist", JSON.stringify(next));
      } catch {}
      return next;
    });

  const counts = agg.counts;

  const results = useMemo(() => {
    const r = listings.filter((l) => {
      if (f.areas.length && !f.areas.includes(l.area)) return false;
      if (f.min != null && l.priceEur < f.min) return false;
      if (f.max != null && l.priceEur > f.max) return false;
      if (f.beds.length) {
        const b = l.type === "studio" ? 0 : l.bedrooms;
        if (b == null || !f.beds.includes(Math.min(3, b))) return false;
      }
      if (f.types.length && !f.types.includes(l.type)) return false;
      if (f.minSize != null && (l.sizeM2 ?? 0) < f.minSize) return false;
      if (f.chips.includes("dossier") && !extras.media[l.id]?.photos?.length && !extras.nearby[l.id]) return false;
      if (f.chips.includes("top100") && !((ranks[l.id] ?? 1e9) <= 100)) return false;
      if (f.chips.includes("selection") && !sel.has(l.id)) return false;
      for (const c of f.chips) if (!CHIPS.find((x) => x.id === c)?.test(l)) return false;
      const sh = sheets.get(l.id);
      if (f.grades.length && (!sh || !f.grades.includes(sh.letter))) return false;
      for (const [key, min] of Object.entries(f.mins)) if (min > 0 && ((sh?.stats[key] ?? -1) < min)) return false;
      return true;
    });
    const y = (l: Listing) => l.shortLet?.netYield[1] ?? -1;
    const by: Record<Sort, (a: Listing, b: Listing) => number> = {
      score: (a, b) => (sheets.get(b.id)?.overall ?? 0) - (sheets.get(a.id)?.overall ?? 0),
      priceAsc: (a, b) => a.priceEur - b.priceEur,
      priceDesc: (a, b) => b.priceEur - a.priceEur,
      m2Asc: (a, b) => (a.eurM2 ?? 1e9) - (b.eurM2 ?? 1e9),
      yield: (a, b) => y(b) - y(a),
      newest: (a, b) => (b.listedDate ?? "").localeCompare(a.listedDate ?? ""),
    };
    return r.sort(by[sort]);
  }, [listings, f, sort, extras, sheets, ranks, sel]);


  const { medFlat, avgM2, under50, spread } = agg;
  const sources = { size: agg.sources };
  const chartSeries = useMemo(() => CHART_SERIES.map((c) => ({ ...c, rentYield: agg.rentYields[c.id] ?? c.rentYield })), [agg]);
  const areaCount = COAST.filter((c) => counts[c.name]).length;
  const activeCount0 = f.areas.length + f.beds.length + f.types.length + f.chips.length + (f.min != null ? 1 : 0) + (f.max != null ? 1 : 0) + (f.minSize != null ? 1 : 0) + f.grades.length + Object.values(f.mins).filter((v) => v > 0).length;
  const activeCount = activeCount0;
  // Anything beyond the opening Top 100 needs every listing.
  const initialSet = useMemo(() => new Set(initial.map((l) => l.id)), [initial]);
  const needAll = activeCount > 0 || sort !== "score" || showAll || view === "map" || (compare && saved.some((id) => !initialSet.has(id)));
  useEffect(() => {
    if (needAll) loadFull();
  }, [needAll, loadFull]);
  const pending = needAll && !full;
  const total = agg.total;
  // With no filters, the list opens on our Top 100: the ten Selection homes first,
  // set apart, then our own project, then the other ninety.
  const curated = activeCount === 0 && sort === "score" && !showAll;
  const rvPlace = f.areas.length === 1 ? f.areas[0] : undefined;
  const rvCount = f.areas.length ? results.length : undefined;
  const byRank = (a: Listing, b: Listing) => (ranks[a.id] ?? 1e9) - (ranks[b.id] ?? 1e9);
  const selList = curated ? results.filter((l) => sel.has(l.id)).sort(byRank) : [];
  const topRest = curated ? results.filter((l) => !sel.has(l.id) && (ranks[l.id] ?? 1e9) <= 100).sort(byRank) : [];
  // "See all": in rank order, so the Top 100 (full cards) come first, then one line per home
  const listed = showAll && activeCount === 0 && sort === "score" ? [...results].sort(byRank) : results;

  const toggle = (key: "areas" | "types" | "chips" | "grades", v: string) => setF((c) => ({ ...c, [key]: c[key].includes(v) ? c[key].filter((x) => x !== v) : [...c[key], v] }));
  const toggleBed = (v: number) => setF((c) => ({ ...c, beds: c.beds.includes(v) ? c.beds.filter((x) => x !== v) : [...c.beds, v] }));
  const runQuery = (q: string) => {
    const p = parseQuery(q);
    setF({ ...EMPTY, ...p, q, chips: p.chips ?? [], beds: p.beds ?? [], types: p.types ?? [], areas: p.areas ?? [] });
    setLimit(24);
    setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const pickFromMap = useCallback(
    (id: string) => {
      setView("list");
      setOpen(id);
      setLimit((n) => Math.max(n, results.findIndex((l) => l.id === id) + 1));
      setTimeout(() => document.getElementById(`l-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    },
    [results]
  );

  const savedListings = saved.map((id) => listings.find((l) => l.id === id)).filter(Boolean) as Listing[];

  const areaStats = agg.areaStats;
  const maxMed = Math.max(1, ...areaStats.map((a) => a.hi ?? 0));

  return (
    <X.Provider value={extras}>
    <div className={s.page}>
      {/* ===== Hero: the Design Your Day hero treatment, words people search for ===== */}
      <section className={cd.phero}>
        <div className={cd.pheroBgs}>
          <div className={s.heroKb}>
            <Image src="/images/property-hero-rooftop-chair-sunrise.jpg" alt="A chair on a rooftop terrace in Hurghada at sunrise, looking over the town to the Red Sea" fill priority sizes="100vw" style={{ objectPosition: "72% 50%" }} />
          </div>
        </div>
        <div className={cd.pheroScrim} style={{ opacity: 0.8 }} />
        <div className={`wrap ${cd.pheroContent}`}>
          {/* The keyword H1 sits in the eyebrow slot (eyebrow style); the brand line is the big display. */}
          <h1 className={`eyebrow ${s.heroH1}`}>Property for sale in Egypt: apartments &amp; villas in Hurghada, El Gouna, Sahl Hasheesh, Marsa Alam, Luxor &amp; Aswan</h1>
          <p className={`display ${s.heroSlogan}`}>Arrive somewhere your real self returns to.</p>
          <div className={cd.oneline}>
            {total.toLocaleString("en-GB")} apartments and villas for sale in Egypt, on the Red Sea and by the Nile, from {sources.size} sources in one search. Asking prices in euros, every home rated with our Value Score, a Top 100 to start from and viewing days with your own concierge to live the place you might call home.
          </div>
          <form
            className={`${s.search} ${s.heroSearch}`}
            onSubmit={(e) => {
              e.preventDefault();
              runQuery(f.q);
            }}
          >
            <input
              className={s.searchIn}
              value={f.q}
              onChange={(e) => setF((c) => ({ ...c, q: e.target.value }))}
              placeholder="e.g. 2-bed sea view apartment in El Gouna under 120k"
              aria-label="Describe the home you are looking for"
            />
            <button className={s.searchBtn} type="submit">Search</button>
          </form>
          <div className={s.heroQuick} aria-label="Popular searches">
            {[
              ["Apartments for sale in Hurghada", "apartment"],
              ["Sea view", "sea view"],
              ["Beachfront", "beachfront"],
              ["El Gouna", "el gouna"],
              ["Villas", "villa"],
              ["Under €50k", "under 50k"],
              ["Payment plan", "payment plan"],
            ].map(([label, q]) => (
              <button key={label} type="button" onClick={() => runQuery(q)}>{label}</button>
            ))}
          </div>
          <div className={s.heroLinks}>
            <a href="#results" className="btn btn-primary btn-lg">See our Top 100 homes →</a>
            <a href={VIEW_CHECKOUT} className="btn btn-ghost btn-lg">Book a viewing day →</a>
            <p className={s.heroCta}>Leave the shortlist to our concierge: we show you the homes worth seeing.</p>
          </div>
          <div className={cd.heroFacts}>
            <div className={cd.f}><b>{total.toLocaleString("en-GB")}</b><span>Homes for sale</span></div>
            <div className={cd.f}><b>{sources.size}</b><span>Sources</span></div>
            <div className={cd.f}><b>{(gradeCount.S ?? 0) + (gradeCount.A ?? 0)}</b><span>Score 80+</span></div>
            <div className={cd.f}><b>{avgM2 ? `${eur(avgM2)}/m²` : "–"}</b><span>Average asking</span></div>
          </div>
        </div>
      </section>

      {/* ===== Why buy now: a short summary, then one flowing row of numbers ===== */}
      <section className={s.now} aria-labelledby="why-now">
        <div className={s.nowIn}>
          <p className={s.eyebrow}>Why buy property in Egypt now</p>
          <h2 className={s.h2} id="why-now">Low prices in euros, a life in the sun, a long view paid for by rent</h2>
          <p className={s.nowSum}>
            <b>In short:</b> a buyer paying in euros gets more home than five years ago, because the Egyptian pound fell faster than local prices rose. A typical flat on the Hurghada coast asks about {medFlat ? eur(medFlat) : "€1,000"} per m², {under50.toLocaleString("en-GB")} homes ask under €50,000, and holiday lets earn about 2–5 % a year after costs while visitor numbers keep rising. It is also a way of life: sea at 22 °C in January, about four hours' flight from Central Europe, and Europeans already living here part or all of the year. The risks are real (the pound can fall again, resale is slow, off-plan delays are common), so treat it as a long-term home you use and let, not a quick profit.
          </p>
        </div>
        <div className={s.tick} aria-label="Why buy now, and what to watch">
          <div className={s.tickTrack}>
            {[0, 1].map((rep) => (
              <ul key={rep} className={s.tickList} aria-hidden={rep === 1}>
                {WHY_NOW.map((w, i) => (
                  <li key={w.t} className={`${s.tickCard} ${s.tickKey}`}>
                    <span className={s.tickIco}><Icon name={(["euro", "tag", "key"] as const)[i]} size={26} /></span>
                    <span className={s.tickKeyL}>Reason {i + 1} of 3</span>
                    <b>{w.big === "€1,000" && medFlat ? eur(medFlat) : w.big}</b>
                    <span className={s.tickKeyT}>{w.t}</span>
                    <span className={s.tickText}>{w.big === "€1,000" ? `per m² for a typical flat; ${under50.toLocaleString("en-GB")} homes ask under €50,000` : w.big === "2–5 %" ? "net a year from holiday lets, while visitors head for 30 million" : "in euros, 2021–2025: prices doubled in pounds, the pound fell faster"}</span>
                    <a href={w.url} {...(w.url.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer nofollow" })} tabIndex={rep === 1 ? -1 : 0}>{w.src}{w.url.startsWith("#") ? " ↓" : " ↗"}</a>
                  </li>
                ))}
                {MARKET_STRIP.map((m) => (
                  <li key={m.big + m.src} className={`${s.tickCard} ${m.title === "Realistic rent" && spread.top10 != null ? s.tickWide : ""}`}>
                    <span className={`${s.tickIco} ${m.tone === "up" ? "" : s.tickIcoW}`}><Icon name={iconFor(m.text)} /></span>
                    <span className={m.tone === "up" ? s.tickUp : s.tickWatch}>{m.title ?? (m.tone === "up" ? "Why" : "Watch")}</span>
                    {m.title === "Realistic rent" && spread.top10 != null ? (
                      <span className={s.tickPair}>
                        <span><b>{m.big}</b><small>typical, net</small></span>
                        <span className={s.tickBest}><b>{(spread.top10 * 100).toFixed(1)} %</b><small>best 10 %, net, est.</small></span>
                      </span>
                    ) : (
                      <b>{m.big}</b>
                    )}
                    <span className={s.tickText}>{m.title === "Realistic rent" && spread.top25 != null ? `${m.text}. The best performers of the ${spread.n.toLocaleString("en-GB")} homes we can estimate: top quarter ${(spread.top25 * 100).toFixed(1)} % or more, top tenth ${(spread.top10! * 100).toFixed(1)} % or more (our estimate)` : m.text}</span>
                    <a href={m.url} target="_blank" rel="noopener noreferrer nofollow" tabIndex={rep === 1 ? -1 : 0}>{m.src} ↗</a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <p className={s.nowCaveat}><b>Worth knowing:</b> {WHY_NOW_CAVEAT} Hover to pause the row. Not investment advice.</p>
      </section>

      {/* ===== Search ===== */}
      <section className={s.main} id="results">
        {updatedAt && <Freshness updatedAt={updatedAt} className={s.freshResults} />}
        <div className={s.chipRow} role="group" aria-label="Most searched">
          {CHIPS.map((c) => (
            <button key={c.id} className={f.chips.includes(c.id) ? s.chipOn : s.chip} onClick={() => toggle("chips", c.id)} aria-pressed={f.chips.includes(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        <div className={s.layout}>
          {/* Filters */}
          <aside className={`${s.side} ${filtersOpen ? s.sideOpen : ""}`}>
            <div className={s.sideHead}>
              <span>Filters{activeCount ? ` (${activeCount})` : ""}</span>
              {activeCount > 0 && <button className={s.clear} onClick={() => setF(EMPTY)}>Clear all</button>}
            </div>

            <div className={s.block}>
              <p className={s.blockT}>
                Luxor Rising Value Score <small>0–100</small>
                <Info label="How the Value Score works" wide>
                  <b>One number from 0 to 100</b> mixing ten readings about the home:{" "}
                  {STAT_FILTERS.filter((x) => !OUTSIDE_SCORE.has(x.key)).map((x) => `${x.label.toLowerCase()} ${Math.round((STAT_WEIGHTS[x.key] ?? 0) * 100)} %`).join(", ")}. Investment potential is an estimate shown beside it, not mixed in.
                  <br />
                  <b>Bands:</b> {BANDS.map((b, i) => `${b.name} ${b.min ? `${b.min}${i === 0 ? "+" : `–${BANDS[i - 1].min - 1}`}` : "under 60"}`).join(" · ")}. A full gold ring that glows means Superb.
                  <br />
                  The scale is set so the 10th-best home on the coast reads about 90 and the 100th about 80. Missing data counts against a home. Open any home to see each reading. The score is calculated the same way for every home.{" "}
                  <button type="button" className={s.linkBtn} onClick={openRank}>How we rank homes</button>
                </Info>
              </p>
              <div className={s.gradePick}>
                {GRADES.map((g) => {
                  const band = BANDS.find((b) => b.letter === g)!;
                  return (
                    <button key={g} className={f.grades.includes(g) ? s.gpOn : s.gp} onClick={() => toggle("grades", g)} aria-pressed={f.grades.includes(g)} title={GRADE_WORDS[g]}>
                      <span className={`${s.grade} ${s[`grade_${g}`]} ${s.grade_sm}`} style={{ ["--fill" as string]: `${band.min || 45}%` }}><b>{band.min ? `${band.min}+` : "<60"}</b></span>
                      <span className={s.gpName}>{band.name.split(" ")[0]}</span>
                      <span>{(gradeCount[g] ?? 0).toLocaleString("en-GB")}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={s.block}>
              <p className={s.blockT}>
                Must be good at
                <Info label="How these filters work">
                  <b>Pick what matters to you.</b> Each reading runs from 0 to 100. Good keeps homes scoring 60+ on it, Great 80+. Tap the <b>i</b> next to a reading to see how it is worked out.
                </Info>
              </p>
              <ul className={s.must}>
                {STAT_FILTERS.map(({ key, label, hint }) => {
                  const cur = f.mins[key] ?? 0;
                  return (
                    <li key={key}>
                      <span className={s.mustL}>
                        <b>{label}{OUTSIDE_SCORE.has(key) && <em className={s.estTag}>est.</em>}<Info label={`How ${label} is worked out`} est={EST_KEYS.has(key)}><b>{label}</b>, {weightTxt(key)} {STAT_HOW[key]}</Info></b>
                        <small>{hint}</small>
                      </span>
                      <span className={s.lvl} role="group" aria-label={label}>
                        {LEVELS.map(([name, v]) => (
                          <button key={name} className={cur === v ? s.lvlOn : ""} onClick={() => setF((c) => ({ ...c, mins: { ...c.mins, [key]: v } }))}>{name}</button>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className={s.block}>
              <p className={s.blockT}>Where <small>by region</small></p>
              <ul className={s.coast}>
                {COAST.map((c) => {
                  const n = counts[c.name] ?? 0;
                  const on = f.areas.includes(c.name);
                  return (
                    <li key={c.name}>
                      <button className={`${s.coastBtn} ${on ? s.coastOn : ""}`} onClick={() => toggle("areas", c.name)} disabled={!n && !on} title={c.note}>
                        <span className={s.dot} />
                        <span className={s.coastName}>{c.name}</span>
                        <span className={s.coastN}>{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className={s.block}>
              <p className={s.blockT}>Price (€)</p>
              <div className={s.range}>
                <input type="number" inputMode="numeric" placeholder="Min" value={f.min ?? ""} onChange={(e) => setF((c) => ({ ...c, min: e.target.value ? +e.target.value : null }))} />
                <span>–</span>
                <input type="number" inputMode="numeric" placeholder="Max" value={f.max ?? ""} onChange={(e) => setF((c) => ({ ...c, max: e.target.value ? +e.target.value : null }))} />
              </div>
              <div className={s.presets}>
                {[[null, 40000], [40000, 80000], [80000, 150000], [150000, null]].map(([a, b]) => (
                  <button key={`${a}-${b}`} className={f.min === a && f.max === b ? s.fpillOn : s.fpill} onClick={() => setF((c) => ({ ...c, min: a, max: b }))}>
                    {a == null ? `Under ${k(b!)}` : b == null ? `${k(a)}+` : `${k(a)}–${k(b)}`}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.block}>
              <p className={s.blockT}>Bedrooms</p>
              <div className={s.seg}>
                {["Studio", "1", "2", "3+"].map((b, i) => (
                  <button key={b} className={f.beds.includes(i) ? s.segOn : ""} onClick={() => toggleBed(i)}>{b}</button>
                ))}
              </div>
            </div>

            <div className={s.block}>
              <p className={s.blockT}>Type</p>
              <div className={s.presets}>
                {TYPES.map(([id, label]) => (
                  <button key={id} className={f.types.includes(id) ? s.fpillOn : s.fpill} onClick={() => toggle("types", id)}>{label}</button>
                ))}
              </div>
            </div>

            <div className={s.block}>
              <p className={s.blockT}>Size, at least</p>
              <div className={s.presets}>
                {[30, 50, 75, 100, 150].map((m) => (
                  <button key={m} className={f.minSize === m ? s.fpillOn : s.fpill} onClick={() => setF((c) => ({ ...c, minSize: c.minSize === m ? null : m }))}>{m} m²+</button>
                ))}
              </div>
            </div>
            <button className={s.sideDone} onClick={() => setFiltersOpen(false)}>Show {results.length} results</button>
          </aside>

          {/* Results */}
          <div className={s.results}>
            <div className={s.bar}>
              <button className={s.filtersBtn} onClick={() => setFiltersOpen(true)}>Filters{activeCount ? ` (${activeCount})` : ""}</button>
              <p className={s.count}>{curated ? <><strong>Our Top 100</strong> of {total.toLocaleString("en-GB")} listings</> : <><strong>{pending ? "…" : results.length}</strong> of {total} listings</>}</p>
              <div className={s.viewSeg} role="group" aria-label="View">
                <button className={view === "list" ? s.segOn : ""} onClick={() => setView("list")}>List</button>
                <button className={view === "map" ? s.segOn : ""} onClick={() => setView("map")}>Map</button>
              </div>
              <label className={s.sort}>
                Sort
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="score">Highest Value Score</option>
                  <option value="priceAsc">Price, low to high</option>
                  <option value="priceDesc">Price, high to low</option>
                  <option value="m2Asc">€/m², low to high</option>
                  <option value="yield">Holiday-let return</option>
                  <option value="newest">Newest listed</option>
                </select>
              </label>
              <button type="button" className={`${s.linkBtn} ${s.rankLink}`} onClick={() => (rankOpen ? setRankOpen(false) : openRank())} aria-expanded={rankOpen} aria-controls="how-we-rank">
                How we rank
              </button>
            </div>
            {rankOpen && <HowWeRank total={total} sources={sources.size} onClose={() => setRankOpen(false)} />}

            {total === 0 && <p className={s.empty}>The listings are still being collected. Refresh in a few minutes.</p>}
            {pending && (
              <p className={s.empty} role="status">
                {loadFailed ? <>Could not load all {total.toLocaleString("en-GB")} homes. <button className={s.linkBtn} onClick={loadFull}>Try again</button></> : <>Loading all {total.toLocaleString("en-GB")} homes…</>}
              </p>
            )}
            {!pending && total > 0 && results.length === 0 && (
              <p className={s.empty}>Nothing matches all of that. <button className={s.linkBtn} onClick={() => setF(EMPTY)}>Clear the filters</button></p>
            )}

            {view === "map" && !pending && results.length > 0 && <MapView items={results} onPick={pickFromMap} />}
            {view === "map" && results.length > 0 && <ReserveViewingCard place={rvPlace} count={rvCount} />}

            {view === "list" && curated && (
              <>
                <section className={s.selGroup} id="selection" aria-labelledby="sel-h">
                  <header className={s.groupHead}>
                    <p className={s.eyebrow}>★ Luxor Rising Selection</p>
                    <h2 id="sel-h" className={s.groupT}>The ten we would see first</h2>
                    <p className={s.groupLede}>From our Top 100 by Value Score, the ten with photos at the source, sound data and one per compound. <button type="button" className={s.linkBtn} onClick={openRank}>How we rank homes</button></p>
                  </header>
                  <ol className={s.list}>
                    {selList.map((l) => (
                      <Card key={l.id} l={l} open={open === l.id} onOpen={() => setOpen(open === l.id ? null : l.id)} saved={saved.includes(l.id)} onSave={() => toggleSave(l.id)} />
                    ))}
                    <ScoutCard />
                  </ol>
                </section>

                <section className={s.topGroup} aria-labelledby="top-h">
                  <header className={s.groupHead}>
                    <p className={s.eyebrow}>Top 100</p>
                    <h2 id="top-h" className={s.groupT}>The rest of our Top 100</h2>
                    <p className={s.groupLede}>Ranked by Luxor Rising Value Score, highest first, calculated the same way for every home. <button type="button" className={s.linkBtn} onClick={openRank}>How we rank homes</button>. Filter or sort to search all {total.toLocaleString("en-GB")} homes.</p>
                  </header>
                  <ol className={s.list}>
                    {topRest.slice(0, limit).map((l) => (
                      <Card key={l.id} l={l} open={open === l.id} onOpen={() => setOpen(open === l.id ? null : l.id)} saved={saved.includes(l.id)} onSave={() => toggleSave(l.id)} />
                    ))}
                  </ol>
                  {topRest.length > limit && <button className={s.more} onClick={() => setLimit((n) => n + 24)}>Show {Math.min(24, topRest.length - limit)} more of the Top 100</button>}
                  <button className={s.allBtn} onClick={() => { setShowAll(true); setLimit(50); setOpen(null); setTimeout(() => document.getElementById("all-h")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }}>See all {total.toLocaleString("en-GB")} homes →</button>
                  <ReserveViewingCard />
                </section>
              </>
            )}
            {view === "list" && !curated && (
              <header className={s.groupHead} id="all-h">
                <p className={s.eyebrow}>{showAll && activeCount === 0 ? "Every home we score" : "Your search"}</p>
                <h2 className={s.groupT}>{showAll && activeCount === 0 ? `All ${total.toLocaleString("en-GB")} homes` : `${results.length.toLocaleString("en-GB")} homes match`}</h2>
                <p className={s.groupLede}>Our Top 100 in full; every other home in one line, with the link to its page.</p>
              </header>
            )}
            {view === "list" && !curated && !pending && <ol className={s.list}>
              {listed.slice(0, limit).map((l, i, shown) => (
                <Fragment key={l.id}>
                  {(ranks[l.id] ?? 1e9) <= 100 ? (
                    <Card l={l} open={open === l.id} onOpen={() => setOpen(open === l.id ? null : l.id)} saved={saved.includes(l.id)} onSave={() => toggleSave(l.id)} />
                  ) : (
                    <Row l={l} rank={ranks[l.id]} score={sheets.get(l.id)?.overall ?? null} saved={saved.includes(l.id)} onSave={() => toggleSave(l.id)} />
                  )}
                  {((i + 1) % 50 === 0 || i === shown.length - 1) && <ReserveViewingCard asItem compact place={rvPlace} count={rvCount} />}
                </Fragment>
              ))}
            </ol>}
            {view === "list" && !curated && results.length > limit && (
              <button className={s.more} onClick={() => setLimit((n) => n + 50)}>Show {Math.min(50, results.length - limit)} more · {limit.toLocaleString("en-GB")} of {results.length.toLocaleString("en-GB")} shown</button>
            )}
            {view === "list" && showAll && activeCount === 0 && <button className={s.allBtn} onClick={() => { setShowAll(false); setLimit(24); document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }); }}>← Back to our Top 100</button>}
          </div>
        </div>
      </section>

      {/* ===== Why Hurghada, why Luxor ===== */}
      <section className={s.why} id="why">
        <div className={s.secHead}>
          <p className={s.eyebrow}>Why buy property in Egypt</p>
          <h2 className={s.h2}>Why the Red Sea, why Luxor and Aswan</h2>
          <p className={s.secLede}>People have travelled here for thousands of years: to the temples of Thebes, the winter sun of Aswan, and now the reefs of the Red Sea. Each place suits a different buyer.</p>
        </div>
        <div className={s.whyGrid}>
          {PLACES.map((p) => (
            <article key={p.id} className={s.whyCard}>
              <div className={s.whyPic} style={{ backgroundImage: `url('${encodeURI(p.photo)}')` }}>
                <span className={s.thumbNote}>{p.photoCredit}</span>
              </div>
              <div className={s.whyBody}>
                <p className={s.cardArea}>{p.line}</p>
                <h3 className={s.whyT}>{p.name}{p.id === "luxor" || p.id === "aswan" ? ", Egypt" : ""}</h3>
                <p>{p.story}</p>
                <ul className={s.whyNums}>
                  {p.numbers.map((n) => (
                    <li key={n.text}><b>{n.big}</b><a href={n.url} target="_blank" rel="noopener noreferrer nofollow">{n.text} ↗</a></li>
                  ))}
                </ul>
                <p className={s.whyWatch}><b>Worth knowing:</b> {p.watch}</p>
                {p.listings === "search" && <a className={s.textLink} href="#results">Homes for sale in Hurghada →</a>}
                {p.listings === "project" && <a className={s.textLink} href={`${PROPERTY_BASE}/villa-sitamun`}>Our project in Luxor →</a>}
                {p.listings === "guide" && <a className={s.textLink} href="#invest">Investment notes ↓</a>}
                <a className={s.pgMore} href={`#guide-${p.id}`}>More about {p.name}: prices, life, what to watch ↓</a>
              </div>
            </article>
          ))}
        </div>
        <PlaceGuidePanel places={PLACES.map((p) => ({ id: p.id, name: p.name }))} />
        <LifeThere />
        <div className={s.whyChart}>
          <div className={s.secHead}>
            <p className={s.eyebrow}>Twenty years of prices</p>
            <h3 className={s.h3}>How prices moved, place by place</h3>
            <p className={s.secLede}>Read it like a share chart: pick a place and a period, see the change and the yearly rate, add the rent a holiday let would have paid, and switch on our scenarios forward. Marsa Alam, Luxor and Aswan have no price history we could trust, so they show today's level and our scenarios only.</p>
          </div>
          <div className={s.panel}>
            <PriceHistory series={chartSeries} />
          </div>
          <div className={s.chgTableWrap}>
            <table className={s.chgTable}>
              <caption>Price per m² in euros: change by place, and our middle scenario</caption>
              <thead><tr><th scope="col">Place</th><th scope="col">Period</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Change</th><th scope="col">A year</th><th scope="col">Rent, net a year</th><th scope="col">Middle, in 5 yr</th></tr></thead>
              <tbody>
                {chartSeries.map((c) => {
                  const ps = [...c.points].sort((a, b) => a.year - b.year);
                  const a = ps[0], b = ps[ps.length - 1];
                  const t = trendOf(ps);
                  const ch = b.eurM2 / a.eurM2 - 1;
                  // Marsa Alam, Luxor, Aswan: one point today, no reliable series.
                  if (!t || ps.length < 2) return (
                    <tr key={c.id}>
                      <th scope="row">{c.name}</th>
                      <td>{b.year}</td>
                      <td colSpan={4}>{eur(b.eurM2)} today · no reliable price series</td>
                      <td>{(c.rentYield * 100).toFixed(1)} %</td>
                      <td>{eur(b.eurM2 * (1 + c.outlook.base) ** 5)}</td>
                    </tr>
                  );
                  return (
                    <tr key={c.id}>
                      <th scope="row">{c.name}</th>
                      <td>{a.year}–{b.year}</td>
                      <td>{eur(a.eurM2)}</td>
                      <td>{eur(b.eurM2)}</td>
                      <td className={ch >= 0 ? s.scUpT : s.scDownT}>{ch >= 0 ? "▲ +" : "▼ −"}{Math.abs(Math.round(ch * 100))} %</td>
                      <td>{t.rate >= 0 ? "+" : "−"}{Math.abs(t.rate * 100).toFixed(1)} %</td>
                      <td>{(c.rentYield * 100).toFixed(1)} %</td>
                      <td>{eur(b.eurM2 * (1 + c.outlook.base) ** 5)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className={s.note}>Town figures are agency and crowd quotes with mixed definitions; El Gouna and Makadi Heights are a developer&apos;s audited averages for new homes. Rent is the middle net holiday-let return in our listings for that place. Each point&apos;s source is under the chart.</p>
        </div>
      </section>

      {/* ===== Investment potential ===== */}
      <section className={s.inv} id="invest">
        <div className={s.secHead}>
          <p className={s.eyebrow}>Investment potential</p>
          <h2 className={s.h2}>Where prices could go, and what could go wrong</h2>
          <p className={s.secLede}>Egypt publishes no official house-price index, so we start from the twenty years of prices above, add what is planned, and run three scenarios plus "if the past repeats". In euros, because that is what you would spend and get back.</p>
        </div>
        <div className={s.invGrid}>
          <div className={s.panel}>
            <h3 className={s.panelT}>Where prices stand now</h3>
            <p>{COAST_NOW}</p>
            <p className={s.note}>The place-by-place chart is just above, under Why the Red Sea, why Luxor and Aswan. <a href="#why">See the chart ↑</a></p>
          </div>
          <div className={s.panel}>
            <h3 className={s.panelT}>What is coming</h3>
            <ul className={s.invList}>
              {OUTLOOK.map((o) => (
                <li key={o.big + o.src} className={o.tone === "up" ? s.invUp : s.invWatch}>
                  <b>{o.big}</b>
                  <span>{o.text} <a href={o.url} target="_blank" rel="noopener noreferrer nofollow">{o.src} ↗</a></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={s.panel}>
          <ValueSlider
            title="A €100,000 home: 3, 5, 10 or 20 years on"
            editable
            priceEur={100000}
            buyCosts={6200}
            rentNet={3500}
            growth={{ low: -0.02, base: 0.02, high: 0.06, scope: "typical Red Sea home" }}
            trend={(() => { const t = trendOf(COAST_HISTORY, 12); return t ? { ...t, name: "Hurghada town" } : null; })()}
          />
        </div>
        <div className={s.invGrid}>
          <div className={s.panel}>
            <h3 className={s.panelT}>What drives demand</h3>
            <ul className={s.methodList}>
              <li><strong>Visitors keep coming.</strong> 19 million tourists in 2025 and a target of 30 million by 2031; Red Sea hotels about 70 % full in 2026.</li>
              <li><strong>Winter sun, close to Europe.</strong> About 3,500 hours of sun a year in Hurghada, a sea of 22 °C in January, four hours from Vienna.</li>
              <li><strong>A life for a fraction of the cost.</strong> Rents and meals cost a fraction of Bratislava or Vienna (Numbeo, small samples).</li>
              <li><strong>Residency with the purchase.</strong> About USD 50k, 100k and 200k purchases, paid in foreign currency, link to 1, 3 and 5 years of residency, but only once the home is registered: off-plan homes and homes held under a court &ldquo;signature validity&rdquo; judgment don&apos;t count until then (Decree 977 of 2023; sources differ, check with a lawyer).</li>
            </ul>
          </div>
          <div className={s.panel}>
            <h3 className={s.panelT}>What can go wrong</h3>
            <ul className={s.flags}>
              <li className={s.f_watch}>The pound: it fell about 60 % in March 2024. Homes priced in pounds lose euro value when it falls.</li>
              <li className={s.f_watch}>Holiday flats fill about a third of nights, not hotel levels. Net returns are usually 2–5 %, not the 8–14 % in brochures.</li>
              <li className={s.f_risk}>Off-plan delays of years are common. Pay in stages and only against what is built.</li>
              <li className={s.f_watch}>Resale takes time, and there are no public sold prices to argue with.</li>
              <li className={s.f_info}>Foreigners may own up to two homes (Law 230 of 1996); title registration is slow. Use your own lawyer.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ===== The coast in numbers ===== */}
      {areaStats.length > 0 && (
        <section className={s.areas}>
          <div className={s.secHead}>
            <p className={s.eyebrow}>The coast in numbers</p>
            <h2 className={s.h2}>What a square metre asks, area by area</h2>
            <p className={s.secLede}>Apartments only, asking prices in euros. The line is the range we found, the mark is the middle listing; beside it, the middle holiday-let return and our middle scenario a year. Open a place for rent income, prices in 5 and 10 years, what is being built, and the good and bad.</p>
          </div>
          <div className={s.areaTable}>
            {areaStats.map((a) => {
              const pack = extras.areas[a.name];
              const ins = INSIGHTS[a.name];
              const nm = agg.areaNums[a.name];
              const oc = ins?.outlook ?? seriesForArea(a.name).outlook;
              return (
                <details key={a.name} className={s.areaItem}>
                  <summary className={s.areaRow}>
                    <span className={s.areaName}>{a.name}<span className={s.areaChev}>›</span><small>{a.note}</small></span>
                    <span className={s.areaBar}>
                      {a.lo != null && a.hi != null && (
                        <>
                          <span className={s.areaSpan} style={{ left: `${(a.lo / maxMed) * 100}%`, width: `${Math.max(1, ((a.hi - a.lo) / maxMed) * 100)}%` }} />
                          <span className={s.areaMed} style={{ left: `${(a.med! / maxMed) * 100}%` }} />
                        </>
                      )}
                    </span>
                    <span className={s.areaVal}>{a.med ? `${eur(a.med)}/m²` : "–"}<small>{a.n} listing{a.n === 1 ? "" : "s"}{nm.medYield != null ? ` · rent est. ${pct(Math.max(0, nm.medYield))}` : ""} · {oc.base >= 0 ? "+" : "−"}{Math.abs(Math.round(oc.base * 100))} %/yr</small></span>
                  </summary>
                  <div className={s.areaMore}>
                    <div>
                      <h4>In short</h4>
                      <p>{ins?.verdict ?? pack?.character}</p>
                      {ins?.pipeline?.length ? (<><h4 className={s.mtS}>Being built</h4><p>{ins.pipeline.slice(0, 2).map((x) => x.t).join(" · ")}</p></>) : null}
                      <h4 className={s.mtS}>Good</h4>
                      <p>{[...(ins?.strengths ?? []), ...(pack?.highlights ?? [])].slice(0, 3).join(" · ")}</p>
                      <h4 className={s.mtS}>Watch</h4>
                      <p>{[...(ins?.weaknesses ?? []), ...(pack?.downsides ?? [])].slice(0, 2).join(" · ")}</p>
                      {ins?.now.text && <><h4 className={s.mtS}>Price now</h4><p>{ins.now.text}</p></>}
                    </div>
                    <div>
                      <dl className={s.areaNums}>
                        <div><dt>Flat, middle €/m²</dt><dd>{nm.medM2 ? eur(nm.medM2) : "–"}</dd></div>
                        <div><dt>Middle in 5 yr</dt><dd>{nm.medM2 ? eur(nm.medM2 * (1 + oc.base) ** 5) : "–"}</dd></div>
                        <div><dt>Middle in 10 yr</dt><dd>{nm.medM2 ? eur(nm.medM2 * (1 + oc.base) ** 10) : "–"}</dd></div>
                        <div><dt>Rent a year, gross, est.</dt><dd>{nm.medGross ? eur(nm.medGross) : "–"}</dd></div>
                        <div><dt>After costs, est.</dt><dd>{nm.medNet != null ? eur(Math.max(0, nm.medNet)) : "–"}</dd></div>
                        <div><dt>Net return, est.</dt><dd>{nm.medYield != null ? pct(Math.max(0, nm.medYield)) : "–"}</dd></div>
                        <div><dt>Nights booked</dt><dd>{nm.medOcc != null ? `${Math.round(nm.medOcc * 100)} %` : "–"}</dd></div>
                        <div><dt>In our Top 100</dt><dd>{nm.top100}</dd></div>
                        <div><dt>Airport</dt><dd>{pack ? `${pack.airportMin} min` : "–"}</dd></div>
                      </dl>
                      <p className={s.note}>Rent: the middle flat here let to holiday guests{nm.medAdr ? ` at about ${eur(nm.medAdr)} a night` : ""}, after 30 % running costs and the compound fee (AirROI data, scaled). Forward: our scenarios {Math.round(oc.low * 100)} % / {Math.round(oc.base * 100)} % / {Math.round(oc.high * 100)} % a year in euros; the middle one is shown. Not a forecast.</p>
                      <div className={s.areaCta}>
                        <button className={s.linkBtn} onClick={() => { setF({ ...EMPTY, areas: [a.name] }); document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }); }}>Show {a.n} homes</button>
                        {pack && <a className={s.textLink} href={`${PROPERTY_BASE}/area/${pack.slug}`}>Full analysis of {a.name} →</a>}
                      </div>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      )}

      {/* ===== FAQ ===== */}
      <BuyerFaq numbers={faq} />

      {/* ===== Method ===== */}
      <section className={s.method}>
        <div className={s.methodGrid}>
          <div>
            <p className={s.eyebrow}>How we read the numbers</p>
            <h2 className={s.h2}>Fewer listings, more truth</h2>
          </div>
          <ul className={s.methodList}>
            <li><strong>A personal shortlist from public listings.</strong> Price, size, rooms, area and compound, each with a link to where it was published. {SHORTLIST_NOTE}</li>
            <li><strong>Every picture says what it is.</strong> &ldquo;Area photo&rdquo; shows the neighbourhood, not the home (ours or Wikimedia Commons, credited); maps, satellite and Street View are Google embeds. The home&apos;s own photos are on the agency&apos;s listing, linked from each home. Our Luxor project is shown in concept visualisations made with AI, labelled as such.</li>
            <li><strong>Euros at today&apos;s rate.</strong> Every price is converted at the day&apos;s mid-market rate{fx.asOf ? ` (${fx.asOf.slice(5, 16)})` : ""}, so a listing in pounds, dollars or crowns compares fairly.</li>
            <li><strong>Asking, not sold.</strong> Egypt publishes no sold prices. Our area level is the middle asking price per m² of comparable listings, shown with how many we found.</li>
            <li><strong>Holiday-let returns from measured data.</strong> AirROI&apos;s Hurghada data (1,470 listings, 12 months to Oct 2026): 35.9 % of nights booked, a typical one-bedroom earning about EGP 135k a year, the average listing EGP 291k. Scaled by size and view, then 30 % running costs and the compound fee come off.</li>
            <li><strong>A score you can take apart.</strong> The Luxor Rising Value Score mixes ten readings; each one shows how it is worked out and from what data. Beside it sits an estimated investment potential, kept out of the score. When we don&apos;t know, it counts against the home.</li>
          </ul>
        </div>
      </section>

      {/* ===== Shortlist bar + compare ===== */}
      {saved.length > 0 && (
        <div className={s.saveBar}>
          <span><strong>{saved.length}</strong> on your shortlist</span>
          <button className={s.saveBtn} onClick={() => setCompare(true)}>Compare side by side</button>
        </div>
      )}
      {compare && <Compare items={savedListings} onClose={() => setCompare(false)} onRemove={toggleSave} />}
      <ViewingBar />
    </div>
    </X.Provider>
  );
}

/** Our own project, the same size as a listing card, set apart only by the dark colour. Not scored: we don't rate our own homes. */
// The dark card in the list goes straight to booking: our concierge picks the
// homes worth seeing (listed and off-market) and fills the day with the best
// of Luxor, Aswan and the coast, so the guest lives the place before deciding.
const SCOUT_SHOTS = [
  { file: "/images/rooftop-terrace-sunrise-sea_IMG_20251003_064411.jpg", t: "Sunrise from a Hurghada rooftop" },
  { file: "/images/luxor-hills-night-rooftop-view_IMG_20251008_224422.jpg", t: "The Theban hills from a Luxor roof" },
  { file: "/images/desert-highway-mountains-dashboard_IMG_20251008_094256.jpg", t: "On the road between the coast and Luxor" },
];
// Where every "book a viewing" button lands: the same checkout as experiences.
const VIEW_CHECKOUT = "/concierge-day/reserve";
// "Life there": how a week feels on the sea, in Luxor and in Aswan, with our
// own experiences as the way to try it, and a straight route to a viewing trip.
function LifeThere() {
  // Filmic: three full-height scenes, each one place's day told like subtitles
  // over our own footage; a scene widens on hover. Times are a typical day.
  const TIMES: Record<string, string[]> = {"sea":["06:30","13:00","19:30"],"luxor":["05:45","12:00","18:00"],"aswan":["07:00","13:30","17:30"]};
  const [on, setOn] = useState<string>(LIFE.places[1]?.id ?? "");
  return (
    <div className={s.life} id="life">
      <div className={s.lifeIn}>
        <div className={s.lifeHead}>
          <p className={s.lifeEye}>{LIFE.eyebrow}</p>
          <h3 className={s.lifeH}>{LIFE.t}</h3>
          <p className={s.lifeLede}>{LIFE.lede}</p>
          <a className={s.lifeStat} href={LIFE.visitors.url} target="_blank" rel="noopener noreferrer nofollow"><b>{LIFE.visitors.big}</b> {LIFE.visitors.text} ↗</a>
        </div>
        <div className={s.lifeReel}>
          {LIFE.places.map((p) => (
            <article key={p.id} className={`${s.lifeScene} ${on === p.id ? s.lifeSceneOn : ""}`} onMouseEnter={() => setOn(p.id)} onFocus={() => setOn(p.id)} tabIndex={0}>
              {p.media.video ? (
                <video className={s.lifeMedia} src={p.media.video} poster={p.media.img} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
              ) : (
                <span className={`${s.lifeMedia} ${s.lifeKen}`} style={{ backgroundImage: `url('${p.media.img}')` }} aria-hidden="true" />
              )}
              <span className={s.lifeShade} aria-hidden="true" />
              <span className={s.lifeCredit}>{p.media.credit}</span>
              <div className={s.lifeText}>
                <p className={s.lifeWhere}>{p.where}</p>
                <h4 className={s.lifeT}>{p.name}</h4>
                <ol className={s.lifeDay}>
                  {p.rhythm.map(([k, v], i) => (
                    <li key={k}><time>{TIMES[p.id]?.[i] ?? ""}</time><span><b>{k}.</b> {v}</span></li>
                  ))}
                </ol>
                <ul className={s.lifePicks}>
                  {p.picks.map((x) => <li key={x.slug}><a href={`/experiences/${x.slug}`}>{x.t} →</a></li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <ul className={s.lifeNotes}>
          {LIFE.everyday.map(([k, v]) => <li key={k}><b>{k}</b><span>{v}</span></li>)}
        </ul>
        <div className={s.lifeCta}>
          <p>See the homes in the morning, live the place in the afternoon: your concierge plans both.</p>
          <a className="btn btn-primary" href={VIEW_CHECKOUT}>Reserve a viewing trip →</a>
        </div>
      </div>
    </div>
  );
}

// Buyer FAQ: topics to filter by, a search box, open/close all. Every answer
// stays in the page (hidden, not removed) so search engines read all of it.
function BuyerFaq({ numbers }: { numbers: [string, string][] }) {
  type G = { id: string; title: string; blurb?: string; items: { q: string; a: string; src?: { name: string; url: string }[]; check?: boolean }[] };
  const groups: G[] = [
    ...(numbers.length ? [{ id: "numbers", title: "Prices and returns", blurb: "Worked out from the homes on this page", items: numbers.map(([q, a]) => ({ q, a })) }] : []),
    ...BUYER_FAQ,
  ];
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const [topic, setTopic] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [allOpen, setAllOpen] = useState<boolean | null>(null);
  const [gen, setGen] = useState(0);
  const qn = query.trim().toLowerCase();
  const hit = (it: G["items"][number], g?: G) => !qn || (it.q + " " + it.a + " " + (g ? g.title + " " + (g.blurb ?? "") : "")).toLowerCase().includes(qn);
  const shown = groups.reduce((n, g) => n + ((topic === "all" || topic === g.id) ? g.items.filter((it) => hit(it, g)).length : 0), 0);
  const toggleAll = () => { setAllOpen((v) => !v); setGen((n) => n + 1); };
  return (
    <section className={s.faqSec} id="faq">
      <div className={s.secHead}>
        <p className={s.eyebrow}>Buying property in Egypt as a foreigner</p>
        <h2 className={s.h2}>Buying property in Egypt: {total} straight answers</h2>
        <p className={s.secLede}>The questions foreign buyers ask most, from the law to living there, answered in the first sentence, each with its source. Checked {FAQ_CHECKED}. Where the law is unclear we say so: ask an independent lawyer before you pay.</p>
      </div>
      <div className={s.faqBar}>
        <label className={s.faqSearch}>
          <span className={s.srOnly}>Search the questions</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${total} questions: residency, tax, Luxor…`} />
        </label>
        <button type="button" className={s.faqAll} onClick={toggleAll}>{allOpen ? "Close all" : "Open all"}</button>
      </div>
      <nav className={s.faqChips} aria-label="FAQ topics">
        <button type="button" className={topic === "all" ? s.faqChipOn : s.faqChip} onClick={() => setTopic("all")}>All topics <small>{total}</small></button>
        {groups.map((g) => (
          <button type="button" key={g.id} className={topic === g.id ? s.faqChipOn : s.faqChip} onClick={() => setTopic(g.id)}>{g.title} <small>{g.items.length}</small></button>
        ))}
      </nav>
      {qn && <p className={s.faqHits}>{shown} answer{shown === 1 ? "" : "s"} for &ldquo;{query.trim()}&rdquo;{shown === 0 ? ": try another word, or ask your concierge." : ""}</p>}
      <div className={s.faqGroups}>
        {groups.map((g) => {
          const items = g.items.filter((it) => hit(it, g));
          const hide = (topic !== "all" && topic !== g.id) || items.length === 0;
          return (
            <div key={g.id} className={s.faqGroup} id={`faq-${g.id}`} hidden={hide}>
              <div className={s.faqGroupHead}>
                <h3 className={s.faqGroupT}>{g.title}</h3>
                {g.blurb && <p className={s.faqBlurb}>{g.blurb} · {g.items.length} questions</p>}
              </div>
              <div className={s.faqList}>
                {g.items.map((it, i) => (
                  <details key={`${it.q}-${gen}`} className={s.faqItem} hidden={!hit(it, g)} open={allOpen ?? (!!qn || (g.id === groups[0].id && i < 2))}>
                    <summary><span>{it.q}</span><i aria-hidden="true" /></summary>
                    <div className={s.faqA}>
                      <p>{it.a}{it.check && <span className={s.faqCheck}> Sources differ or are not official: check with a lawyer.</span>}</p>
                      {it.src && it.src.length > 0 && <p className={s.faqSrc}>Source{it.src.length > 1 ? "s" : ""}: {it.src.map((x, j) => <span key={x.url}>{j ? " · " : ""}<a href={x.url} target="_blank" rel="noopener noreferrer nofollow">{x.name} ↗</a></span>)}</p>}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className={s.faqDisc}><Disclaimer /><div className={s.rmLine}>Agency or owner? <RemoveListing label="Ask us to remove a listing." /></div></div>
    </section>
  );
}

function ScoutCard() {
  const [ix, setIx] = useState(0);
  const shot = SCOUT_SHOTS[ix % SCOUT_SHOTS.length];
  const href = VIEW_CHECKOUT;
  return (
    <li className={`${s.card} ${s.cardDark}`} id="off-market">
      <div className={s.cardTop}>
        <div className={s.thumb} style={{ backgroundImage: `url('${shot.file}')` }} role="img" aria-label={shot.t}>
          <span className={s.thumbNote}>Real photo · Luxor Rising · {shot.t}</span>
          <span className={s.selBadge}>Concierge's choice</span>
          <button className={`${s.gal} ${s.galL}`} onClick={() => setIx((i) => (i + SCOUT_SHOTS.length - 1) % SCOUT_SHOTS.length)} aria-label="Previous picture">‹</button>
          <button className={`${s.gal} ${s.galR}`} onClick={() => setIx((i) => (i + 1) % SCOUT_SHOTS.length)} aria-label="Next picture">›</button>
          <span className={s.galN}>{(ix % SCOUT_SHOTS.length) + 1}/{SCOUT_SHOTS.length}</span>
        </div>
        <div className={s.cardBody}>
          <div className={s.cardHead}>
            <div>
              <p className={s.cardArea}>Luxor, Aswan, the Red Sea &amp; beyond · viewing trip</p>
              <h3 className={s.cardTitle}><a href={href}>Our pick of homes to see, and the life around them</a></h3>
            </div>
          </div>
          <div className={s.priceRow}>
            <span className={s.price}>From €330</span>
            <span className={s.m2}>a day · reserve now</span>
          </div>
          <p className={s.verdictRow}>
            <span className={s.vMid}>View &amp; live it</span>
            <span className={s.vNote}>See the homes worth seeing, then a day of what makes millions come to Egypt</span>
          </p>
          <dl className={s.keyFacts}>
            <div><dt>We pick</dt><dd>Homes to see</dd></div>
            <div><dt>Plus</dt><dd>Off-market</dd></div>
            <div><dt>Then live it</dt><dd>Experiences</dd></div>
            <div><dt>You pay for</dt><dd>The day</dd></div>
          </dl>
          <p className={s.readout}>Leave the choosing to us. Your concierge lines up the homes worth your time, including ones sold by word of mouth, books every viewing and fills the rest of the day with the best of Luxor, Aswan or the sea, so you feel the everyday life before you decide. Not tied to any seller. <b>Not scored:</b> off-market homes are not in the listings we read.</p>
          <div className={s.cardFoot}>
            <span className={s.grow} />
            <a className={s.viewBtn} href={href}>Reserve your viewing trip →</a>
          </div>
        </div>
      </div>
    </li>
  );
}

/** A home outside our Top 100: one line, the essentials and the link. */
function Row({ l, rank, score, saved, onSave }: { l: Listing; rank?: number; score: number | null; saved: boolean; onSave: () => void }) {
  return (
    <li className={s.row} id={`l-${l.id}`}>
      <span className={s.rowRank}>{rank ? `#${rank.toLocaleString("en-GB")}` : "–"}</span>
      <a className={s.rowT} href={listingHref(l)}>
        <b>{titleOf(l)}{l.sizeM2 ? `, ${l.sizeM2} m²` : ""}</b>
        <small>{areaKey(l)}{l.compound ? ` · ${l.compound}` : ""}</small>
      </a>
      <span className={s.rowP}>{eur(l.priceEur)}</span>
      <span className={s.rowM}>{l.eurM2 ? `${eur(l.eurM2)}/m²` : "–"}</span>
      <span className={s.rowS} title="Luxor Rising Value Score">{score ?? "–"}</span>
      <button className={saved ? s.heartOn : s.heart} onClick={onSave} aria-pressed={saved} aria-label={saved ? "Remove from shortlist" : "Add to shortlist"}>{saved ? "♥" : "♡"}</button>
      <a className={s.rowGo} href={listingHref(l)} aria-label={`Open ${titleOf(l)}`}>→</a>
    </li>
  );
}

function Card({ l, open, onOpen, saved, onSave }: { l: Listing; open: boolean; onOpen: () => void; saved: boolean; onSave: () => void }) {
  const x = useContext(X);
  const photos = x.media[l.id]?.photos ?? [];
  const rank = x.ranks?.[l.id];
  const inSel = x.sel?.has(l.id);
  const near = x.nearby[l.id];
  const area = x.areas[areaKey(l)];
  // No agency photos on the card: area photos (credited), the map pin and Street View.
  const vPos = positionOf(l, near);
  const vPhotos = photosFor(l.id, areaPool(areaKey(l), (area ?? x.areas["Hurghada"])?.photos ?? []), 3);
  const vLayout = useMediaParam();
  const img = vPhotos[0] ? { src: vPhotos[0].src } : imageOf(l, x);
  const g = gmaps(l, near);
  const dossier = photos.length > 0 || !!near;
  const stats = statsOf(l, near, photos.length > 0);
  const grade = gradeOf(stats);
  const inv = stats.find((x) => x.key === "invest");
  const b = l.bench;
  const lo = b ? Math.min(b.p25 * 0.6, l.eurM2 ?? b.p25) : 0;
  const hi = b ? Math.max(b.p75 * 1.4, l.eurM2 ?? b.p75) : 1;
  const pos = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const risk = l.flags.filter((x) => x.level !== "info").length;
  const total = l.costs.slice(0, 4).reduce((sum, c) => sum + (c.eur ?? 0), 0);
  const beachM = near?.beach?.m ?? l.distanceToBeachM;
  const extra = [
    l.bathrooms != null ? `${l.bathrooms} bath` : "",
    l.floor != null ? `Floor ${l.floor}${l.floorsTotal ? `/${l.floorsTotal}` : ""}` : "",
    l.view ? `${l.view[0].toUpperCase() + l.view.slice(1)} view` : "",
    l.furnished ? (l.furnished === "partly" ? "Partly furnished" : l.furnished[0].toUpperCase() + l.furnished.slice(1)) : "",
    l.residency > 0 ? `Residency ${l.residency} yr once registered` : "",
  ].filter(Boolean);
  const known = stats.filter((x) => x.value != null && x.key !== "data");
  const strong = known.filter((x) => x.value! >= 75).sort((p, q) => q.value! - p.value!).slice(0, 2).map((x) => x.label.toLowerCase());
  const weak = known.filter((x) => x.value! < 45).sort((p, q) => p.value! - q.value!).slice(0, 1).map((x) => x.label.toLowerCase());
  const ser = seriesForArea(areaKey(l));
  const summary = [strong.length ? `Strong: ${strong.join(", ")}.` : "", weak.length ? `Weak: ${weak[0]}.` : ""].filter(Boolean).join(" ") || "Middle of the road on most things.";

  return (
    <li className={`${s.card} ${open ? s.cardOpen : ""}`} id={`l-${l.id}`}>
      <div className={`${s.cardTop} ${s.splitTop}`}>
        <div className={`${s.thumb} ${s.splitThumb}`}>
          <SplitMedia photos={vPhotos} pos={vPos} street={streetOk(areaKey(l)) ? (vPos && svStreetAt(vPos) ? true : "sat") : false} title={titleOf(l)} layout={vLayout} />
          <a className={s.splitLink} href={listingHref(l)} aria-label={`Open ${titleOf(l)}`} />
          {inSel ? <span className={s.selBadge}>★ Selection</span> : rank && rank <= 100 ? <span className={s.dossier}>Top 100 · #{rank}</span> : dossier ? <span className={s.dossier}>Full dossier</span> : null}
          <span className={`${s.cardGrade} ${s.splitGrade}`}><Grade letter={grade.letter} overall={grade.overall} size="md" /></span>
          {risk > 0 && <span className={`${s.flagTag} ${s.splitFlag}`}>{risk} thing{risk > 1 ? "s" : ""} to check</span>}
        </div>
        <div className={s.cardBody}>
          <div className={s.cardHead}>
            <div>
              <p className={s.cardArea}>{areaKey(l)}{l.compound ? ` · ${l.compound}` : ""}</p>
              <h3 className={s.cardTitle}><a href={listingHref(l)}>{titleOf(l)}{l.sizeM2 ? `, ${l.sizeM2} m²` : ""}</a></h3>
            </div>
            <button className={saved ? s.heartOn : s.heart} onClick={onSave} aria-pressed={saved} aria-label={saved ? "Remove from shortlist" : "Add to shortlist"}>
              {saved ? "♥" : "♡"}
            </button>
          </div>

          <div className={s.priceRow}>
            <span className={s.price}>{eur(l.priceEur)}</span>
            {l.eurM2 && <span className={s.m2}>{eur(l.eurM2)}/m²</span>}
            {l.currency !== "EUR" && <span className={s.orig}>listed {l.currency} {Math.round(l.price).toLocaleString("en-GB")}</span>}
            {inv && (
              <span className={s.invTag} title={`Investment potential, estimated: ${inv.value}/100. ${inv.shown}. Not part of the Value Score, not advice.`}>
                <i>Investment</i> <b>{inv.value}</b><small>/100 est.</small>
              </span>
            )}
          </div>

          {b && l.eurM2 && l.delta != null && (
            <p className={s.verdictRow}>
              <span className={l.delta < -0.05 ? s.vGood : l.delta > 0.1 ? s.vWarn : s.vMid}>
                {Math.abs(l.delta) < 0.05 ? "About the usual price" : l.delta < 0 ? `${Math.round(-l.delta * 100)} % below nearby` : `${Math.round(l.delta * 100)} % above nearby`}
              </span>
              <span className={s.vNote}>Usual here {eur(b.median)}/m² · {b.n} similar listings</span>
            </p>
          )}

          <dl className={s.keyFacts}>
            <div><dt>Bedrooms</dt><dd>{l.type === "studio" || l.bedrooms === 0 ? "Studio" : l.bedrooms ?? "–"}</dd></div>
            <div><dt>To the beach</dt><dd>{beachM != null ? dist(beachM) : "–"}</dd></div>
            <div><dt>Status</dt><dd>{l.status === "ready" ? "Ready" : l.status === "off-plan" ? `Off-plan${l.deliveryYear ? ` ${l.deliveryYear}` : ""}` : l.status ? "Building" : "–"}</dd></div>
            <div title="Estimated: measured holiday-let data for the area, scaled to this home, after costs"><dt>Rent income, est.</dt><dd>{l.shortLet ? `~${pct(Math.max(0, l.shortLet.netYield[1]))}/yr` : "–"}</dd></div>
          </dl>
          {extra.length > 0 && <p className={s.subFacts}>{extra.join(" · ")}</p>}

          <p className={s.readout}>
            <span className={s.readoutG}>Value Score {grade.overall} · {grade.band}</span>{rank ? <span className={s.readoutR}>#{rank.toLocaleString("en-GB")} of {x.ranks ? Object.keys(x.ranks).length.toLocaleString("en-GB") : ""}</span> : null} {summary}
          </p>
          {/* Actions at the foot of the facts column; the picture fills the full card height beside them */}
          <div className={`${s.cardFoot} ${s.splitFoot}`}>
            <button className={s.linkBtn} onClick={onOpen} aria-expanded={open}>{open ? "Hide numbers" : "Numbers"}</button>
            <AddToViewing pick={{ id: l.id, title: `${titleOf(l)}, ${areaKey(l)}`, href: listingHref(l), area: areaKey(l), priceEur: l.priceEur, img: img.src }} size="sm" />
            <a className={s.viewBtn} href={listingHref(l)}>View home →</a>
          </div>
        </div>
      </div>

      {open && (
        <div className={s.detail}>
          <div className={s.dCol}>
            <h4>Price against the area</h4>
            {b && l.eurM2 ? (
              <>
                <p className={s.big}>{eur(l.eurM2)}<small>/m²</small></p>
                <p>Middle of {b.n} comparable listings ({b.scope}): <strong>{eur(b.median)}/m²</strong>. Half of them ask between {eur(b.p25)} and {eur(b.p75)}.</p>
                <p className={s.note}>Fair price for this size at the area level: <strong>{eur(b.median * (l.sizeM2 ?? 0))}</strong> (range {eur(b.p25 * (l.sizeM2 ?? 0))}–{eur(b.p75 * (l.sizeM2 ?? 0))}). Asking prices; sold prices are usually lower.</p>
              </>
            ) : (
              <p>Not enough comparable listings or no floor area, so we won&apos;t guess a fair price.</p>
            )}
          </div>

          <div className={s.dCol}>
            <h4>If you let it to holiday guests <small className={s.estTag}>Estimate</small></h4>
            {l.shortLet && (
              <table className={s.tbl}>
                <thead><tr><th /><th>Cautious</th><th>Middle</th><th>Strong</th></tr></thead>
                <tbody>
                  <tr><td>Nights booked</td>{l.shortLet.occ.map((o, i) => <td key={i}>{Math.round(o * 100)} %</td>)}</tr>
                  <tr><td>Income a year</td>{l.shortLet.grossEur.map((g, i) => <td key={i}>{k(g)}</td>)}</tr>
                  <tr><td>After costs</td>{l.shortLet.netEur.map((g, i) => <td key={i}>{k(Math.max(0, g))}</td>)}</tr>
                  <tr className={s.tblStrong}><td>Net return</td>{l.shortLet.netYield.map((y, i) => <td key={i}>{pct(Math.max(0, y))}</td>)}</tr>
                </tbody>
              </table>
            )}
            <p className={s.note}>About {eur(l.shortLet?.adrEur ?? 0)} a night. Source: {l.shortLet?.scope}. After 30 % for platform, management and cleaning, and the compound fee. Holiday lets need a licence under the new rules.</p>
          </div>

          <div className={s.dCol}>
            <h4>What you&apos;d really pay</h4>
            <ul className={s.costs}>
              {l.costs.map((c) => (
                <li key={c.label}><span>{c.label}<small>{c.note}</small></span><strong>{c.eur != null ? eur(c.eur) : "–"}</strong></li>
              ))}
              <li className={s.costTotal}><span>To get the keys</span><strong>{eur(total)}</strong></li>
            </ul>
          </div>

          <div className={s.dCol}>
            <h4>Before you sign</h4>
            <ul className={s.flags}>
              {l.flags.map((x) => <li key={x.text} className={s[`f_${x.level}`]}>{x.text}</li>)}
              <li className={s.f_info}>Foreigners may own up to two homes; pay from abroad in foreign currency through a licensed bank.</li>
              <li className={s.f_info}>Use your own lawyer, not the seller&apos;s. Ask for the registered title or the developer&apos;s land papers.</li>
            </ul>
            <h4 className={s.mt}>All stats</h4>
            <StatBars stats={stats} compact />
            {l.sources.length > 1 && <p className={s.note}>Also listed at: {l.sources.slice(1).map((x) => x.name).join(", ")}</p>}
          </div>

          <div className={s.dWide}>
            <h4>{ser.points.length < 2 ? `Prices in ${areaKey(l)} today` : `Prices in ${ser.area ? areaKey(l) : "Hurghada"} over the years`}</h4>
            <PriceHistory compact series={[{ id: ser.id, name: ser.name, points: ser.points, outlook: ser.outlook, rentYield: l.shortLet ? Math.max(0, l.shortLet.netYield[1]) : ser.rentYield, note: ser.area ? ser.note : `No price series for ${areaKey(l)} alone; this is Hurghada town. ${ser.note ?? ""}` }]} />
            {l.eurM2 && (
              <p className={s.note}>
                This home asks {eur(l.eurM2)}/m². On our middle scenario ({ser.outlook.base >= 0 ? "+" : "−"}{Math.abs(ser.outlook.base * 100).toFixed(0)} % a year in euros) it would be worth about <b>{eur(l.priceEur * (1 + ser.outlook.base) ** 5)}</b> in 5 years and <b>{eur(l.priceEur * (1 + ser.outlook.base) ** 10)}</b> in 10, before rent. <a href={listingHref(l)}>Full 3–20 year scenarios on the home page →</a>
              </p>
            )}
          </div>

          <div className={s.where}>
            <div className={s.whereMap}>
              <h4>Where it is</h4>
              {near || (l.lat && l.lng) ? (
                <MiniMap lat={near?.lat ?? l.lat!} lng={near?.lng ?? l.lng!} approx={near?.precision === "area"} z={near?.precision === "area" ? 14 : 15} />
              ) : area ? (
                <MiniMap lat={area.lat} lng={area.lng} approx z={14} />
              ) : null}
              <p className={s.note}>{near ? (near.precision === "listing" ? "Position from the listing." : near.precision === "compound" ? "Position of the compound." : "Area only: the listing gives no address.") : l.lat ? "Position from the listing, often the project or agency pin." : "Area only: the listing gives no address."}</p>
              <div className={s.gLinks}>
                <a href={g.map} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
                {g.street && <a href={g.street} target="_blank" rel="noopener noreferrer">Street View ↗</a>}
                <a href={g.airport} target="_blank" rel="noopener noreferrer">Drive from the airport ↗</a>
              </div>
              <ConciergePitch pick={{ id: l.id, title: `${titleOf(l)}, ${areaKey(l)}`, href: listingHref(l), area: areaKey(l), priceEur: l.priceEur, img: img.src }} />
            </div>
            {near && (
              <div>
                <h4>Around it</h4>
                <ul className={s.costs}>
                  {near.beach && <li><span>{regionOf(l.area).water === "nile" ? "The Nile" : <>Nearest beach{near.beach.name ? <small>{near.beach.name}</small> : null}</>}</span><strong>{dist(near.beach.m)}</strong></li>}
                  {near.supermarket && <li><span>Supermarket{near.supermarket.name ? <small>{near.supermarket.name}</small> : null}</span><strong>{dist(near.supermarket.m)}</strong></li>}
                  {near.pharmacy && <li><span>Pharmacy</span><strong>{dist(near.pharmacy.m)}</strong></li>}
                  {near.hospital && <li><span>Hospital or clinic{near.hospital.name ? <small>{near.hospital.name}</small> : null}</span><strong>{dist(near.hospital.m)}</strong></li>}
                  <li><span>Restaurants and cafés within 600 m</span><strong>{near.eatsWithin600m}</strong></li>
                  <li><span>{regionOf(l.area).airport.name.replace(/ \(.*\)$/, "")}</span><strong>{near.airportKm.toFixed(1)} km</strong></li>
                  <li><span>{regionOf(l.area).key === "hurghada" ? "Hurghada Marina" : regionOf(l.area).key === "marsa-alam" ? "Port Ghalib marina" : `${regionOf(l.area).name} Corniche`}</span><strong>{near.marinaKm.toFixed(1)} km</strong></li>
                </ul>
                <p className={s.note}>Straight-line distances from OpenStreetMap.</p>
              </div>
            )}
            {area && (
              <div className={s.areaCard}>
                <h4>{areaKey(l)}</h4>
                {area.photos.length > 0 && (
                  <div className={s.areaPhotos}>
                    {area.photos.slice(0, near ? 3 : 1).map((p) => (
                      <a key={p.file} href={p.pageUrl} target="_blank" rel="noopener noreferrer" title={`${p.author}, ${p.license}`} style={{ backgroundImage: `url('${encodeURI(p.file)}')` }} />
                    ))}
                  </div>
                )}
                <p>{area.character}</p>
                {near && area.highlights?.length > 0 && <p className={s.note}><strong>Around here:</strong> {area.highlights.join(" · ")}</p>}
                {near && area.downsides?.length > 0 && <p className={s.note}><strong>Worth knowing:</strong> {area.downsides.join(" · ")}</p>}
                <p className={s.note}>About {area.airportMin} min from the airport. Photos: Wikimedia Commons{area.photos[0] ? `, ${area.photos[0].author} (${area.photos[0].license})` : ""}.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

function Compare({ items, onClose, onRemove }: { items: Listing[]; onClose: () => void; onRemove: (id: string) => void }) {
  const x = useContext(X);
  const rows: [string, (l: Listing) => React.ReactNode][] = [
    ["Area", (l) => `${l.area}${l.compound ? ` · ${l.compound}` : ""}`],
    ["Price", (l) => <strong>{eur(l.priceEur)}</strong>],
    ["€ per m²", (l) => (l.eurM2 ? eur(l.eurM2) : "–")],
    ["Against the area", (l) => (l.delta != null ? <span className={l.delta < 0 ? s.good : s.warn}>{l.delta < 0 ? "−" : "+"}{Math.round(Math.abs(l.delta) * 100)} %</span> : "–")],
    ["Size", (l) => (l.sizeM2 ? `${l.sizeM2} m²` : "–")],
    ["Bedrooms", (l) => (l.bedrooms === 0 ? "Studio" : l.bedrooms ?? "–")],
    ["To the beach", (l) => (l.distanceToBeachM != null ? `${l.distanceToBeachM} m` : "–")],
    ["View", (l) => l.view ?? "–"],
    ["Status", (l) => l.status ?? "–"],
    ["Holiday let, net", (l) => (l.shortLet ? pct(Math.max(0, l.shortLet.netYield[1])) : "–")],
    ["Residency", (l) => (l.residency ? `${l.residency} years` : "–")],
    ["Things to check", (l) => l.flags.filter((x) => x.level !== "info").length],
    ["Area prices, past", (l) => { const c = seriesForArea(l.area); const t = trendOf(c.points); return t ? <span>{c.area ? c.name : "Hurghada town"} {t.from}–{t.to}: <span className={t.rate >= 0 ? s.scUpT : s.scDownT}>{t.rate >= 0 ? "+" : "−"}{Math.abs(t.rate * 100).toFixed(1)} %/yr</span></span> : "–"; }],
    ["Area scenarios", (l) => { const o = seriesForArea(l.area).outlook; return `${Math.round(o.low * 100)} / ${Math.round(o.base * 100)} / ${Math.round(o.high * 100)} % a year`; }],
    ["Worth in 5 yr, middle", (l) => eur(l.priceEur * (1 + seriesForArea(l.area).outlook.base) ** 5)],
    ["Worth in 10 yr + rent", (l) => { const r = seriesForArea(l.area).outlook.base; let rent = 0; for (let t = 0; t < 10; t++) rent += Math.max(0, l.shortLet?.netEur[1] ?? 0) * (1 + r) ** t; return eur(l.priceEur * (1 + r) ** 10 + rent); }],
    ["Value Score", (l) => <strong>{gradeOf(statsOf(l, x.nearby[l.id], (x.media[l.id]?.photos?.length ?? 0) > 0)).overall}</strong>],
  ];
  return (
    <div className={s.overlay} role="dialog" aria-modal="true" aria-label="Compare your shortlist" onClick={onClose}>
      <div className={s.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={s.sheetHead}>
          <div>
            <p className={s.eyebrow}>Your shortlist</p>
            <h2 className={s.h2}>Side by side</h2>
          </div>
          <button className={s.close} onClick={onClose} aria-label="Close">×</button>
        </div>
        {items.length === 0 ? (
          <p>Nothing saved yet.</p>
        ) : (
          <div className={s.cmpWrap}>
            <table className={s.cmp}>
              <thead>
                <tr>
                  <th />
                  {items.map((l) => (
                    <th key={l.id}>
                      <div className={s.cmpImg} style={{ backgroundImage: `url('${imageOf(l, x).src}')` }} />
                      {titleOf(l)}
                      <button className={s.cmpRemove} onClick={() => onRemove(l.id)}>Remove</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, fn]) => (
                  <tr key={label}><td>{label}</td>{items.map((l) => <td key={l.id}>{fn(l)}</td>)}</tr>
                ))}
                <tr><td>Listing</td>{items.map((l) => <td key={l.id}><a className={s.srcLink} href={l.sources[0]?.url} target="_blank" rel="noopener noreferrer nofollow">{l.sources[0]?.name} ↗</a></td>)}</tr>
              </tbody>
            </table>
          </div>
        )}
        <div className={s.trip}>
          <div>
            <h3 className={s.tripT}>See them in person, with someone on your side</h3>
            <p>{TRIP_PROMISE}</p>
            <Disclaimer short />
          </div>
          <a className="btn btn-primary" href={VIEW_CHECKOUT}>Plan a viewing trip</a>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import FilterChips from "@/components/FilterChips";
import chip from "@/components/FilterChips.module.css";
import ExperienceCard, { ExperienceCardProps } from "@/components/ExperienceCard";
import styles from "./ExperiencesClient.module.css";

type Item = ExperienceCardProps & { cat: string[]; loc?: string };

export type CmsExperienceItem = Pick<
  ExperienceCardProps,
  | "href"
  | "src"
  | "alt"
  | "title"
  | "place"
  | "hook"
  | "badge"
  | "scarcity"
  | "facts"
  | "priceValue"
  | "priceLabel"
  | "priceNote"
  | "ctaLabel"
  | "tiers"
  | "daySlug"
  | "dayName"
  | "dayLength"
> & { category?: string; location?: string; /** rank in "Featured", -1 if not featured */ featured?: number };

// Single experiences are now fully managed in Keystatic and injected via
// `cmsItems` — including The Crossing and Reality Hunting. Nothing is
// hard-coded here any more.
const SINGLE_DAY: Item[] = [];

const ENQUIRY: Item[] = [
  {
    cat: ["desert","signature"],
    href: "/experiences/thirty-days-in-the-desert",
    src: "/images/villas/luxor-nile-terrace.jpg",
    alt: "A terrace over the Nile in Luxor, home for a month-long retreat",
    meta: "Signature · Luxor & the coast, Egypt",
    title: "Thirty Days in the Desert",
    hook: "A month in Egypt for the inner work: live in our apartments in Luxor and on the coast, venture into the desert, walk the temples at quiet hours — fully supported, connected when you choose, every day designed around why you came.",
    facts: [<><b>Up to 30</b> days</>, <><b>Luxor</b> & the coast</>, <><b>Fully</b> supported</>],
    badge: "Our hero journey",
    badgeVariant: "signature",
    priceLabel: "Investment",
    priceValue: "By application",
    ctaLabel: "Request an invitation",
    ctaVariant: "secondary",
  },
];

export const ALL_ITEMS = [...SINGLE_DAY, ...ENQUIRY];

const FILTERS = [
  { value: "all", label: "All" },
  { value: "temple", label: "Temples & tombs" },
  { value: "sky", label: "Sky & river" },
  { value: "desert", label: "Desert & wild" },
];

const LOCATIONS = [
  { value: "luxor", label: "Luxor" },
  { value: "aswan", label: "Aswan" },
  { value: "hurghada", label: "Hurghada" },
];

// Products are grouped by category so like sits with like — signature (our
// flagship) leads, then temples, river, desert.
const CAT_ORDER: Record<string, number> = { signature: 0, temple: 1, sky: 2, desert: 3 };
const catRank = (it: Item) => Math.min(...it.cat.map((c) => CAT_ORDER[c] ?? 99));
const isFeatured = (it: Item) => ((it as { featured?: number }).featured ?? -1) >= 0;

function matches(item: Item, filter: string, locs: Set<string>) {
  const catOk = filter === "all" || item.cat.includes(filter);
  return catOk && locs.has(item.loc ?? "luxor");
}

export default function ExperiencesClient({
  cmsItems = [],
  conciergeDayPrice = 330,
}: {
  cmsItems?: CmsExperienceItem[];
  conciergeDayPrice?: number;
}) {
  const [filter, setFilter] = useState("all");
  // Every destination on by default; you can toggle one off (never both).
  const [locs, setLocs] = useState<Set<string>>(() => new Set(["luxor", "aswan", "hurghada"]));
  const toggleLoc = (v: string) =>
    setLocs((prev) => {
      const next = new Set(prev);
      if (next.has(v)) {
        if (next.size > 1) next.delete(v);
      } else {
        next.add(v);
      }
      return next;
    });

  // Real, CMS-managed experiences are shown alongside the curated single-day
  // lineup — new entries created in Keystatic land here automatically. They
  // carry their real category + destination, and the whole list is sorted by
  // category so like sits with like.
  const singleDayWithCms = useMemo<Item[]>(
    () =>
      [
        ...cmsItems.map((item) => ({
          ...item,
          cat: [item.category || "temple"],
          loc: item.location || "luxor",
        })),
        ...SINGLE_DAY,
      ]
        // The featured Signature days lead in their own section above; here they come last.
        .sort((a, b) => Number(isFeatured(a)) - Number(isFeatured(b)) || catRank(a) - catRank(b)),
    [cmsItems]
  );

  const visibleSingleDay = useMemo(
    () => singleDayWithCms.filter((i) => matches(i, filter, locs)),
    [singleDayWithCms, filter, locs]
  );
  const visibleFeatured = useMemo(
    () =>
      cmsItems
        .filter((i) => (i.featured ?? -1) >= 0)
        .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0))
        .map((item) => ({ ...item, cat: [item.category || "signature"], loc: item.location || "luxor" }))
        .filter((i) => matches(i, filter, locs)),
    [cmsItems, filter, locs]
  );
  const visibleEnquiry = useMemo(() => ENQUIRY.filter((i) => matches(i, filter, locs)), [filter, locs]);
  const totalShown = visibleSingleDay.length + visibleEnquiry.length;

  return (
    <>
      {/* The concierge day is the flagship: a full private day of several
          experiences, clearly priced — not a €0 "included" card. */}
      <Reveal className={styles.concierge}>
        <div className={styles.conciergeText}>
          <span className="eyebrow">Start here</span>
          <h2>The Concierge Day</h2>
          <p>
            The heart of Luxor Rising — one private day with <b>several experiences</b> woven into
            it. A signature temple at dawn like <b>Medinet Habu</b> or <b>Karnak</b> while the
            buses still queue, then the tombs, the river or the desert. One concierge handles
            every ticket, transfer and timing.
          </p>
          <div className={styles.conciergeMeta}>
            <span>
              <b>From €{conciergeDayPrice}</b> / day
            </span>
            <span>Private · 1–4 guests</span>
            <span>Several experiences, one day</span>
          </div>
          <Link href="/concierge-day" className="btn btn-primary">
            Design your day →
          </Link>
        </div>
        <div className={styles.journey} aria-hidden="true">
          {[
            { n: "karnak-at-dawn-hero", label: "Dawn temple" },
            { n: "valley-of-the-kings-hero", label: "The tombs" },
            { n: "balloon-hero", label: "The sky" },
            { n: "felucca-sunset-sail-hero", label: "The river" },
            { n: "private-desert-safari-hero", label: "The desert" },
          ].map((s, i) => (
            <div key={s.n} className={styles.jSeg}>
              <div className={styles.jSegImg}>
                <Image
                  src={`/images/experiences/${s.n}.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 720px) 40vw, 16vw"
                />
              </div>
              <div className={styles.jSegLabel}>
                <span className={styles.jNum}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.jName}>{s.label}</span>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <div className={styles.filtersWrap}>
        <div className={styles.filterBar}>
          <FilterChips options={FILTERS} active={filter} onChange={setFilter} ariaLabel="Filter by type" />
          <span className={styles.filterDivider} aria-hidden />
          <div className={chip.row} role="group" aria-label="Filter by destination">
            {LOCATIONS.map((l) => (
              <button
                key={l.value}
                type="button"
                className={`${chip.chip} ${locs.has(l.value) ? chip.on : ""}`}
                onClick={() => toggleLoc(l.value)}
                aria-pressed={locs.has(l.value)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.count}>
        {`Showing ${totalShown} experience${totalShown === 1 ? "" : "s"}`}
      </div>

      {visibleFeatured.length > 0 && (
        <Reveal className={styles.sec}>
          <div className={styles.secHead} id="signature" style={{ scrollMarginTop: "6rem" }}>
            <h2>Signature experiences</h2>
            <span className={styles.tag}>From €330 a day · private</span>
          </div>
          <p className={styles.secSub}>
            Whole days built around a feeling, not a list of places. Each one takes a whole private day, as an Adventure,
            Original or Signature day, and your concierge shapes it around you. 20% secures your date, with free
            cancellation until 48 hours before.
          </p>
          <div className={styles.grid}>
            {visibleFeatured.map((item) => (
              <ExperienceCard key={`featured-${item.title}`} {...item} />
            ))}
          </div>
        </Reveal>
      )}

      {visibleSingleDay.length > 0 && (
        <Reveal className={styles.sec}>
          <div className={styles.secHead}>
            <h2>The experiences</h2>
            <span className={styles.tag}>Private · from €330 a day</span>
          </div>
          <p className={styles.secSub}>
            Each one is a private experience, woven into one unhurried Luxor Rising day — insider access and
            everything arranged end to end. Tap <b>+</b> on what calls to you to add it to your day,
            then <Link href="/concierge-day">design the day around it</Link>.
          </p>
          <div className={styles.grid}>
            {visibleSingleDay.map((item) => (
              <ExperienceCard key={item.title} {...item} />
            ))}
          </div>
        </Reveal>
      )}

      {visibleEnquiry.length > 0 && (
        <Reveal className={styles.sec}>
          <div className={styles.secHead}>
            <h2>Long experiences</h2>
            <span className={styles.tag}>By invitation</span>
          </div>
          <p className={styles.secSub}>
            The rare, longer undertakings — measured in weeks, not hours. Nothing here is sold
            from a cart. We speak first, then build the whole journey around you.
          </p>
          <div className={styles.enqNote}>
            <b>Why this isn&apos;t a &quot;buy now&quot; button.</b> Anything at this scale is
            arranged personally — a private conversation, a written bespoke plan, and a contract —
            before a single thing is booked. Tell us what you have in mind and we&apos;ll come back
            within 24 hours.
          </div>
          <div className={styles.grid}>
            {visibleEnquiry.map((item) => (
              <ExperienceCard key={item.title} {...item} />
            ))}
          </div>
        </Reveal>
      )}

      {totalShown === 0 && (
        <p className="center muted" style={{ padding: "2rem 0" }}>
          No experiences match that filter yet — try another category.
        </p>
      )}
    </>
  );
}

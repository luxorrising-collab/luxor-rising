"use client";

// The reservation, one question per page, in the look of the original Design
// Your Day checkout: light pages to read, the dark checkout hero card (with
// the gifts, recap and total) beside each step, the day posters, square buttons,
// and the same "Here's what you've designed" screen before payment.
// Prices come from the same math the server charges (lib/pricing-math,
// lib/single-experience); checkout goes through the same /api/checkout.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMyDay } from "@/lib/my-day";
import { planDays, type DaySegment } from "@/lib/day-plan";
import {
  dayTotal,
  lightTotal,
  ORIGINAL_DAY_RATE,
  PHOTO_PRO,
  type GroupSupplementTier,
  type VolumeDiscountTier,
} from "@/lib/pricing-math";
import { isSiteVisit, isWholeSingle, singleDepths, singleTotal, type SingleTier } from "@/lib/single-experience";
import { euro, payModeAllowed, type PayMode } from "@/lib/payment-policy";
import PaymentChoice, { PaymentReassure, allowedPay, payCta, todayEur } from "@/components/PaymentChoice";
import AvailabilityDate from "@/components/AvailabilityDate";
import { DayBar, homesLabel, useHomes, viewingDays } from "@/components/MyDay";
import { iconFor, COMPARE_ROWS, type CompareRow } from "@/components/DayConfigurator";
import DepthCompare from "./DepthCompare";
import PromoBadge from "@/components/PromoBadge";
import { isPromoActive } from "@/lib/promo";
import { VIEW_CARD, VIEW_LEAD, VIEW_ROWS, viewIncluded, viewSegments } from "./viewing";
import ViewingScope from "./ViewingScope";
import { SIGNATURE_DAYS, SIGNATURE_DAY_HOLDS, SIGNATURE_FEEL, SIGNATURE_HOLD_NOTES, SIGNATURE_HOLDS_PER_DAY, signatureRank } from "@/lib/signature-days";
import { bookingPlan, viewingAfterLine } from "@/lib/booking-mode";
import ReservePromo, { PromoCorner } from "./ReservePromo";
import { GIFTS, giftsForDays } from "@/components/GiftMarks";
import {
  trackAddPaymentInfo,
  trackBeginCheckout,
  trackCheckoutCancel,
  trackCheckoutError,
  trackCheckoutStep,
  type AnalyticsItem,
  type CheckoutContext,
} from "@/lib/analytics";
import type { DepthKey, ReserveDepth } from "@/lib/reserve-depths";
import o from "@/components/DayConfigurator.module.css";
import s from "./ReserveFlow.module.css";
import c from "@/app/(site)/concierge-day/ConciergeDayPage.module.css";
import { GUEST_LABELS, BIG_GROUP_FROM } from "@/lib/group-size";
import TrustLine from "@/components/TrustLine";

export type { DepthKey, ReserveDepth };
export type ReserveExp = {
  slug: string;
  /** The real name of the place or experience ("Karnak at Dawn"). */
  name: string;
  /** The product's poetic title — shown first. */
  title: string;
  img: string;
  hook: string;
  low: "Adventure" | "Original" | "Signature";
  wholeDay: boolean;
  single: SingleTier | null;
  transfer: boolean;
  /** The live card's selling-point chips (icon + label). */
  features?: { icon: ReactNode; label: string }[];
  /** Where it happens ("Luxor, Egypt"). */
  where?: string;
  /** A whole day's own moments (Initiation to Power…), from its product page. */
  moments?: { title: string; note: string }[];
};
type Rules = {
  dayRate: number;
  lightDayRate: number;
  depositPercent: number;
  volumeDiscount: VolumeDiscountTier[];
  groupSupplement: GroupSupplementTier[];
};
type Quote = { quote: string; name: string; where?: string };

const RANK: Record<DepthKey, number> = { adventure: 0, original: 1, signature: 2 };
const TIER_KEY: Record<ReserveExp["low"], DepthKey> = { Adventure: "adventure", Original: "original", Signature: "signature" };
const SLUG_PREFIX: Record<DepthKey, string> = { adventure: "concierge-light", original: "concierge-original", signature: "concierge-day" };

// The four whole days built around a feeling. When none of them is in the day,
// the guest can still give the day one of their feelings.
const FEATURED = SIGNATURE_DAYS;
// The places each whole day already holds, from the day's own page: a guest
// who picks one of them as well sees it marked as part of that day.
const CONTAINS = SIGNATURE_DAY_HOLDS;
const FEELINGS = [
  { key: "", label: "Leave it to us" },
  { key: "Knowledge", label: "Knowledge" },
  { key: "Power", label: "Power" },
  { key: "Love", label: "Love" },
  { key: "Freedom", label: "Freedom" },
];
const DEPTH_TIER: Record<DepthKey, SingleTier> = { adventure: "Adventure", original: "Original", signature: "Signature" };

const STAYS = [
  { key: "luxor", label: "Luxor", coast: false },
  { key: "hurghada", label: "Hurghada", coast: true },
  { key: "gouna", label: "El Gouna", coast: true },
  { key: "makadi", label: "Makadi · Sahl Hasheesh · Soma Bay", coast: true },
  { key: "marsa-alam", label: "Marsa Alam", coast: true },
  { key: "aswan", label: "Aswan", coast: false },
  { key: "unsure", label: "Not sure yet", coast: false },
  { key: "hotel", label: "My hotel in Luxor", coast: false },
  { key: "boat", label: "A Nile cruise boat", coast: false },
] as const;
type StayKey = (typeof STAYS)[number]["key"];
// A day collects from anywhere; a single experience from the city it is in.
const DAY_STAYS = STAYS.filter((x) => !["hotel", "boat"].includes(x.key));
const SINGLE_STAYS = STAYS.filter((x) => ["hotel", "boat", "unsure"].includes(x.key));

const OCCASIONS = ["Just because", "Honeymoon", "Anniversary", "Birthday", "A proposal", "Something else"];
const GUESTS = GUEST_LABELS;

type StepKey = "depth" | "exp" | "guests" | "date" | "touches" | "review";
const STEP_LABEL: Record<StepKey, string> = {
  depth: "Your day",
  exp: "Your experience",
  guests: "Who's coming",
  date: "Your date",
  touches: "Finishing touches",
  review: "Your day, designed",
};

const noSub = () => () => {};

function longDate(iso: string) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export default function ReserveFlow({
  depths,
  exps,
  rules,
  initial,
  socialProof,
  whatsappNumber,
  quotes,
}: {
  depths: ReserveDepth[];
  exps: ReserveExp[];
  rules: Rules;
  initial: { depth?: DepthKey; single?: string; pick?: string; guests?: number };
  socialProof: string;
  whatsappNumber: string;
  quotes: Quote[];
}) {
  const myDay = useMyDay();
  const expBySlug = useMemo(() => new Map(exps.map((e) => [e.slug, e])), [exps]);

  // ── what's being reserved ──
  const [singleSlug, setSingleSlug] = useState<string | null>(initial.single ?? null);
  // What the guest arrives with, read once the basket is known: one experience
  // that can be booked alone becomes a single-experience reservation (the guest
  // can still make it a day); an empty basket puts the whole days first.
  // Latched, so adding a first experience while building a day never flips it.
  const hydrated = useSyncExternalStore(noSub, () => true, () => false);
  const [lone, setLone] = useState<string | null | undefined>(initial.single ? null : undefined);
  const [cameEmpty, setCameEmpty] = useState(false);
  const singleKey = singleSlug ?? lone ?? null;
  const single = singleKey ? expBySlug.get(singleKey) ?? null : null;
  const [depthSel, setDepth] = useState<DepthKey>(() => {
    // A single experience opens at its lowest depth, or the one asked for.
    if (initial.single) {
      const ok = singleDepths(initial.single).map((t) => TIER_KEY[t]);
      return initial.depth && ok.includes(initial.depth) ? initial.depth : (ok[0] ?? "adventure");
    }
    // A whole day built around a feeling (Initiation to Power…) is taken at any
    // depth: the one asked for, or Signature until the guest chooses.
    if (initial.pick && FEATURED.has(initial.pick)) return initial.depth ?? "signature";
    if (initial.depth) return initial.depth;
    const p = initial.pick ? expBySlug.get(initial.pick) : undefined;
    return p ? TIER_KEY[p.low] : "signature";
  });
  const basket = myDay.picks.filter((p) => expBySlug.has(p.slug));
  // Homes to view (the property search's list, in this browser): a viewing trip
  // goes through the same checkout, the viewings leading.
  const { homes, removeHome } = useHomes();
  // Who leads (lib/booking-mode): a whole Signature day (Reset Your Age…) in
  // the basket or the link leads, and the homes join the same order as the
  // day(s) after it; homes with no Signature day make a viewing trip.
  const bp = bookingPlan({
    homes: homes.length,
    picks: [...basket.map((p) => p.slug), ...(initial.pick ? [initial.pick] : [])],
  });
  // the viewings lead the trip (no Signature day in it)
  const viewing = !single && bp.lead === "viewing";
  // the viewings follow the Signature day, on the next day(s)
  const viewAfter = !single && bp.viewingAfter;
  const withHomes = viewing || viewAfter;
  const picks = basket;
  const homeDays = withHomes ? viewingDays(homes) : 0;
  // Firm rule for the depth: any Signature-only experience in the day (the
  // desert safari, Abu Simbel…; no longer the whole days built around a feeling),
  // from the link or already chosen, makes the trip Signature and skips the
  // depth step. Removing it from the selection opens the other depths again.
  const sigOnlyPicks = single ? [] : picks.filter((p) => expBySlug.get(p.slug)!.low === "Signature");
  const sigForced =
    !single && ((!!initial.pick && expBySlug.get(initial.pick)?.low === "Signature") || sigOnlyPicks.length > 0);
  const depth: DepthKey = sigForced ? "signature" : depthSel;
  // the picks that belong to this depth's day (anything above it is set aside)
  const tripPicks = single
    ? picks
    : picks.filter((p) => RANK[TIER_KEY[expBySlug.get(p.slug)!.low]] <= RANK[depth]);
  const [daysSel, setDays] = useState(1);
  const plan = planDays(tripPicks.map((p) => p.slug));
  // A whole Signature day (Initiation to Power…) is a day of its own: the trip
  // never holds fewer days than the whole days in it.
  const hasFeaturedPick = !single && tripPicks.some((p) => FEATURED.has(p.slug));
  const wholeDays = hasFeaturedPick ? plan.segments.filter((g) => g.whole).length : 0;
  // homes after a Signature day add their own day(s) after it
  const minDays = Math.min(5, Math.max(1, wholeDays + (viewAfter ? homeDays : 0)));
  const days = Math.max(daysSel, minDays);
  // the days of the experience itself, and which day(s) the viewing takes
  const viewDays = viewAfter ? Math.min(homeDays, Math.max(0, days - 1)) : 0;
  const expDays = days - viewDays;
  const viewDayLabel = viewDays > 1 ? `Days ${expDays + 1}–${days}` : `Day ${expDays + 1}`;
  // the days the picks and the viewings fill at an easy pace
  const fillDays = Math.min(5, (tripPicks.length ? plan.days : 0) + homeDays);
  // homes in the trip: open on the days they need (once; the guest can change it)
  const viewDaysSet = useRef(false);
  useEffect(() => {
    if (viewDaysSet.current || !withHomes) return;
    viewDaysSet.current = true;
    setDays((n) => Math.max(n, fillDays));
  }, [withHomes, fillDays]);
  // Days the guest picked by hand stay; days we set for them follow the basket
  // down when something is taken out, so the total never keeps removed items.
  const daysManual = useRef(false);
  const chooseDays = (n: number) => {
    daysManual.current = true;
    setDays(n);
  };
  useEffect(() => {
    if (daysManual.current) return;
    setDays((n) => (n > Math.max(1, fillDays) ? Math.max(1, fillDays) : n));
  }, [fillDays]);
  const [guests, setGuests] = useState(initial.guests ?? 2);
  const [feelOpen, setFeelOpen] = useState(false);
  // the other experiences, folded into the selection on the first page
  const [addOpen, setAddOpen] = useState(false);
  const [date, setDate] = useState("");
  const [dateErr, setDateErr] = useState(false);
  const [stay, setStay] = useState<StayKey | "">("");
  const [occasion, setOccasion] = useState("Just because");
  const [feeling, setFeeling] = useState("");
  const [photo, setPhoto] = useState(false);
  const [note, setNote] = useState("");
  const [payChoice, setPay] = useState<PayMode>("deposit");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // A card's pick arrives with the link: add it to the guest's day once.
  const addedPick = useRef(false);
  useEffect(() => {
    if (addedPick.current || !initial.pick) return;
    addedPick.current = true;
    const e = expBySlug.get(initial.pick);
    if (e && !myDay.has(e.slug)) myDay.add({ slug: e.slug, name: e.name });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A Signature-only pick in the day (the desert safari, Abu Simbel…, from the
  // link or already in the basket) makes it Signature: the depth step is skipped
  // and the flow opens on "who's coming". The whole days built around a feeling
  // (Initiation to Power…) are taken at any depth, so they no longer lock it.
  const sigLocked = sigForced;
  const steps: StepKey[] = single
    ? ["exp", "guests", "date", "touches", "review"]
    : ["depth", "guests", "date", "touches", "review"];
  // A depth chosen on the page, or a card's pick, opens on "who's coming". A
  // whole day built around a feeling, with no depth asked for, opens on the
  // choice of depth: the same day at Adventure, Original or Signature.
  const chooseFirst = !initial.single && !initial.depth && !!initial.pick && FEATURED.has(initial.pick);
  const opensOn = !initial.single && (initial.depth || initial.pick) && !chooseFirst ? 1 : 0;
  const [rawIdx, setStepIdx] = useState(opensOn);
  // the furthest step reached: every step up to it stays open in the rail
  const [maxIdx, setMaxIdx] = useState(opensOn);
  if (hydrated && lone === undefined) {
    const arrived = [...new Set([...picks.map((p) => p.slug), ...(initial.pick && expBySlug.has(initial.pick) ? [initial.pick] : [])])];
    const e = arrived.length === 1 ? expBySlug.get(arrived[0]) : undefined;
    const alone = e && e.single && !FEATURED.has(e.slug) && bp.lead !== "viewing" ? e : null;
    setLone(alone ? alone.slug : null);
    setCameEmpty(arrived.length === 0);
    if (alone) {
      const ok = singleDepths(alone.slug).map((x) => TIER_KEY[x]);
      setDepth(initial.depth && ok.includes(initial.depth) ? initial.depth : ok[0]);
      setStepIdx(0);
      setMaxIdx(0);
    }
  }
  const minIdx = sigLocked ? 1 : 0;
  const stepIdx = Math.max(minIdx, rawIdx);
  // the step the guest lands on: the selection summary opens it
  const entryStep: StepKey = (single ? ["exp", "guests"] : ["depth", "guests"])[
    Math.min(1, Math.max(minIdx, opensOn))
  ] as StepKey;
  // what the guest sees: the steps without the skipped depth step
  const shownSteps = sigLocked ? steps.slice(1) : steps;
  const shownIdx = stepIdx - minIdx;
  const step = steps[Math.min(stepIdx, steps.length - 1)];
  const topRef = useRef<HTMLDivElement>(null);

  // Each step is its own page in the browser history, so Back works.
  useEffect(() => {
    window.history.replaceState({ ...(window.history.state || {}), rsv: stepIdx }, "");
    const onPop = (e: PopStateEvent) => {
      const v = (e.state as { rsv?: number } | null)?.rsv;
      if (typeof v === "number") setStepIdx(v);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const go = (i: number) => {
    const n = Math.max(minIdx, Math.min(steps.length - 1, i));
    if (n === stepIdx) return;
    window.history.pushState({ ...(window.history.state || {}), rsv: n }, "");
    setStepIdx(n);
    setMaxIdx((m) => Math.max(m, n));
    setError("");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  // Taking something out re-reads the selection: when what is left is one
  // experience that is booked alone, the checkout becomes that experience's
  // own reservation (a whole Signature day removed, El Quseir left…).
  const removePick = (slug: string) => {
    myDay.remove(slug);
    if (initial.single) return;
    const rest = picks.filter((p) => p.slug !== slug);
    const e = rest.length === 1 ? expBySlug.get(rest[0].slug) : undefined;
    if (!e || !e.single || FEATURED.has(e.slug) || homes.length > 0) return;
    const ok = singleDepths(e.slug).map((x) => TIER_KEY[x]);
    setLone(e.slug);
    setDepth(ok.includes(depth) ? depth : ok[0]);
    setStepIdx(0);
    setMaxIdx(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toDay = (e: ReserveExp, more?: ReserveExp) => {
    if (!myDay.has(e.slug)) myDay.add({ slug: e.slug, name: e.name });
    if (more && !myDay.has(more.slug)) myDay.add({ slug: more.slug, name: more.name });
    const need = [e, ...(more ? [more] : [])].map((x) => TIER_KEY[x.low]).reduce((m, k) => (RANK[k] > RANK[m] ? k : m), depth);
    if (need !== depth) setDepth(need);
    setSingleSlug(null);
    setLone(null);
    setStepIdx(0);
    if (more) requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  // ── price ──
  const d = depths.find((x) => x.key === depth) ?? depths[depths.length - 1];
  const dayPrice = (k: DepthKey, nDays = days, g = guests) =>
    k === "adventure"
      ? lightTotal(nDays, g, rules.lightDayRate, rules.volumeDiscount)
      : k === "original"
        ? dayTotal(nDays, g, ORIGINAL_DAY_RATE, rules.volumeDiscount, rules.groupSupplement)
        : dayTotal(nDays, g, rules.dayRate, rules.volumeDiscount, rules.groupSupplement);
  const singleRules = { lightDayRate: rules.lightDayRate, dayRate: rules.dayRate, groupSupplement: rules.groupSupplement };
  // The depths a single experience can be taken at, lowest first.
  const singleOk: DepthKey[] = single ? singleDepths(single.slug).map((t) => TIER_KEY[t]) : [];
  const singleAt = (k: DepthKey, g = guests) => (single ? singleTotal(single.slug, g, singleRules, DEPTH_TIER[k]) ?? 0 : 0);
  const stayInfo = STAYS.find((x) => x.key === stay);
  const singlePrice = single
    ? singleTotal(single.slug, guests, singleRules, DEPTH_TIER[depth]) ?? 0
    : 0;
  const base = single ? singlePrice : dayPrice(depth);
  const total = base + (photo ? PHOTO_PRO : 0);
  const pay = allowedPay(payChoice, date || undefined);
  const today = todayEur(pay, total, rules.depositPercent);
  const saving = !single && days > 1 ? dayPrice(depth, 1) * days - base : 0;

  // ── the guest's experiences ──
  const above = picks.filter((p) => RANK[TIER_KEY[expBySlug.get(p.slug)!.low]] > RANK[depth]);
  const needDepth: DepthKey | null = above.length
    ? above.some((p) => expBySlug.get(p.slug)!.low === "Signature")
      ? "signature"
      : "original"
    : null;
  const inDepth = (e: ReserveExp) => RANK[TIER_KEY[e.low]] <= RANK[depth];
  // with nothing chosen yet, the whole Signature days lead the grid (in their
  // one order: Reset Your Age first)
  const gridExps = exps
    .filter((e) => !e.transfer && e.slug !== single?.slug)
    .sort((a, b) => (cameEmpty ? signatureRank(a.slug) - signatureRank(b.slug) : 0));

  // ── the hero card, as on the original checkout ──
  const sig = !single && depth === "signature";
  const giftCount = sig ? giftsForDays(days) : 0;
  // A whole day built around a feeling (Initiation to Power…) is the guest's day: it leads.
  // every whole Signature day in the trip, in the order chosen
  const featuredList = !single
    ? tripPicks.map((p) => expBySlug.get(p.slug)!).filter((e) => FEATURED.has(e.slug))
    : [];
  const featured = featuredList[0] ?? null;
  // every whole Signature day in the trip, by name ("Initiation to Power & The Ancient Journey")
  const featuredNames = (() => {
    const n = picks.filter((p) => FEATURED.has(p.slug)).map((p) => expBySlug.get(p.slug)!.name);
    return n.length > 1 ? `${n.slice(0, -1).join(", ")} & ${n[n.length - 1]}` : (n[0] ?? "");
  })();
  // A whole Signature day in the trip is the product: it sets the tone of the
  // whole checkout (the hero, the copy, what's included), the depth only says
  // how deep it goes.
  const featuredFeel = featured ? SIGNATURE_FEEL[featured.slug] ?? "" : "";
  const heroImg = single ? single.img : featured ? featured.img : d.img;
  const heroEyebrow = single
    ? `${single.name} · On its own · ${d.title}`
    : featured
      ? `${featuredList.length > 1 ? `${featuredList.length} whole days` : "A whole private day"}${featuredFeel && featuredList.length === 1 ? ` · ${featuredFeel}` : ""}${viewAfter ? " + property viewing" : ""} · ${d.title}`
      : viewing
        ? `Property viewing trip · ${d.title}`
        : `Luxor Rising · ${d.title}${sig ? " day" : ""}`;
  const featuredTitle = featured ? (featuredList.length > 1 ? featuredNames : featured.title || featured.name) : "";
  const heroTitle = single
    ? single.title || single.name
    : featured
      ? expDays > 1
        ? `${featuredTitle} · ${expDays} days`
        : featuredTitle
      : days > 1
        ? `${days} days · ${d.title}`
        : d.title;
  // The live product copy: the experience's own hero text, or the day's full description.
  const feel = single ? single.hook || d.lead : featured ? featured.hook || d.lead : d.lead;
  const hasFeatured = hasFeaturedPick;
  // What the whole Signature day holds, in that day's own words, for the days
  // booked (Reset Your Age: the day itself, then what day two adds, then the
  // days further south; the others are one day).
  const featuredHolds = featuredList.flatMap((fe) => {
    const all = SIGNATURE_DAY_HOLDS[fe.slug] ?? [];
    const per = SIGNATURE_HOLDS_PER_DAY[fe.slug];
    // with two whole days or more, each is one day of its own
    const upTo = per ? per.slice(0, featuredList.length === 1 ? expDays : 1).reduce((n, x) => n + x, 0) : all.length;
    return all.slice(0, upTo).map((slug) => ({
      title: SIGNATURE_HOLD_NOTES[fe.slug]?.[slug] ?? expBySlug.get(slug)?.title ?? slug,
      desc: expBySlug.get(slug)?.name ?? "",
    }));
  });
  const glabel = GUESTS[guests - 1] ?? `${guests} guests`;
  // The live copy, kept compact: three lines, then "Read more" to check the rest.
  const feelBlock = feel ? (
    <div className={s.feelWrap}>
      <p className={`${o.visFeel} ${feelOpen ? "" : s.feelClamp}`}>{feel}</p>
      {feel.length > 160 && (
        <button type="button" className={s.feelMore} onClick={() => setFeelOpen((v) => !v)} aria-expanded={feelOpen}>
          {feelOpen ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  ) : null;

  // ── what the order is called, for Stripe and for analytics ──
  const orderName = single
    ? `${single.name} · on its own · ${d.title}`
    : featuredList.length
      ? // the experience leads the order, the depth says how deep it goes
        `${featuredList.map((x) => x.name).join(" & ")}${viewAfter ? " + property viewing" : ""} · ${days}-day ${d.title}`
      : `${days}-day ${d.title}${viewing ? ` · property viewing (${homes.length})` : ""}`;
  const orderSlug = single ? single.slug : `${SLUG_PREFIX[depth]}-${days}d`;
  // GA4 items: the order itself carries the value (one item, as on the purchase);
  // the experiences in the day ride along at 0 so reports show what was in it.
  const checkoutCtx = (): CheckoutContext => {
    const items: AnalyticsItem[] = [
      {
        item_id: orderSlug,
        item_name: orderName,
        item_variant: d.title,
        item_category: single ? "single-experience" : "concierge-day",
        price: total,
        quantity: 1,
      },
      ...(single ? [] : tripPicks).map((p) => ({
        item_id: p.slug,
        item_name: p.name,
        item_variant: d.title,
        item_category: "experience",
        price: 0,
        quantity: 1,
      })),
    ];
    return { kind: single ? "single" : "day", depth: d.title, days: single ? 1 : days, guests, value: total, items };
  };

  // ── analytics: the checkout opens once, then each step as it is seen ──
  // Waits for the basket and the single/day decision, so the first event
  // already knows what is being reserved.
  const ready = hydrated && lone !== undefined;
  const began = useRef(false);
  useEffect(() => {
    if (!ready) return;
    const c = checkoutCtx();
    if (!began.current) {
      began.current = true;
      const u = new URL(window.location.href);
      if (u.searchParams.get("checkout") === "cancelled") {
        // back from Stripe without paying: not a new checkout
        trackCheckoutCancel({ kind: c.kind });
        u.searchParams.delete("checkout");
        window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
      } else {
        trackBeginCheckout({ value: c.value, currency: "EUR", items: c.items });
      }
    }
    trackCheckoutStep({ ...c, step: step === "exp" ? "experience" : step === "touches" ? "extras" : step, stepNumber: shownIdx + 1 });
    // fires per step shown (and when a day becomes a single, or back)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, step, !!single]);

  async function reserve() {
    if (loading) return;
    if (!date) {
      setError("Please choose your date first.");
      return;
    }
    if (!payModeAllowed(pay, date)) {
      setError("That way to pay isn't available this close to your date.");
      return;
    }
    if (!agreed) {
      setError("Please agree to the Terms and Cancellation Policy to continue.");
      return;
    }
    const name = orderName;
    const slug = orderSlug;
    const preferences = [
      // " · " separates the choices, so a stay of several places reads with " / "
      stayInfo ? `Staying: ${stayInfo.label.replace(/ · /g, " / ")}` : "",
      occasion && occasion !== "Just because" ? `Occasion: ${occasion}` : "",
      !single && !hasFeatured && feeling ? `Feeling: ${feeling}` : "",
      !single && tripPicks.length === 0 ? "Experiences: left to the concierge" : "",
      photo ? "Add-on: private photographer / videographer" : "",
      note.trim() ? `Note: ${note.trim()}` : "",
      // the homes to view, by their listing id (short: the note is capped)
      withHomes ? `Homes to view: ${homes.map((h) => h.id).join(", ")}` : "",
      // after a whole Signature day: the day(s) the viewing takes (the order emails read it)
      viewAfter ? viewingAfterLine(viewDays, featuredNames) : "",
    ]
      .filter(Boolean)
      .join(" · ");
    trackAddPaymentInfo({ ...checkoutCtx(), paymentType: pay });
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          single: !!single,
          singleDepth: single ? DEPTH_TIER[depth] : undefined,
          mode: pay,
          guests,
          photo,
          seaTransfer: false,
          date,
          // back from Stripe: the same reservation, marked for analytics
          cancelPath: `/concierge-day/reserve?${single ? `single=${single.slug}&depth=${depth}&` : ""}guests=${guests}&checkout=cancelled`,
          preferences,
          picks: single ? [single.slug] : tripPicks.map((p) => p.slug),
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.assign(data.url as string);
        return;
      }
      trackCheckoutError({ reason: String(data.error || `http ${res.status}`), kind: single ? "single" : "day" });
      setError(data.error || "We couldn't open secure checkout just now. Please try again.");
    } catch {
      trackCheckoutError({ reason: "network", kind: single ? "single" : "day" });
      setError("We couldn't reach checkout. Please check your connection and try again.");
    }
    setLoading(false);
  }

  // ── step validation ──
  // Where they stay is optional: the concierge confirms the pickup.
  const canNext = step === "date" ? !!date : true;
  const next = () => {
    if (step === "date" && !date) {
      setDateErr(true);
      return;
    }
    go(stepIdx + 1);
  };

  const wa = whatsappNumber.replace(/[^\d]/g, "");
  const waHref = (text: string) => (wa ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : "/private-guide");
  const q = quotes.length ? quotes[stepIdx % quotes.length] : null;

  // ── the trust line under each step ──
  const trust: Record<StepKey, ReactNode> = {
    depth: viewing ? (
      <>A fixed price for the day, the same whether you buy or not. We say when not to buy; you decide, and the licensed agency makes the offer.</>
    ) : (
      <>
        <TrustLine text={socialProof} starsClassName={s.stars} />
      </>
    ),
    exp: (
      <>
        <TrustLine text={socialProof} starsClassName={s.stars} />
      </>
    ),
    guests: <>Private: only your group, never shared with strangers.</>,
    date: <>Every date from tomorrow is open. Your concierge confirms within 24 hours.</>,
    touches: <>Your concierge reads this personally and plans the day around it.</>,
    review: <>Secure payment by Stripe. Your card details never reach us.</>,
  };

  // The checkout hero card: the photo, the day's name, the gifts glowing over it.
  // A single experience wears its live card: the depth, where it is, the name,
  // the poetic title and the card's own selling-point chips.
  const heroCard = single ? (
    <div className={`${o.visHero} ${s.sHero}`}>
      <Image src={heroImg} alt="" fill sizes="(max-width: 860px) 100vw, 460px" className={o.visHeroImg} />
      <span className={o.visHeroScrim} aria-hidden />
      <span className={s.sHeroBadge}>
        {d.title} · on its own
      </span>
      {single.where && <span className={s.sHeroWhere}>{single.where}</span>}
      <div className={s.sHeroCap}>
        <span className={o.visEyebrow}>{single.name}</span>
        <h4 className={o.visJourney}>{heroTitle}</h4>
        {single.features && single.features.length > 0 && (
          <ul className={`${c.expFeats} ${s.sHeroFeats}`}>
            {single.features.map((ft) => (
              <li key={ft.label} className={c.expFeat}>
                <span className={c.expFeatIco} aria-hidden>
                  {ft.icon}
                </span>
                {ft.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  ) : (
    <>
    <div className={o.visHero}>
      <Image src={heroImg} alt="" fill sizes="(max-width: 860px) 100vw, 460px" className={o.visHeroImg} />
      <span className={o.visHeroScrim} aria-hidden />
      <div className={o.visHeroCap}>
        <span className={o.visEyebrow}>{heroEyebrow}</span>
        <h4 className={o.visJourney}>{heroTitle}</h4>
      </div>
      {!single && (
        <div className={o.visGifts}>
          {sig ? (
            GIFTS.map((g) => {
              const on = g.day <= giftCount;
              return (
                <div key={g.key} className={`${o.giftNode} ${on ? o.giftNodeOn : o.giftNodeOff}`}>
                  <span className={o.giftNodeHalo} aria-hidden />
                  <g.Icon className={o.giftNodeIco} />
                  <span className={o.giftNodeLabel}>{on ? g.name.replace(/^The /, "") : `Day ${g.day}`}</span>
                </div>
              );
            })
          ) : (
            <div className={o.visGiftOne}>
              <span className={o.visGiftOneMark} aria-hidden>
                ✦
              </span>
              <span>A gift from your concierge</span>
            </div>
          )}
        </div>
      )}
    </div>
    {/* the gifts, one click away (a new tab, so the checkout stays open) */}
    {!single && (
      <Link href="/concierge-day#gifts" target="_blank" rel="noopener" className={o.visGiftLink}>
        <span aria-hidden>✦</span>{" "}
        {sig ? "Signature gifts, hand-picked and yours to keep" : "A gift from your concierge, yours to keep"}
        <b>See the gifts →</b>
      </Link>
    )}
    </>
  );

  // Your choices, each a tap from changing — the original recap.
  const recap = (
    <ul className={o.dsRecap}>
      {viewing && !single && (
        <li>
          <span>Homes to view</span>
          <b>
            {homesLabel(homes.length)} · about {homeDays === 1 ? "1 day" : `${homeDays} days`}
          </b>
          <button type="button" onClick={() => go(steps.indexOf(entryStep))}>
            Change
          </button>
        </li>
      )}
      <li>
        <span>{single ? "Experience" : "Your day"}</span>
        <b>{single ? `${single.name} · ${d.title}` : hasFeatured && featured ? `${featuredNames} · ${d.title}` : d.title}</b>
        {/* the depth can change, unless a Signature-only pick holds it at Signature */}
        {!sigLocked && (
          <button type="button" onClick={() => go(0)}>
            Change
          </button>
        )}
      </li>
      {/* after the whole Signature day: the viewing, on the day(s) after it */}
      {viewAfter && (
        <li>
          <span>{viewDayLabel}</span>
          <b>Property viewing · {homesLabel(homes.length)}</b>
          <button type="button" onClick={() => go(steps.indexOf(entryStep))}>
            Change
          </button>
        </li>
      )}
      {!single && (
        <li>
          <span>What you&apos;d love</span>
          <b>
            {tripPicks.length > 0
              ? `${tripPicks.length} experience${tripPicks.length > 1 ? "s" : ""}`
              : "Shaped with your concierge"}
          </b>
          <button
            type="button"
            onClick={() => {
              setAddOpen(true);
              go(steps.indexOf(entryStep));
            }}
          >
            {picks.length > 0 ? "Change" : "Add"}
          </button>
        </li>
      )}
      <li>
        <span>Who{single ? "" : " & how long"}</span>
        <b>
          {glabel}
          {!single && ` · ${days === 1 ? "1 day" : `${days} days`}`}
        </b>
        <button type="button" onClick={() => go(steps.indexOf("guests"))}>
          Change
        </button>
      </li>
      {date && (
        <li>
          <span>Date</span>
          <b>
            {longDate(date)}
            {stayInfo ? ` · ${stayInfo.label}` : ""}
          </b>
          <button type="button" onClick={() => go(steps.indexOf("date"))}>
            Change
          </button>
        </li>
      )}
    </ul>
  );

  // What a single experience includes at each depth, in the words of that day's
  // own card: the essentials, then the card's promises that apply to one place.
  const SINGLE_KEEP: Record<DepthKey, RegExp | null> = {
    adventure: null,
    original: /fully hosted|insider access/i,
    signature: /insider access|private space|staged to the light|tips settled/i,
  };
  // A whole day booked alone (El Quseir, Dendera & Abydos…) is collected at the
  // hotel, wherever it is, and already is the day: no "make it a day".
  const wholeAlone = !!single && isWholeSingle(single.slug);
  const singleIncl = (k: DepthKey): string[] => {
    const t = depths.find((x) => x.key === k);
    const keep = SINGLE_KEEP[k];
    const promises = keep && t
      ? t.points.flatMap((p) => p.split(" · ")).map((x) => x.trim()).filter((x) => keep.test(x) && !/signature-only/i.test(x))
      : [];
    const site = !single || isSiteVisit(single.slug);
    // an activity (a sail, the desert…) has no entry ticket, Egyptologist or temple
    const lines = promises
      .map((x) => x.replace(/local food stops and /i, ""))
      .map((x) => x[0].toUpperCase() + x.slice(1))
      .filter((x) => site || !/egyptologist|temple/i.test(x));
    return [
      wholeAlone ? "A whole private day, door to door from your hotel" : "Your concierge beside you, collected in Luxor",
      site ? "The entry included, at the quiet hour" : "Everything for the experience, arranged and included",
      ...lines,
      ...(!site && k === "signature" ? ["Private, for your group alone"] : []),
      ...(k === "signature" ? [] : ["Tips & anything more, paid locally"]),
    ];
  };

  // One experience on its own, step by step, at a depth — each step a box that
  // opens for the detail, as in the live brochure.
  const singleFlow = (k: DepthKey): { h: string; sub: string; p: string }[] => {
    if (!single) return [];
    const sigK = k === "signature";
    const site = isSiteVisit(single.slug);
    const steps: ({ h: string; sub: string; p: string } | null)[] = [
      wholeAlone
        ? {
            h: "Collected at your hotel",
            sub: "door to door, the transfer included",
            p: "Your concierge meets you at the door, in person, and the car stays with you all day.",
          }
        : {
            h: "Collected in Luxor",
            sub: "from your hotel or your Nile boat",
            p: "Your concierge meets you at the door, in person, and stays beside you until you are back.",
          },
      {
        h: site ? `${single.name}, at the quiet hour` : single.name,
        sub: site ? "the entry included" : "everything arranged and included",
        p: single.hook || `${single.name} at its quietest, with time to take it in.`,
      },
      !site
        ? sigK
          ? { h: "Hosted, start to finish", sub: "for your group alone", p: "Your concierge arranges every detail and stays with you throughout, so all you do is enjoy it." }
          : null
        : k === "adventure"
        ? { h: "Time to take it in", sub: "never rushed", p: "No group to keep up with: stay longer wherever a place speaks to you." }
        : sigK
          ? {
              h: "Insider access, and your Egyptologist",
              sub: "when you wish",
              p: "Your concierge opens the doors and tells the real stories, and a licensed Egyptologist joins you whenever you want one.",
            }
          : {
              h: "Fully hosted, with insider access",
              sub: "an Egyptologist on request",
              p: "Your concierge hosts every minute and arranges the access; a licensed Egyptologist can join you, arranged locally.",
            },
      sigK
        ? site
          ? {
              h: "Private space and time, staged to the light",
              sub: "timed for the quiet and the light",
              p: "The visit is timed for the quietest hour and the best light, with time in the temple on your own.",
            }
          : { h: "Staged to the light", sub: "timed for the best hour", p: "Timed for the best light of the day, with the moments that matter set up for you." }
        : null,
      {
        h: "Back to your hotel",
        sub: sigK ? "tips settled, nothing to carry" : "tips paid locally",
        p: wholeAlone
          ? "Driven back to your hotel whenever you are ready."
          : "Driven back whenever you are ready. Want more of Luxor? Make it a whole day below.",
      },
    ];
    return steps.filter((x): x is { h: string; sub: string; p: string } => !!x);
  };

  // One experience at each depth, in full: the description of the chosen depth
  // and the promises side by side, in the words of the day cards (the live
  // picker's comparison), kept to what applies to one place.
  const singleLead = (k: DepthKey): string => {
    if (!single) return "";
    const site = isSiteVisit(single.slug);
    const from = wholeAlone ? "at your hotel, for the whole day" : "in Luxor";
    if (k === "adventure")
      return site
        ? `${single.name}, done properly: your concierge collects you ${from}, the entry is included, and you see it at the quiet hour, at your own pace. Anything more you would love is arranged on the spot and paid locally.`
        : `${single.name}, done properly: your concierge collects you ${from} and everything for it is arranged and included. Anything more you would love is arranged on the spot and paid locally.`;
    if (k === "original")
      return site
        ? `${single.name} without compromise: fully hosted, the entry included, at the quiet hour with private moments. Insider access and a licensed Egyptologist are arranged by your concierge whenever you want them, and paid locally, as are tips.`
        : `${single.name} without compromise: fully hosted, everything arranged and included, with your concierge beside you throughout. Tips and anything more are paid locally.`;
    return site
      ? `${single.name} in depth: insider access and knowledge, your Egyptologist when you wish, private space and time in the temple, and moments staged to the light. Tips are settled, so there is nothing to carry.`
      : `${single.name} in depth: private, for your group alone, hosted start to finish and timed for the best light. Tips are settled, so there is nothing to carry.`;
  };
  const singleRows = (): CompareRow[] => {
    if (!single) return [];
    const site = isSiteVisit(single.slug);
    const rows: CompareRow[] = [
      { group: "The heart of the visit" },
      ["The depth of it", "At your pace, with your concierge", "Fully hosted, with private moments", "In depth, private space and time"],
      site
        ? ["Time at the site", "At the quiet hour", "At the quiet hour, with private moments", "Private space & time, staged to the light"]
        : ["How it runs", "Arranged for you", "Hosted throughout", "For your group alone, timed for the light"],
      { group: "What's included" },
      [wholeAlone ? "Collected at your hotel and driven back, a whole day" : "Collected in Luxor, from your hotel or Nile boat, and driven back", "✓", "✓", "✓"],
      ["Your concierge beside you, start to finish", "✓", "✓", "✓"],
      site ? ["The entry", "✓", "✓", "✓"] : ["Everything for the experience", "✓", "✓", "✓"],
    ];
    if (site)
      rows.push(
        ["Your own licensed Egyptologist", "Request locally", "On request, arranged locally", "✓ When you wish"],
        ["Insider access & knowledge", "Request locally", "On request, arranged locally", "✓"],
        ["A quiet space, not only a quiet hour", "–", "Private moments", "✓"],
      );
    rows.push(
      ["Moments staged to the light — a proposal, an anniversary", "Request locally", "Request locally", "✓"],
      ["Tips", "Paid locally", "Paid locally", "Settled — nothing to carry"],
      ["Anything more on the day", "Arranged locally, paid locally", "Arranged locally, paid locally", "✓ Just ask"],
      { group: "Your visit, start to finish" },
    );
    rows.push(
      ["Collected in Luxor — at your door, in person", "✓", "✓", "✓"],
      site
        ? [`${single.name} — at the quiet hour, the entry included`, "✓", "✓", "✓"]
        : [`${single.name} — everything arranged and included`, "✓", "✓", "✓"],
      ["Never rushed — stay longer where a place speaks to you", "✓", "✓", "✓"],
      ["Back to your hotel, whenever you are ready", "✓ Tips paid locally", "✓ Tips paid locally", "✓ Tips settled"],
    );
    return rows;
  };

  // The whole day the guest chose (The Ancient Journey…), as an experience card,
  // marked as a whole day.
  // Every whole day the guest chose (The Ancient Journey…), each as its own
  // experience card, marked as a whole day; two or more sit side by side.
  const featuredOne = (fe: ReserveExp, i: number) => (
    <div key={fe.slug} className={`${s.fcard} ${featuredList.length > 1 ? s.fcardSm : ""}`}>
      <Image src={fe.img} alt="" fill sizes="(max-width: 860px) 100vw, 640px" className={s.cardImg} />
      <span className={s.cardShade} aria-hidden />
      <span className={`${s.chip} ${s.chipWhole}`}>
        {featuredList.length > 1 ? `Whole day ${i + 1} of ${featuredList.length}` : `A whole day · ${d.title}`}
      </span>
      <span className={s.cardMark}>✓ {featuredList.length > 1 ? "In your trip" : "Your day"}</span>
      <button type="button" className={s.fRemove} aria-label={`Remove ${fe.name}`} onClick={() => removePick(fe.slug)}>
        ×
      </button>
      <div className={s.cardTx}>
        {fe.title && fe.title !== fe.name && <span className={s.kicker}>{fe.name}</span>}
        <h3 className={s.fcardTitle}>{fe.title || fe.name}</h3>
        {fe.hook && <p className={s.fcardHook}>{fe.hook}</p>}
        {fe.features && fe.features.length > 0 && (
          <ul className={`${c.expFeats} ${s.fcardFeats}`}>
            {fe.features.map((ft) => (
              <li key={ft.label} className={c.expFeat}>
                <span className={c.expFeatIco} aria-hidden>
                  {ft.icon}
                </span>
                {ft.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
  const featuredCard =
    featuredList.length === 0 ? null : featuredList.length === 1 ? (
      featuredOne(featuredList[0], 0)
    ) : (
      <div className={`${s.fcards} ${featuredList.length > 2 ? s.fcards3 : ""}`}>
        {featuredList.map((fe, i) => featuredOne(fe, i))}
      </div>
    );
  // The first step opens on what the guest has already chosen: every pick, the
  // whole Signature days as cards, the rest as rows, each marked — part of a
  // whole day already, Signature only, in a higher depth, or in the day — and
  // each removable. A Signature-only pick says plainly why the day is Signature.
  const holderOf = (slug: string) => featuredList.find((fe) => CONTAINS[fe.slug]?.includes(slug));
  const rowPicks = picks.filter((p) => !featuredList.some((fe) => fe.slug === p.slug));
  const sigOnlyNames = (() => {
    const n = sigOnlyPicks.map((p) => p.name);
    return n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : (n[0] ?? "");
  })();
  const asked = initial.depth && initial.depth !== "signature" ? depths.find((x) => x.key === initial.depth)?.title : null;
  // The other experiences, folded into the selection: each card with what it
  // holds, one tap to add or take out. With nothing chosen, the concierge
  // chooses; with a whole Signature day, anything more is a preference.
  // With a single experience, adding another one makes it a day with both.
  const chooser = (
    <details className={s.add} open={addOpen} onToggle={(e) => setAddOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary className={s.addSum}>
        <span className={s.addTx}>
          <b>{featured || single ? "Anything else you would love?" : picks.length ? "Add another experience" : "Or choose what speaks to you"}</b>
          <span>
            {single
              ? `Add another experience and ${single.name} becomes a whole day, door to door. Optional.`
              : featured
              ? `The places that suit ${featured.name} are already part of it. Add a preference if you wish; it is optional.`
              : `${gridExps.length} experiences, each with what it holds. Optional: your concierge can choose for you.`}
          </span>
        </span>
        <span className={s.addFold} aria-hidden />
      </summary>
      {!featured && !single && picks.length > 0 && (
        <button type="button" className={`${s.addon} ${s.leave}`} onClick={() => myDay.clear()}>
          <span className={s.box} aria-hidden />
          <span>
            <b>Leave it to my concierge instead</b>
            <span>Show me the best of Luxor, Aswan and beyond, and host me properly.</span>
          </span>
          <em>Choose</em>
        </button>
      )}
      <div className={`${s.cards} ${featured ? s.cardsTint : ""}`}>
        {gridExps.map((e) => {
          const on = myDay.has(e.slug);
          const ok = inDepth(e);
          return (
            <div key={e.slug} className={`${s.card} ${on ? s.cardOn : ""}`}>
              <Image src={e.img} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 340px" className={s.cardImg} />
              <span className={s.cardShade} aria-hidden />
              <span className={`${s.chip} ${ok ? "" : s.chipUp}`}>
                {ok ? (e.wholeDay ? "A whole day · included" : "Included") : `In ${e.low}`}
              </span>
              {on && <span className={s.cardMark}>✓ In your day</span>}
              <div className={s.cardTx}>
                <span className={s.kicker}>{e.name}</span>
                <h3 className={`${s.cardTitle} ${e.features?.length ? s.cardTitleSm : ""}`}>{e.title || e.name}</h3>
                {e.features && e.features.length > 0 && (
                  <ul className={s.cardFeats}>
                    {e.features.slice(0, 3).map((ft) => (
                      <li key={ft.label}>
                        <span aria-hidden>{ft.icon}</span>
                        {ft.label}
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  aria-pressed={on}
                  className={on ? s.sqGhost : s.sqGold}
                  onClick={() => (on ? removePick(e.slug) : single ? toDay(single, e) : myDay.add({ slug: e.slug, name: e.name }))}
                >
                  {on ? "✓ In your day" : "+ Add to my day"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </details>
  );
  // The Signature day leads (lib/booking-mode); the homes follow it, in the
  // same order, on the day(s) after it: said once, gently.
  const viewAfterLine = viewAfter
    ? `Your property viewing is planned for the next day${viewDays > 1 ? "s" : ""} (${viewDayLabel}), after ${featuredNames}: one more ${d.title} day in the same booking.`
    : "";
  const modeNote = viewAfter ? <p className={`${s.selNote} ${s.modeNote}`}>{viewAfterLine}</p> : null;
  // the homes, one row each (they lead a viewing trip, or follow the Signature day)
  const homeRows = (
    <ul className={s.selList}>
      {homes.map((h) => (
        <li key={h.id} className={s.selRow}>
          <span className={s.selImg}>{h.img && <Image src={h.img} alt="" fill sizes="64px" unoptimized />}</span>
          <span className={s.selTx}>
            <b>{h.title}</b>
            <span>
              {h.area}
              {h.priceEur ? ` · ${euro(h.priceEur)}` : ""}
            </span>
          </span>
          <span className={s.selTag}>{viewAfter ? viewDayLabel : "A viewing"}</span>
          <button type="button" className={s.selX} aria-label={`Remove ${h.title}`} onClick={() => removeHome(h.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  );
  const selection = !single && (
    <div className={s.sel}>
      <span className={s.label}>
        Your selection ·{" "}
        {viewing && `${homesLabel(homes.length)} · `}
        {picks.length === 0
          ? viewing
            ? "experiences left to your concierge"
            : "left to your concierge"
          : `${picks.length} ${picks.length === 1 ? "experience" : "experiences"}`}
        {viewAfter && ` · then ${homesLabel(homes.length)}`}
      </span>
      {/* the homes lead: the reason for the trip */}
      {viewing && homeRows}
      {viewing && <ViewingScope short />}
      {picks.length === 0 && (
        <div className={`${s.addon} ${s.leave} ${s.addonOn}`}>
          <span className={s.box} aria-hidden>
            ✓
          </span>
          <span>
            <b>{viewing ? "Experiences left to your concierge" : "Left to your concierge"}</b>
            <span>
              {viewing
                ? "Between viewings, the best of Luxor, Aswan and beyond, chosen around you: live the place, not only the home."
                : "The best of Luxor, Aswan and beyond, chosen around you, and your day properly hosted."}
            </span>
          </span>
          <em>Chosen</em>
        </div>
      )}
      {featuredCard}
      {rowPicks.length > 0 && (
        <ul className={s.selList}>
          {rowPicks.map((p) => {
            const e = expBySlug.get(p.slug)!;
            const holder = holderOf(p.slug);
            const up = RANK[TIER_KEY[e.low]] > RANK[depth];
            const tag = holder
              ? `Included in ${holder.name}`
              : up
                ? `In ${e.low}`
                : e.low === "Signature"
                  ? "Signature only"
                  : "In your day";
            return (
              <li key={p.slug} className={`${s.selRow} ${holder ? s.selIn : ""} ${up ? s.selUp : ""}`}>
                <span className={s.selImg}>
                  <Image src={e.img} alt="" fill sizes="64px" />
                </span>
                <span className={s.selTx}>
                  <b>{e.name}</b>
                  {e.title && <span>{e.title}</span>}
                </span>
                <span className={s.selTag}>
                  {holder && <span aria-hidden>✓ </span>}
                  {tag}
                </span>
                <button type="button" className={s.selX} aria-label={`Remove ${p.name}`} onClick={() => removePick(p.slug)}>
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {sigForced && sigOnlyPicks.length > 0 && (
        <p className={s.selNote}>
          {/* the whole days built around a feeling are never Signature-only now */}
          {`${sigOnlyNames} ${sigOnlyPicks.length > 1 ? "are" : "is"} Signature only, so your trip is Signature.`}
          {asked && ` Remove ${sigOnlyPicks.length > 1 ? "them" : "it"} to keep your ${asked} day.`}
        </p>
      )}
      {/* after the whole Signature day: the viewing, on the day(s) after it */}
      {viewAfter && (
        <>
          <span className={s.label}>
            {viewDayLabel} · Property viewing · {homesLabel(homes.length)}
          </span>
          {homeRows}
        </>
      )}
      {modeNote}
      {chooser}
      {/* on the depth page: what a pick asks of the day (the guests page says it under the days) */}
      {entryStep === "depth" && needDepth && (
        <div className={s.nudge}>
          <span>
            {above.map((p) => p.name).join(", ")} {above.length === 1 ? "is" : "are"} part of the{" "}
            {depths.find((x) => x.key === needDepth)?.title} day.
          </span>
          <button type="button" className={s.sqGold} onClick={() => setDepth(needDepth)}>
            Switch to {depths.find((x) => x.key === needDepth)?.title} · {euro(dayPrice(needDepth))}
          </button>
        </div>
      )}
      {entryStep === "depth" && !hasFeaturedPick && fillDays > days && (
        <div className={s.nudge}>
          <span>
            Your {viewing ? (tripPicks.length ? "viewings and picks" : "viewings") : "picks"} fill {fillDays} days at an
            easy pace.
          </span>
          <button type="button" className={s.sqGhost} onClick={() => chooseDays(fillDays)}>
            Make it {fillDays} days · {euro(dayPrice(depth, fillDays))}
          </button>
        </div>
      )}
    </div>
  );

  // How the experiences fill the days: the same bar as the "Your day" basket.
  // More days than the chosen experiences fill: the extra days hold the day's
  // own experiences as standard (Signature: the insider sites, the river, the
  // desert…), chosen with the guest's concierge.
  // With a whole Signature day in it, the bar is exactly the days chosen and
  // every day is full: a day with a pick or two is filled out with Signature
  // experiences, and any day beyond the picks holds them as standard.
  const FULL = 3;
  const wholeSegs = plan.segments.filter((g) => g.whole);
  const partSegs = plan.segments.filter((g) => !g.whole);
  // the viewing days lead a viewing trip, or follow the whole Signature day
  const viewSegs = withHomes
    ? viewSegments(homes).map((g, i, all) =>
        viewAfter ? { ...g, where: all.length === 1 ? `Property viewing · ${homesLabel(homes.length)}` : `${g.where} · day ${expDays + 1 + i}` } : g,
      )
    : [];
  const partRoom = Math.max(0, days - wholeSegs.length - (viewAfter ? viewDays : viewSegs.length));
  const partShown = hasFeaturedPick ? partSegs.slice(0, partRoom) : partSegs;
  // picks that need more days than chosen (featured days only: the rest follow the picks)
  const overflow = hasFeaturedPick ? partSegs.slice(partRoom).reduce((n, g) => n + g.count, 0) : 0;
  const filledOut = hasFeaturedPick ? partShown.filter((g) => g.count < FULL).length : 0;
  const extraDays = !single
    ? hasFeaturedPick
      ? Math.max(0, partRoom - partShown.length)
      : Math.max(0, days - (tripPicks.length ? plan.segments.length : 0) - viewSegs.length)
    : 0;
  const extraSeg = (): DaySegment => ({ where: `${d.title} experiences, chosen with you`, fill: 1, count: 0, whole: true });
  const partBar = partShown.map((g) => ({ ...g, fill: 1, count: g.cap ?? 4, where: g.count < FULL ? `${g.where} · ${g.count === 1 ? "your pick" : `your ${g.count} picks`} + ${FULL - g.count} more` : g.where }));
  const barSegments: DaySegment[] = hasFeaturedPick
    ? viewAfter
      ? // the Signature day leads, the viewing follows on the next day(s)
        [...wholeSegs, ...partBar, ...Array.from({ length: extraDays }, extraSeg), ...viewSegs.slice(0, viewDays)]
      : [...viewSegs, ...partBar, ...wholeSegs, ...Array.from({ length: extraDays }, extraSeg)]
    : [...viewSegs, ...(tripPicks.length ? plan.segments : []), ...Array.from({ length: extraDays }, extraSeg)];
  const barDays = barSegments.length;
  // what the days hold: each whole day is one experience; any other full day holds three
  const barCount = hasFeaturedPick
    ? wholeSegs.length + partShown.reduce((n, g) => n + Math.max(FULL, g.count), 0) + extraDays * FULL
    : tripPicks.length;
  const dayBar = ((tripPicks.length > 0 && plan.segments.length > 0) || withHomes) && (
    <div className={s.dayBarBox}>
      <span className={s.label}>
        {viewAfter
          ? `Your trip · ${featuredNames}, then ${homesLabel(homes.length)}`
          : viewing
            ? `Your trip · ${homesLabel(homes.length)}${tripPicks.length ? ` · ${tripPicks.length} experience${tripPicks.length > 1 ? "s" : ""}` : ""}`
            : `Your experiences · ${barCount}`}{" "}
        · {barDays === 1 ? "1 day" : `${barDays} days`}
        {hasFeaturedPick && " · every day full"}
      </span>
      <DayBar segments={barSegments} picks={picks} />
      {viewAfter && <p className={s.dayBarNote}>{viewAfterLine}</p>}
      {(extraDays > 0 || filledOut > 0) && (
        <p className={s.dayBarNote}>
          {filledOut > 0 && `Your concierge fills out ${filledOut === 1 ? "the day" : "the days"} around your picks with ${d.title} experiences. `}
          {extraDays > 0 && (
            <>
              {extraDays === 1 ? "The extra day holds" : `The ${extraDays} extra days hold`} {d.title} experiences as standard:{" "}
              {depth === "signature"
                ? "insider access at the temples, the Nile under sail or a fire and a feast in the desert"
                : depth === "original"
                  ? "the temples you choose, a felucca on the Nile or the desert"
                  : "more of the must-sees of Luxor"}
              , planned with your concierge.
            </>
          )}
        </p>
      )}
      {overflow > 0 && days < 5 && (
        <div className={s.barMore}>
          <span>
            {overflow === 1 ? "One of your picks needs" : `${overflow} of your picks need`} another day.
          </span>
          <button type="button" className={s.sqGhost} onClick={() => chooseDays(Math.min(5, days + 1))}>
            Make it {days + 1} days · {euro(dayPrice(depth, Math.min(5, days + 1)))}
          </button>
        </div>
      )}
    </div>
  );

  // Picks above the chosen depth (a whole Signature day at Original…) are set
  // aside: said plainly, with the price of switching, wherever the trip is shown.
  const asideNote = !single && needDepth && (
    <div className={s.asideNote}>
      <span>
        <b>{above.map((p) => p.name).join(", ")}</b> {above.length === 1 ? "is" : "are"} part of the{" "}
        {depths.find((x) => x.key === needDepth)?.title} day, so {above.length === 1 ? "it is" : "they are"} not in
        your {d.title} day.
      </span>
      <button type="button" className={s.sqGold} onClick={() => setDepth(needDepth)}>
        Switch to {depths.find((x) => x.key === needDepth)?.title} · {euro(dayPrice(needDepth))}
      </button>
    </div>
  );

  const included: { title: string; desc: string }[] = single
    ? [
        ...singleIncl(depth).map((t) => ({ title: t, desc: "" })),
      ]
    : featured
      ? // a whole Signature day leads with what that day holds, in its own words;
        // the depth's own lines follow in "At {depth}, also included"
        [
          ...featuredHolds,
          ...(sig
            ? [{ title: `${giftCount} signature gift${giftCount > 1 ? "s" : ""} — yours to keep`, desc: "hand-picked & locally made, one per full day" }]
            : []),
        ]
      : [
        ...(viewing ? viewIncluded(depth, homes, homeDays) : []),
        ...d.summary,
        ...(sig
          ? [{ title: `${giftCount} signature gift${giftCount > 1 ? "s" : ""} — yours to keep`, desc: "hand-picked & locally made, one per full day" }]
          : []),
      ];
  if (photo) included.push({ title: "Private photographer or videographer", desc: "at the places and moments you choose" });

  // The depth cards (the landing page's, as radios), for a day or a single experience.
  const depthCards = (keys: DepthKey[], priceOf: (k: DepthKey) => number, incl?: (k: DepthKey) => string[]) => (
    <div className={s.depths} role="radiogroup" aria-label="How deep it goes" style={{ gridTemplateColumns: `repeat(${keys.length}, minmax(0, 1fr))` }}>
      {keys.map((k) => {
        const t = depths.find((x) => x.key === k)!;
        const on = k === depth;
        const tot = priceOf(k);
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${t.title} — ${euro(tot)}`}
            className={`${s.dcard} ${on ? s.dcardOn : ""}`}
            onClick={() => setDepth(k)}
          >
            <span className={s.dimg}>
              <Image src={t.img} alt="" fill sizes="(max-width: 760px) 50vw, 260px" />
              <span className={s.dshade} aria-hidden />
              {/* the Christmas motif on the corner, while the offer runs */}
              <PromoCorner />
              <span className={`${s.dbadge} ${on ? s.dbadgeOn : ""}`}>{on ? "✓ Selected" : t.tier}</span>
              <span className={s.dcap}>
                <span className={s.dtitle}>{t.title}</span>
              </span>
            </span>
            <span className={s.dprice}>
              <b>{euro(tot)}</b>
              <span>{guests > 1 ? `${euro(Math.round(tot / guests))} per person` : "in total"}</span>
            </span>
            {incl && (
              <ul className={s.dpts}>
                {incl(k).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
          </button>
        );
      })}
    </div>
  );

  // The chosen depth in full (the live card's whole description), then every
  // promise side by side with the other depths, as in the live picker: each
  // section folded until opened.
  const compareCols = (keys: DepthKey[], priceOf: (k: DepthKey) => number) =>
    keys.map((k) => {
      const t = depths.find((x) => x.key === k)!;
      return { key: k, title: t.title, sub: euro(priceOf(k)) };
    });
  const depthDetail = (
    <div className={s.inside}>
      <span className={s.kicker}>
        {featured ? `Inside ${featuredNames} at ${d.title}` : `Inside your ${d.title} ${viewing ? "viewing trip" : "day"}`}
      </span>
      {viewing && <p className={s.insideLead}>{VIEW_LEAD[depth]}</p>}
      {viewing && <ViewingScope />}
      <p className={s.insideLead}>{d.lead || d.hook}</p>
      {/* after the whole Signature day: what this depth gives the viewing day */}
      {viewAfter && (
        <>
          <p className={s.insideLead}>
            <b>
              {viewDayLabel} · your property viewing at {d.title}.
            </b>{" "}
            {VIEW_LEAD[depth]}
          </p>
          <ViewingScope short />
        </>
      )}
      <DepthCompare
        key={viewing ? "view" : "day"}
        openFirst={viewing}
        rows={viewing ? [...VIEW_ROWS, ...COMPARE_ROWS] : COMPARE_ROWS}
        cols={compareCols(sigForced ? ["signature"] : depths.map((t) => t.key), (k) => dayPrice(k))}
        selected={depth}
        onSelect={setDepth}
      />
      <p className={s.insideNote}>
        {d.priceNote ? `${d.priceNote[0].toUpperCase()}${d.priceNote.slice(1)}. ` : ""}Anything marked &ldquo;request
        locally&rdquo; your concierge still arranges on the day; it is paid locally.
      </p>
    </div>
  );

  const stepBody: Record<StepKey, ReactNode> = {
    // 1 · the depth of the day — the landing page's cards, as radios
    depth: (
      <>
        <span className={s.eyebrow}>
          {viewing
            ? "Your property viewing trip"
            : featured
              ? `${featuredNames}${featuredFeel && featuredList.length === 1 ? ` · ${featuredFeel}` : ""}`
              : "Design your day"}
        </span>
        <h1 className={s.h}>{viewing ? "How much help with your viewings?" : "How deep should your day go?"}</h1>
        <p className={s.lead}>
          {viewing
            ? "Three depths of the same private trip, door to door: your viewings first, then the place itself. A fixed price for the day, the same whether you buy or not; you decide, and the licensed agency makes the offer. Choose one; you can change it until you pay."
            : featured
              ? `${featuredNames}, at three depths: the same whole private day, door to door, its places and moments in every one. The depth says how much is hosted and included.${viewAfter ? ` Your property viewing follows on the next day, at the same depth.` : ""} Choose one; you can change it until you pay.`
              : "Three depths of the same private day, door to door. Choose one; you can change it until you pay."}
        </p>
        {entryStep === "depth" && selection}
        {depthCards(
          sigForced ? (["signature"] as DepthKey[]) : depths.map((t) => t.key),
          (k) => dayPrice(k),
          viewing ? (k) => VIEW_CARD[k] : undefined,
        )}
        {depthDetail}
        {!viewing && (
          <p className={s.alt}>
            Only one experience in mind? <Link href="/concierge-day#single">Book a single experience →</Link>
          </p>
        )}
      </>
    ),

    // 1 · the single experience — a full hero card, then how deep to take it
    exp: single && (
      <>
        <span className={s.eyebrow}>Your experience</span>
        <div className={s.bigHero}>
          <Image src={single.img} alt="" fill sizes="(max-width: 860px) 100vw, 680px" />
          <span className={s.bigHeroShade} aria-hidden />
          {single.where && <span className={s.sHeroWhere}>{single.where}</span>}
          <div className={s.bigHeroCap}>
            <span className={s.kicker}>{single.name} · on its own</span>
            <h1 className={s.bigHeroTitle}>{single.title || single.name}</h1>
            {single.features && single.features.length > 0 && (
              <ul className={`${c.expFeats} ${s.bigHeroFeats}`}>
                {single.features.map((ft) => (
                  <li key={ft.label} className={c.expFeat}>
                    <span className={c.expFeatIco} aria-hidden>
                      {ft.icon}
                    </span>
                    {ft.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {single.hook && <p className={s.heroText}>{single.hook}</p>}
        {modeNote}
        {singleOk.length > 1 && (
          <>
            <span className={s.label}>How deep should it go?</span>
            {depthCards(singleOk, (k) => singleAt(k), singleIncl)}
          </>
        )}
        {/* more than one depth: the chosen one in full, then the depths side by
            side (the live picker's comparison), each section folded until opened */}
        {singleOk.length > 1 && (
          <div className={s.inside}>
            <span className={s.kicker}>
              {single.name} at {d.title}
            </span>
            <p className={s.insideLead}>{singleLead(depth)}</p>
            <DepthCompare
              rows={singleRows()}
              cols={compareCols(singleOk, (k) => singleAt(k))}
              selected={depth}
              onSelect={setDepth}
            />
            <p className={s.insideNote}>
              Anything marked &ldquo;request locally&rdquo; your concierge still arranges on the day; it is paid locally.
            </p>
          </div>
        )}
        {/* one depth only (a Signature-only experience): the visit unpacked,
            step by step, each step opening for the detail */}
        {singleOk.length <= 1 && (
        <div className={`${s.glass} ${s.unpack}`}>
          <span className={s.kicker}>
            {single.name} at {d.title}, unpacked
          </span>
          {singleOk.length <= 1 && (
            <ul className={o.expInc}>
              {included.map((x) => (
                <li key={x.title}>
                  <span className={o.expIncIco}>{iconFor(x.title)}</span>
                  <span>{x.title}</span>
                </li>
              ))}
            </ul>
          )}
          <span className={o.expEyebrow}>Your visit, step by step</span>
          <div className={o.flowList}>
            {singleFlow(depth).map((f, i) => (
              <details className={o.flowStep} key={f.h}>
                <summary>
                  <span className={o.flowNum} aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={o.flowTxt}>
                    <b>{f.h}</b>
                    <span className={o.flowSub}>{f.sub}</span>
                  </span>
                  <span className={o.foldChev} aria-hidden />
                </summary>
                <p className={o.flowMore}>{f.p}</p>
              </details>
            ))}
          </div>
          {depth !== "signature" && (
            <>
              <span className={o.expEyebrow}>Paid locally, if you wish</span>
              <ul className={`${o.expInc} ${o.expMuted}`}>
                {[
                  "Tips, settled by you on the day",
                  ...(depth === "adventure" ? ["A licensed Egyptologist, arranged on request"] : []),
                  "Anything more you add on the day",
                ].map((x) => (
                  <li key={x}>
                    <span className={o.expIncIco}>{iconFor(x)}</span>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        )}
        {!wholeAlone && (
        <div className={s.upsell}>
          <div>
            <span className={s.kicker}>Make it a whole day</span>
            <p>
              {single.name} and the rest of the {d.title} day, door to door from Luxor or the coast — from{" "}
              {euro(dayPrice(depth, 1))}.
            </p>
          </div>
          <button type="button" className={s.sqGhost} onClick={() => toDay(single)}>
            Make it a day →
          </button>
        </div>
        )}
        {chooser}
      </>
    ),

    // 2 · who's coming, and for how long — square buttons
    guests: (
      <>
        <span className={s.eyebrow}>{featured && entryStep !== "guests" ? `${wholeDays > 1 || viewAfter ? "Your days" : "Your day"} · ${featuredNames}${viewAfter ? " + property viewing" : ""}` : "Who’s coming"}</span>
        <h1 className={s.h}>Who&apos;s coming{single ? "?" : ", and for how long?"}</h1>
        <p className={s.lead}>The price is for your whole group, not per person.</p>
        {entryStep === "guests" && selection}
        <span className={s.label}>Who&apos;s coming</span>
        <div className={s.sqRow}>
          {GUESTS.map((g, i) => (
            <button
              key={g}
              type="button"
              aria-pressed={guests === i + 1}
              className={`${s.sq} ${guests === i + 1 ? s.sqOn : ""}`}
              onClick={() => setGuests(i + 1)}
            >
              {g}
            </button>
          ))}
          <a className={s.sq} href={waHref("Hello! We are a group of six or more and would love a private day.")} target="_blank" rel="noreferrer">
            {BIG_GROUP_FROM} or more
          </a>
        </div>
        {/* the Christmas 1+1 offer, right after the guest count (the site bar
            keeps the very top, so it is never shown twice over the steps) */}
        <ReservePromo applied={guests >= 2} />
        <p className={s.note}>
          {guests > 1
            ? `${euro(Math.round(base / guests))} per person — adding guests lowers the per-person rate.`
            : "Travelling with your partner or friends? Add them — the per-person price drops."}
        </p>
        {/* the prices are set for one to five guests (lib/group-size.ts): a
            larger group is planned with the concierge, never priced here */}
        <p className={s.note}>
          Six or more? Your day is booked here for one to five guests; for a larger group,{" "}
          <Link href="/private-guide#request">ask your concierge →</Link>
        </p>
        {!single && (
          <>
            <span className={s.label}>How many days</span>
            <div className={s.days}>
              {[1, 2, 3, 4, 5].map((n) => {
                const on = days === n;
                const off = n > 1 ? Math.round((1 - dayPrice(depth, n) / (dayPrice(depth, 1) * n)) * 100) : 0;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={on}
                    disabled={n < minDays}
                    title={
                      n < minDays
                        ? viewAfter
                          ? `${featuredNames} and your property viewing need at least ${minDays} days`
                          : `Your ${minDays} whole days need at least ${minDays} days`
                        : undefined
                    }
                    className={`${s.day} ${on ? s.dayOn : ""}`}
                    onClick={() => chooseDays(n)}
                  >
                    {fillDays > 1 && n === fillDays ? (
                      <span className={s.pop}>{withHomes ? "For your trip" : "For your picks"}</span>
                    ) : (
                      n === 3 && fillDays <= 1 && <span className={s.pop}>Most popular</span>
                    )}
                    <span className={s.dn}>
                      {n} {n > 1 ? "days" : "day"}
                    </span>
                    <span className={s.dd}>{n === 1 ? "a single day" : `${off}% off every day`}</span>
                  </button>
                );
              })}
            </div>
            <p className={s.note}>
              Longer? <Link href="/private-guide">Plan a longer journey with us →</Link>
            </p>
            {dayBar}
            {entryStep !== "guests" && asideNote}
          </>
        )}
      </>
    ),

    // 4 · the date and where we collect them — the original date card
    date: (
      <>
        <span className={s.eyebrow}>Your date</span>
        <h1 className={s.h}>{single ? "When, and where do we collect you?" : "When, and where are you staying?"}</h1>
        <p className={s.lead}>
          {single
            ? `Your concierge collects you in Luxor, where ${single.name} is, and brings you back.`
            : "We collect you from your door, in Luxor or on the coast, and bring you back. The transfer is included."}
        </p>
        <div className={s.paper}>
          <span className={o.sumSub}>Your date</span>
          <AvailabilityDate
            value={date}
            days={single ? 1 : days}
            error={dateErr && !date}
            onChange={(v) => {
              setDate(v);
              setDateErr(false);
            }}
          />
        </div>
        <span className={s.label}>
          {single ? "Where do we collect you in Luxor?" : "Where are you staying?"} <em className={s.optional}>Optional</em>
        </span>
        <div className={s.sqRow}>
          {(single ? SINGLE_STAYS : DAY_STAYS).map((x) => (
            <button
              key={x.key}
              type="button"
              aria-pressed={stay === x.key}
              className={`${s.sq} ${stay === x.key ? s.sqOn : ""}`}
              onClick={() => setStay(stay === x.key ? "" : x.key)}
            >
              {x.label}
            </button>
          ))}
        </div>
        {date && !stay && <p className={s.note}>Not decided yet? Simply continue: your concierge confirms the pickup with you.</p>}
      </>
    ),

    // 5 · finishing touches
    touches: (
      <>
        <span className={s.eyebrow}>Finishing touches</span>
        <h1 className={s.h}>Add the finishing touches</h1>
        <p className={s.lead}>The details that make the day yours. All optional.</p>
        <span className={s.label}>Is it for an occasion?</span>
        <div className={s.sqRow}>
          {OCCASIONS.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={occasion === x}
              className={`${s.sq} ${occasion === x ? s.sqOn : ""}`}
              onClick={() => setOccasion(x)}
            >
              {x}
            </button>
          ))}
        </div>
        {!single && !hasFeatured && (
          <>
            <span className={s.label}>Should the day carry a feeling?</span>
            <div className={s.sqRow}>
              {FEELINGS.map((x) => (
                <button
                  key={x.label}
                  type="button"
                  aria-pressed={feeling === x.key}
                  className={`${s.sq} ${feeling === x.key ? s.sqOn : ""}`}
                  onClick={() => setFeeling(x.key)}
                >
                  {x.label}
                </button>
              ))}
            </div>
            <p className={s.note}>The way our whole days are built: your concierge chooses the places around it.</p>
          </>
        )}
        <button type="button" aria-pressed={photo} className={`${s.addon} ${photo ? s.addonOn : ""}`} onClick={() => setPhoto((v) => !v)}>
          <span className={s.box} aria-hidden>
            {photo ? "✓" : ""}
          </span>
          <span>
            <b>Private photographer or videographer</b>
            <span>A professional captures your day, at the places and moments you choose.</span>
          </span>
          <em>+{euro(PHOTO_PRO)}</em>
        </button>
        <span className={s.label}>A note for your concierge</span>
        <textarea
          className={s.textarea}
          rows={4}
          maxLength={400}
          placeholder="Children, mobility, food, what matters most to you…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </>
    ),

    // 6 · "Here's what you've designed" — the original summary screen
    review: (
      <div className={s.review}>
        <div className={o.bookLead}>
          <span className={`${o.bookEyebrow} ${s.goldSoft}`}>{featured
              ? `${wholeDays > 1 || viewAfter ? "Your days" : "Your day"} · ${featuredNames}${viewAfter ? " + property viewing" : ""}`
              : viewing
                ? "Your property viewing trip"
                : "Your day"}</span>
          <h1 className={`${o.bookTitle} ${s.reviewTitle}`}>Here&apos;s what you&apos;ve designed</h1>
        </div>
        {asideNote}
        <div className={o.bookGrid}>
          <div className={`${o.bookVisual} ${s.dark}`}>
            {heroCard}
            {feelBlock}
            {recap}
            <div className={o.sumDetails}>
              {/* each part a dropdown, open from the start so nothing is hidden;
                  tap a heading to fold it away (long on a phone) */}
              {viewing && !single && (
                <Fold title={`Homes to view · ${homes.length}`}>
                  <ul className={s.recapList}>
                    {homes.map((h) => (
                      <li key={h.id}>
                        <b>{h.title}</b>
                        <p>
                          {h.area}
                          {h.priceEur ? ` · asking ${euro(h.priceEur)}` : " · price on enquiry"} · booked for you, with
                          your concierge beside you
                        </p>
                      </li>
                    ))}
                  </ul>
                  <ViewingScope short />
                </Fold>
              )}
              <Fold title={featured ? `What ${featuredNames} holds` : "What’s included"}>
                <ul className={o.sumIncl}>
                  {included.map((x) => (
                    <li key={x.title}>
                      <b>{x.title}</b>
                      {x.desc && <span>{x.desc}</span>}
                    </li>
                  ))}
                </ul>
              </Fold>
              {/* a whole Signature day: the depth follows the day, folded */}
              {featured && (
                <Fold title={`At ${d.title}, also included`} open={false}>
                  <ul className={o.sumIncl}>
                    {d.summary.map((x) => (
                      <li key={x.title}>
                        <b>{x.title}</b>
                        {x.desc && <span>{x.desc}</span>}
                      </li>
                    ))}
                  </ul>
                </Fold>
              )}
              {featuredList
                .filter((fe) => fe.moments && fe.moments.length > 0)
                .map((fe) => (
                  <Fold key={fe.slug} title={`The moments of ${fe.name}`}>
                    <ul className={s.recapList}>
                      {fe.moments!.map((m) => (
                        <li key={m.title}>
                          <b>{m.title}</b>
                          {m.note && <p>{m.note}</p>}
                        </li>
                      ))}
                    </ul>
                  </Fold>
                ))}
              {/* after the whole Signature day: the viewing, on the day(s) after it */}
              {viewAfter && (
                <Fold title={`${viewDayLabel} · Property viewing · ${homesLabel(homes.length)}`}>
                  <p className={o.sumAllin}>{viewAfterLine}</p>
                  <ul className={s.recapList}>
                    {homes.map((h) => (
                      <li key={h.id}>
                        <b>{h.title}</b>
                        <p>
                          {h.area}
                          {h.priceEur ? ` · asking ${euro(h.priceEur)}` : " · price on enquiry"}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <ul className={o.sumIncl}>
                    {viewIncluded(depth, homes, viewDays).map((x) => (
                      <li key={x.title}>
                        <b>{x.title}</b>
                        {x.desc && <span>{x.desc}</span>}
                      </li>
                    ))}
                  </ul>
                  <ViewingScope short />
                </Fold>
              )}
              {!single && tripPicks.length > 0 && (
                <Fold title={`Your experiences · ${tripPicks.length}`}>
                  <ul className={s.recapList}>
                    {tripPicks.map((p) => {
                      const e = expBySlug.get(p.slug);
                      // the experience's own hero text, not the place
                      return (
                        <li key={p.slug}>
                          <b>{e?.title || p.name}</b>
                          {e?.title && e.title !== p.name && <span>{p.name}</span>}
                          {e?.hook && <p>{e.hook}</p>}
                        </li>
                      );
                    })}
                  </ul>
                </Fold>
              )}
              {!single && tripPicks.length === 0 && (
                <Fold title="Your experiences">
                  <ul className={s.recapList}>
                    <li>
                      <b>Left to your concierge</b>
                      <p>
                        {viewing
                          ? "Between viewings, the best of Luxor, Aswan and beyond, chosen around you: live the place, not only the home."
                          : "The best of Luxor, Aswan and beyond, chosen around you, and your day properly hosted."}
                      </p>
                    </li>
                  </ul>
                </Fold>
              )}
              {!single && !hasFeatured && feeling && (
                <Fold title="The feeling of your day">
                  <ul className={s.recapList}>
                    <li>
                      <b>{feeling}</b>
                    </li>
                  </ul>
                </Fold>
              )}
              <a className={o.sumAsk} href={waHref("Hello! A question about my day.")} target="_blank" rel="noreferrer">
                Questions? Ask us on WhatsApp →
              </a>
            </div>
          </div>
          <div className={`${o.summary} ${s.summary}`}>
            <div className={o.sumStars}>
              <TrustLine text={socialProof} starsClassName={o.stars} />
            </div>
            <div className={o.sumForline}>
              {single ? single.name : featured ? `${featuredNames}${viewAfter ? " + property viewing" : ""} · ${d.title}` : d.title} · {single ? "on its own" : days === 1 ? "1 day" : `${days} days`} · {glabel}
            </div>
            <div className={o.sumPriceblock}>
              <div className={o.sumPrice}>{euro(total)}</div>
              {saving > 0 && <span className={o.sumSavepill}>Save {euro(saving)}</span>}
              <PromoBadge />
            </div>
            <div className={o.sumAllin}>
              {single
                ? "Your concierge & the entry included · tips paid locally"
                : depth === "adventure"
                  ? "Transfer, concierge, the must-sees & a Nile sail included · more on request"
                  : "All-in · no hidden extras"}
            </div>
            {guests > 1 && (
              <div className={o.sumPp}>
                {euro(Math.round(total / guests))} per person · {glabel}
              </div>
            )}
            {date && (
              <div className={s.sumDate}>
                {longDate(date)}
                {stayInfo ? ` · collected from ${stayInfo.label}` : ""}
              </div>
            )}
            <div className={o.sumSub}>How you&apos;d like to pay</div>
            <PaymentChoice total={total} depositPercent={rules.depositPercent} tripDate={date || undefined} pay={pay} onPay={setPay} />
            <label className={o.sumConsent}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  if (error) setError("");
                }}
              />
              <span>
                I agree to the{" "}
                <Link href="/legal/terms" target="_blank">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/legal/cancellation" target="_blank">
                  Cancellation Policy
                </Link>
                .
              </span>
            </label>
            <button type="button" className={`btn btn-primary ${o.sumBtn} ${s.payBtn}`} onClick={reserve} aria-disabled={loading}>
              {loading ? "Opening secure checkout…" : payCta(pay, total, rules.depositPercent)}
            </button>
            {error && (
              <div role="alert" className={o.sumCancel} style={{ color: "#9a2b2b" }}>
                {error}
              </div>
            )}
            <PaymentReassure
              pay={pay}
              total={total}
              depositPercent={rules.depositPercent}
              tripDate={date || undefined}
              guarantee={
                single ? (
                  <>
                    <b>A real person, start to finish.</b> Your concierge confirms within 24 hours and is on WhatsApp from then
                    on.
                  </>
                ) : (
                  <>
                    <b>The first two hours, or we refund the rest.</b> If your day isn&apos;t what we promised, tell us in the
                    first two hours. If we can&apos;t put it right, we stop there and refund what&apos;s left after costs
                    already committed.
                  </>
                )
              }
            />
          </div>
        </div>
        <div className={s.nav}>
          <button type="button" className={s.back} onClick={() => go(stepIdx - 1)}>
            ← Back
          </button>
        </div>
      </div>
    ),
  };

  const isReview = step === "review";
  const nextLabel = step === "touches" ? "See your day →" : "Continue →";
  return (
    <div className={s.page}>
      <header className={s.top}>
        <Link href="/concierge-day" className={s.brand} aria-label="Back to Design Your Day">
          <Image className={s.brandMark} src="/images/logo-emblem.png" alt="Luxor Rising emblem" width={32} height={32} />
          Luxor<span> Rising</span>
        </Link>
        <span className={s.secure}>
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M4.5 7V5a3.5 3.5 0 017 0v2M3.5 7h9v7h-9z" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          Secure reservation
        </span>
      </header>

      <div className={s.progress} ref={topRef}>
        <ol className={s.rail}>
          {shownSteps.map((k, i) => {
            // every step reached so far stays open, back and forth; past the
            // date only once a date is chosen
            const j = i + minIdx;
            const dateIdx = steps.indexOf("date");
            const open = j !== stepIdx && j <= Math.max(maxIdx, stepIdx) && (j <= dateIdx || !!date);
            // ticked once answered: the date only when one is chosen
            const done = (j < stepIdx || (open && j <= maxIdx)) && (k !== "date" || !!date);
            return (
              <li key={k} className={i === shownIdx ? s.railOn : done ? s.railDone : ""}>
                {open ? (
                  <button type="button" className={s.railBtn} onClick={() => go(j)} aria-label={`Go to ${STEP_LABEL[k]}`}>
                    <span className={s.railN}>{done ? "✓" : i + 1}</span>
                    <span className={s.railL}>{STEP_LABEL[k]}</span>
                  </button>
                ) : (
                  <span className={s.railBtn} aria-current={i === shownIdx ? "step" : undefined}>
                    <span className={s.railN}>{done ? "✓" : i + 1}</span>
                    <span className={s.railL}>{STEP_LABEL[k]}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <span className={s.count}>
          Step {shownIdx + 1} of {shownSteps.length} · {STEP_LABEL[step]}
        </span>
      </div>

      {isReview ? (
        <div className={s.wide}>{stepBody.review}</div>
      ) : (
        <div className={s.cols}>
          <main className={s.main} key={step}>
            {stepBody[step]}
            <p className={s.trust}>
              <span className={s.tick} aria-hidden>
                ✓
              </span>
              <span>{trust[step]}</span>
            </p>
          </main>

          <aside className={s.aside}>
            <div className={`${o.bookVisual} ${s.dark} ${s.side}`}>
              {heroCard}
              {feelBlock}
              {recap}
              <div className={s.sidePrice}>
                <span>Total for your group</span>
                <b>{euro(total)}</b>
                <em>
                  {euro(todayEur("deposit", total, rules.depositPercent))} today reserves it ({rules.depositPercent}%)
                </em>
                {isPromoActive() && (
                  <div style={{ gridColumn: "1 / -1", justifySelf: "end" }}>
                    <PromoBadge dark />
                  </div>
                )}
              </div>
            </div>
            <ul className={s.promises}>
              <li>
                <b>Free cancellation</b> until 48 hours before
              </li>
              <li>
                <b>Confirmed within 24 hours</b> by your concierge
              </li>
              {!single && (
                <li>
                  <b>Love the first two hours</b>, or we refund the rest
                </li>
              )}
              {viewing && (
                <>
                  <li>
                    <b>A fixed price, whether you buy or not</b>: you decide, the licensed agency makes the offer; we don&apos;t hold your deposit or sign for you
                  </li>
                  <li>
                    <b>An honest view</b>: we tell you when not to buy
                  </li>
                  <li>
                    <b>Not tied to any agency</b>: every home on your list, wherever it was found
                  </li>
                </>
              )}
              <li>
                <b>A real person replies</b> —{" "}
                <a href={waHref("Hello! A question about reserving my day.")} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              </li>
            </ul>
            {q && (
              <figure className={s.quote}>
                <blockquote>“{q.quote}”</blockquote>
                <figcaption>
                  — {q.name}
                  {q.where ? `, ${q.where}` : ""}
                </figcaption>
              </figure>
            )}
          </aside>
        </div>
      )}

      {/* the next step, always in reach: a bar along the bottom on every screen */}
      {!isReview && (
        <div className={s.bar}>
          <div className={s.barIn}>
            {stepIdx > minIdx ? (
              <button type="button" className={s.back} onClick={() => go(stepIdx - 1)}>
                ← Back
              </button>
            ) : (
              <Link href="/concierge-day" className={s.back}>
                ← Design Your Day
              </Link>
            )}
            <div className={s.barSum}>
              <b>{euro(total)}</b>
              <span>
                {euro(today)} today · Free cancellation
              </span>
            </div>
            <button type="button" className={`btn btn-primary ${s.barBtn}`} onClick={next} aria-disabled={!canNext}>
              {nextLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** A part of the summary as a dropdown: open from the start, folds on a tap. */
function Fold({ title, children, open = true }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className={s.fold} open={open}>
      <summary className={`${o.sumSub} ${s.foldHead}`}>
        <span>{title}</span>
        <span className={o.foldChev} aria-hidden />
      </summary>
      {children}
    </details>
  );
}

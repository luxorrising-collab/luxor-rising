"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import PaymentChoice, { PaymentReassure, payCta } from "@/components/PaymentChoice";
import { DEFAULT_DEPOSIT_PERCENT, payModeAllowed, type PayMode } from "@/lib/payment-policy";
import styles from "./ExperienceConfigurator.module.css";
import StickyBar from "./StickyBar";
import { GIFTS } from "./GiftMarks";
import { GIFT_DEFAULTS, type GiftKey } from "@/lib/gifts";
import { trackBeginCheckout } from "@/lib/analytics";
import { MAX_ONLINE_GUESTS, BIG_GROUP_FROM, GUEST_LABELS } from "@/lib/group-size";
import TrustLine from "@/components/TrustLine";

type Pay = PayMode;

export type GroupSupplementTier = { minGuests: number; extraPerGuest: number };

function extra(g: number, groupSupplement: GroupSupplementTier[]) {
  let s = 0;
  for (let i = 2; i <= g; i++) {
    const tier = groupSupplement.find((t) => t.minGuests === i);
    if (tier) s += tier.extraPerGuest;
  }
  return s;
}
function euro(n: number) {
  return "€" + n.toLocaleString("en-US");
}

// "What we arrange" comes from the product's own glanceIncludes line, so it is
// always accurate for THIS experience (no temple-only assumptions).
function parseIncludes(s?: string): string[] {
  if (!s) return [];
  return s
    .replace(/^\s*includes\s+/i, "")
    .split("·")
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1));
}
const FALLBACK_INCLUDES = [
  "Your concierge, with you start to finish",
  "Private transfer, door to door",
  "Every reservation and all the timing",
  "Timed against the crowds",
];

type ExperienceConfiguratorProps = {
  name?: string;
  slug?: string;
  basePrice?: number;
  /** Largest bookable party. 4 for most; charters (e.g. the yacht) allow more. */
  maxGuests?: number;
  groupSupplement?: GroupSupplementTier[];
  depositPercent?: number;
  glanceIncludes?: string;
  /** Preferred source for "what we take care of" — the product's own list. */
  includeItems?: { title: string; note?: string }[];
  /** How the day feels — shown above the list, so it sells before it reassures. */
  feelText?: string;
  /** Aggregate review summary (kept for compatibility; the card now shows the
   *  uniform social-proof claim instead). */
  reviewAverage?: string;
  reviewCount?: number;
  /** Main social-proof line (from Site settings), shown on the price card. */
  socialProof?: string;
  /** A photo of the place, shown as a banner at the top of the summary card. */
  image?: string;
  /** The evocative experience title (e.g. "Begin where the world began.") shown
   *  prominently, with `name` as the place label above it — mirrors the hero. */
  title?: string;
  /** Where this experience happens — labels the included door-to-door transfer. */
  region?: string;
  /** Price of the optional Hurghada ⇄ Luxor round-trip crossing add-on. Pass 0
   *  (or omit for Hurghada/Red-Sea products) to hide the upsell. */
  hurghadaTransfer?: number;
  /** The signature gift included with this experience — shown in the summary. */
  giftFeatured?: GiftKey;
  /** Check out as another product — e.g. "concierge-day-1d" for a signature day,
   *  so the server prices it exactly like Design Your Day — with this experience
   *  as the guest's pick. */
  checkoutSlug?: string;
  picks?: string[];
  /** Where Stripe's "back" link returns to. */
  cancelPath?: string;
};

export default function ExperienceConfigurator({
  name = "this experience",
  slug = "",
  basePrice = 140,
  maxGuests = MAX_ONLINE_GUESTS,
  groupSupplement = [
    { minGuests: 2, extraPerGuest: 70 },
    { minGuests: 3, extraPerGuest: 55 },
    { minGuests: 4, extraPerGuest: 45 },
  ],
  depositPercent = DEFAULT_DEPOSIT_PERCENT,
  glanceIncludes,
  includeItems,
  feelText,
  socialProof = "33+ private days arranged · ★★★★★ on Google",
  image,
  title,
  region = "Luxor",
  hurghadaTransfer = 150,
  giftFeatured,
  checkoutSlug,
  picks,
  cancelPath,
}: ExperienceConfiguratorProps) {
  const giftIcon = giftFeatured ? GIFTS.find((g) => g.key === giftFeatured)?.Icon : undefined;
  // The evocative title leads (uniqueness); the place name labels it (clarity).
  const hasTitle = Boolean(title && title.trim() && title.trim() !== name.trim());
  const cardLabel = hasTitle ? name : "You're reserving";
  const cardTitle = hasTitle ? title! : name;
  const [group, setGroup] = useState(2);
  const [hurg, setHurg] = useState(false);
  const [payChoice, setPay] = useState<Pay>("deposit");
  const [tripDate, setTripDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);

  // The coastal upsell is the end-to-end concierge transfer (Marsa Alam /
  // Hurghada) — the same €290 bundled product offered on Design Your Day, not
  // the standalone €675 crossing. Offered on non-Red-Sea experiences (gated by
  // the page via `hurghadaTransfer`).
  const seaPrice = 290;
  const offerHurghada = Boolean(hurghadaTransfer && hurghadaTransfer > 0);
  const hurgAdd = offerHurghada && hurg ? seaPrice : 0;
  const total = basePrice + extra(group, groupSupplement) + hurgAdd;
  const perPerson = Math.round(total / group);
  // "20% today" with the automatic balance needs the date at least three days
  // out (lib/payment-policy.ts); closer than that, pay in full or the rest locally.
  const pay: Pay = payModeAllowed(payChoice, tripDate || undefined) ? payChoice : "full";

  const includes = useMemo<{ title: string; note?: string }[]>(() => {
    // The included transfer is local — spell out the city on any "door to door"
    // line, so it's clear the Hurghada crossing is the separate add-on below.
    const localise = (items: { title: string; note?: string }[]) =>
      items.map((it) =>
        /door.to.door/i.test(it.title) &&
        !/crossing|round trip|intercity/i.test(it.title) &&
        !new RegExp(region, "i").test(it.title)
          ? { ...it, title: `${it.title} in ${region}` }
          : it,
      );
    if (includeItems?.length) return localise(includeItems);
    // Legacy: older products still describe this as a "·"-separated line.
    const parsed = parseIncludes(glanceIncludes);
    const base = (parsed.length ? parsed : FALLBACK_INCLUDES).map((title) => ({ title }));
    return localise(base);
  }, [includeItems, glanceIncludes, region]);

  useEffect(() => {
    if (dateInputRef.current) {
      dateInputRef.current.min = new Date().toISOString().split("T")[0];
    }
  }, []);

  async function handleReserve(e: React.MouseEvent) {
    e.preventDefault();
    if (loading) return;
    if (!tripDate) {
      dateInputRef.current?.focus();
      setError("Please pick your date first.");
      return;
    }
    if (!agreed) {
      setError("Please agree to the Terms and Cancellation Policy to continue.");
      return;
    }
    setError("");
    setLoading(true);
    trackBeginCheckout({
      value: total,
      currency: "EUR",
      items: [{ item_id: slug, item_name: name, price: total, quantity: 1 }],
    });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: checkoutSlug ? `${name} · Signature day` : name,
          slug: checkoutSlug || slug,
          picks,
          cancelPath,
          mode: pay,
          guests: group,
          seaTransfer: !!hurgAdd,
          date: tripDate,
          preferences: hurgAdd
            ? `Add-on: End-to-end concierge transfer, Marsa Alam / Hurghada (+€${seaPrice})`
            : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url as string;
        return;
      }
      setError(data.error || "We couldn't open secure checkout just now. Please try again.");
    } catch {
      setError("We couldn't reach checkout. Please check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <>
      <div className={styles.cfgGrid}>
        <div>
          <div className={styles.step}>
            <div className={styles.stepH}>
              <div className={styles.stepN}>1</div>
              <h3>Who&apos;s coming?</h3>
            </div>
            <div className={styles.grpOpts}>
              {Array.from({ length: maxGuests }, (_, i) => i + 1).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`${styles.grp} ${group === g ? styles.sel : ""}`}
                  onClick={() => setGroup(g)}
                  aria-pressed={group === g}
                >
                  {GUEST_LABELS[g - 1] ?? `${g} of us`}
                </button>
              ))}
              {maxGuests >= MAX_ONLINE_GUESTS && (
                <Link className={styles.grp} href="/private-guide#request">
                  {BIG_GROUP_FROM} or more
                </Link>
              )}
            </div>
            <div className={styles.grpNote}>
              {group > 1
                ? euro(perPerson) + " per person — adding guests lowers the per-person rate."
                : `Travelling with your partner or friends? Add them — the per-person price drops. Private, up to ${maxGuests} guests${maxGuests >= MAX_ONLINE_GUESTS ? "; six or more, ask your concierge for a private proposal" : ""}.`}
            </div>
          </div>

          <div className={styles.step}>
            <div className={styles.stepH}>
              <div className={styles.stepN}>2</div>
              <h3>The timing</h3>
            </div>
            <div className={styles.timingCard}>
              <b>Timed against the crowds.</b> We don&apos;t hand you a fixed slot on a coach
              clock — your concierge arranges the hour so you have it as close to yours alone as
              it gets, and confirms the exact timing with you within 24 hours of booking.
            </div>
          </div>

          {/* The full "what we take care of" list lives here in the wide column —
              it's a two-column grid that needs the width, and it gives the left
              column the substance to balance the price card + feel on the right. */}
          {includes.length > 0 && (
            <div className={styles.step}>
              <div className={styles.careHead}>What we take care of</div>
              <ul className={styles.careList}>
                {includes.map((i) => (
                  <li key={i.title}>
                    <b>{i.title}</b>
                    {i.note && <span>{i.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Optional coastal upsell — the included transfer is door-to-door
              within {region}; this adds the end-to-end concierge transfer from
              the Red Sea coast (the same bundled product as Design Your Day). */}
          {offerHurghada && (
            <div className={styles.step}>
              <div className={styles.careHead}>Coming from the Red Sea?</div>
              <div
                className={`${styles.addon} ${hurg ? styles.sel : ""}`}
                onClick={() => setHurg((h) => !h)}
                role="button"
                aria-pressed={hurg}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setHurg((h) => !h);
                  }
                }}
              >
                <span className={styles.ck} aria-hidden>
                  ✓
                </span>
                <div>
                  <b className={styles.an}>End-to-end concierge transfer</b>
                  <div className={styles.ad}>
                    Coming from the sea? Your concierge collects you in Marsa Alam
                    or Hurghada and delivers you back, door to door — the private
                    car shared start to finish, on a flexible schedule of up to 48
                    hours. A special bundled rate.
                  </div>
                </div>
                <span className={styles.ax}>+€{seaPrice}</span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.summary}>
          {image ? (
            <div className={styles.sumImg}>
              <Image src={image} alt={name} fill sizes="(max-width: 880px) 92vw, 440px" />
              <div className={styles.sumImgScrim} />
              <div className={styles.sumImgCap}>
                <span className={styles.sumH}>{cardLabel}</span>
                <span className={styles.sumName}>{cardTitle}</span>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.sumH}>{cardLabel}</div>
              <div className={styles.sumName}>{cardTitle}</div>
            </>
          )}
          <a href="/reviews" className={styles.sumStars} title="Read our reviews">
            <TrustLine text={socialProof} starsClassName={styles.stars} /> ↗
          </a>
          <div className={styles.sumProof}>Private &amp; fully arranged</div>
          <div className={styles.sumPrice}>{euro(total)}</div>
          <div className={styles.sumPer}>
            {group > 1 ? euro(perPerson) + " per person · more of you, less each" : "Private, just you"}
          </div>
          {giftFeatured && giftIcon && (
            <a href="#gifts" className={styles.giftRow}>
              <span className={styles.giftRowIco} aria-hidden>
                {giftIcon({})}
              </span>
              <span className={styles.giftRowTxt}>
                Includes <b>{GIFT_DEFAULTS[giftFeatured].name}</b> — a signature gift, yours to keep.
                <span className={styles.giftRowLink}> See it →</span>
              </span>
            </a>
          )}
          {/* date — moved into the card so checkout is self-contained (matches concierge) */}
          <div className={styles.sumSub}>Your date</div>
          <input
            ref={dateInputRef}
            type="date"
            className={styles.dateInput}
            value={tripDate}
            onChange={(e) => {
              setTripDate(e.target.value);
              if (error) setError("");
            }}
          />
          <div className={styles.sumSub}>How you&apos;d like to pay</div>
          <PaymentChoice
            total={total}
            depositPercent={depositPercent}
            tripDate={tripDate || undefined}
            pay={pay}
            onPay={setPay}
          />
          <label className={styles.sumConsent}>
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
          <a
            href="#"
            className={`btn btn-primary ${styles.sumBtn}`}
            onClick={handleReserve}
            aria-disabled={loading}
          >
            {loading
              ? "Opening secure checkout…"
              : payCta(pay, total, depositPercent)}
          </a>
          {error && (
            <div role="alert" className={styles.sumError}>
              {error}
            </div>
          )}
          <PaymentReassure
            pay={pay}
            total={total}
            depositPercent={depositPercent}
            tripDate={tripDate || undefined}
            guarantee={
              <>
                <b>First hour, or we refund the rest.</b> If it isn&apos;t what we promised, tell
                us in the first hour. If we can&apos;t put it right, we stop there and refund
                what&apos;s left after costs already committed.
              </>
            }
          />
          {/* The emotional "how it feels" note sits BELOW the CTA — it reinforces the
              decision without pushing the price and Reserve button below the fold. */}
          {feelText && (
            <div className={styles.sumFeel}>
              <span className={styles.sumFeelH}>How the day feels</span>
              {feelText}
            </div>
          )}
          <div className={styles.upsell}>
            Want the whole day arranged around it? <Link href="/concierge-day">Build a Concierge Day →</Link>
          </div>
        </div>
      </div>

      <StickyBar
        name={name}
        meta={`· from ${euro(basePrice)} · private, timed against the crowds`}
        ctaHref="#book"
        ctaLabel="Reserve"
        revealOnScroll
        revealAfter={640}
        extra={
          giftFeatured && giftIcon ? (
            <a
              href="#gifts"
              className={styles.stickyGifts}
              aria-label={`Includes ${GIFT_DEFAULTS[giftFeatured].name} — see the gift`}
            >
              <span className={styles.stickyGiftIco} aria-hidden>
                {giftIcon({})}
              </span>
              <span className={styles.stickyGiftTxt}>Gift included</span>
            </a>
          ) : undefined
        }
      />
    </>
  );
}

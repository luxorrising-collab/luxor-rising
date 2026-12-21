import Image from "next/image";
import Link from "next/link";
import { reader } from "@/lib/keystatic-reader";
import { isSiteVisit, reserveHref, singleDepths, singleFrom, singleTotal } from "@/lib/single-experience";
import { experienceFrom } from "@/lib/experience-cards";
import { dayTotal, lightTotal, LIGHT_DAY_RATE, ORIGINAL_DAY_RATE } from "@/lib/pricing-math";
import { AddToDay } from "@/components/MyDay";
import { dayLength } from "@/lib/day-plan";
import { SIGNATURE_DAYS } from "@/lib/signature-days";
import b from "./BookPanels.module.css";
import PromoBadge from "@/components/PromoBadge";

/**
 * The booking block at the foot of a Luxor experience page, on the
 * experience's own photograph, with the same three buttons as the hero and the
 * price in the footer.
 *
 * Button order follows one primary action per page:
 * - a single experience: Design your day (primary) · Reserve this experience ·
 *   Add to my day — the depth is chosen in the checkout;
 * - a whole day (the featured Signature days and other day-long trips): the day
 *   is the product, so Reserve this day (primary) · Add to my day · Design your day.
 */
export default async function DesignYourDayCta({
  slug,
  name,
  image,
  variant = "panel",
}: {
  slug?: string;
  name?: string;
  image?: string;
  /** "aside": the same buttons and price as a card beside a Signature day's
   *  "what is included", so the page has one booking block, not two. */
  variant?: "panel" | "aside";
}) {
  const rules = await reader.singletons.pricingRules.read();
  const supp = (rules?.groupSupplement ?? []).map((t) => ({ minGuests: t.minGuests ?? 0, extraPerDay: t.extraPerDay ?? 0 }));
  const singleRules = {
    lightDayRate: rules?.lightDayRate ?? undefined,
    dayRate: rules?.dayRate ?? undefined,
    groupSupplement: supp,
  };
  const dep = rules?.depositPercent ?? 20;
  const eur = (n: number) => `€${n.toLocaleString("en-GB")}`;
  const from = slug ? singleFrom(slug, singleRules) : null;
  const { tier, price: dayFrom } = slug ? experienceFrom(slug) : { tier: "Adventure" as const, price: 330 };
  const what = name || "this experience";
  const isSingle = from != null;

  // the footer price: on its own (singles), or the whole day (day-long products)
  // a trip of several days (the goddess route…) is priced for all its days
  const nDays = slug ? Number((dayLength(slug) ?? "1").match(/\d+/)?.[0] ?? 1) : 1;
  const vol = (rules?.volumeDiscount ?? []).map((t) => ({ minDays: t.minDays ?? 0, discountPercent: t.discountPercent ?? 0 }));
  const dayFor = (g: number) =>
    tier === "Adventure"
      ? lightTotal(nDays, g, rules?.lightDayRate ?? LIGHT_DAY_RATE, vol)
      : dayTotal(nDays, g, tier === "Original" ? ORIGINAL_DAY_RATE : (rules?.dayRate ?? 800), vol, supp);
  const included =
    tier === "Signature"
      ? "everything included"
      : tier === "Original"
        ? "the entries and experiences included"
        : "your concierge and the must-sees included";
  const one = slug ? (isSingle ? (singleTotal(slug, 1, singleRules) ?? 0) : dayFor(1)) : 0;
  const two = slug ? (isSingle ? (singleTotal(slug, 2, singleRules) ?? 0) : dayFor(2)) : 0;

  const design = (
    <Link key="design" href="/concierge-day#design" className={`btn ${isSingle ? "btn-primary" : "btn-ghost"} btn-lg`}>
      Design your day →
    </Link>
  );
  const reserve = slug && (
    <Link key="reserve" href={reserveHref(slug)} className={`btn ${isSingle ? "btn-ghost" : "btn-primary"} btn-lg`}>
      {isSingle ? "Reserve this experience →" : "Reserve this day →"}
    </Link>
  );
  const add = slug && <AddToDay key="add" slug={slug} name={what} variant="hero" />;

  // A whole day built around a feeling (Reset Your Age…): one quiet price and
  // one Reserve, as before; the depth of the day is chosen in the next step.
  if (variant === "aside" && slug && SIGNATURE_DAYS.has(slug)) {
    const fromOne = lightTotal(1, 1, rules?.lightDayRate ?? LIGHT_DAY_RATE);
    return (
      <aside className={`${b.aside} ${image ? b.asideHasImg : ""}`}>
        {image && (
          <div className={b.asideImg}>
            <Image src={image} alt="" fill unoptimized className={b.heroImg} />
            <span className={b.heroShade} aria-hidden />
            <span className={b.asideCap}>
              <span className={b.k}>A whole private day</span>
              <b>{what}</b>
            </span>
          </div>
        )}
        {!image && <span className={b.k}>A whole private day</span>}
        <p className={b.asidePrice}>
          <span>The whole day, from</span>
          <b>{eur(fromOne)}</b> for one <PromoBadge dark />
        </p>
        <span className={b.asideNote}>
          For your whole group · transfer from the coast included. In the next step you choose how deep the day goes,
          and see the price for your group.
        </span>
        <div className={b.asideBtns}>{[reserve, add, design]}</div>
        <span className={b.asideNote}>
          Fully hosted, your concierge also arranges your stay from our{" "}
          <Link href="/private-villas" className={b.asideLink}>Premium Villa Selection →</Link>, at our partner rate,
          confirmed directly with them.
        </span>
        <span className={b.asideNote}>{dep}% today reserves it · Free cancellation until 48 hours before</span>
      </aside>
    );
  }

  if (variant === "aside" && slug) {
    return (
      <aside className={`${b.aside} ${image ? b.asideHasImg : ""}`}>
        {image && (
          <div className={b.asideImg}>
            <Image src={image} alt="" fill unoptimized className={b.heroImg} />
            <span className={b.heroShade} aria-hidden />
            <span className={b.asideCap}>
              <span className={b.k}>{nDays > 1 ? `${nDays} ${tier} days` : `A whole ${tier} day`}</span>
              <b>{what}</b>
            </span>
          </div>
        )}
        {!image && <span className={b.k}>{nDays > 1 ? `${nDays} ${tier} days` : `A whole ${tier} day`}</span>}
        <p className={b.asidePrice}>
          <span>{nDays > 1 ? `All ${nDays} days` : "The whole day"}</span>
          <b>{eur(one)}</b> for one · <b>{eur(two)}</b> for two
          {" "}
          <PromoBadge dark />
        </p>
        <span className={b.asideNote}>For your whole group · transfer from the coast included</span>
        <div className={b.asideBtns}>{[reserve, add, design]}</div>
        <span className={b.asideNote}>
          {eur(Math.round((two * dep) / 100))} today reserves it for two · Free cancellation until 48 hours before
        </span>
      </aside>
    );
  }

  return (
    <div className={b.hero}>
      {image && <Image src={image} alt="" fill sizes="(max-width: 760px) 100vw, 980px" className={b.heroImg} />}
      <span className={b.heroShade} aria-hidden />
      <div className={b.heroTx}>
        <span className={b.k}>
          {isSingle ? "On its own, or as part of a day" : nDays > 1 ? `${nDays} ${tier} days` : `A whole ${tier} day`}
        </span>
        <h3 className={b.heroTitle}>{what}</h3>
        <p className={b.heroLead}>
          {isSingle
            ? `With your concierge beside you and ${slug && isSiteVisit(slug) ? "the entry included" : "everything arranged"}.${
                slug && singleDepths(slug).length > 1
                  ? " You choose how deep it goes as you reserve."
                  : " At Signature: private, for your group alone, tips settled."
              } Or make it part of a whole private day, from ${eur(dayFrom)}.`
            : `Private, door to door from Luxor or the coast, ${included}. Reserve it as it is, add it to a longer journey, or design the whole stay around it.`}
        </p>
        {slug && <div className={b.heroBtns}>{isSingle ? [design, reserve, add] : [reserve, add, design]}</div>}
        {slug && (
          <p className={b.heroPrice}>
            <span>{isSingle ? (slug && singleDepths(slug).length > 1 ? "On its own, from" : "On its own") : nDays > 1 ? `All ${nDays} days` : "The whole day"}</span>
            <b>{eur(one)}</b> for one · <b>{eur(two)}</b> for two
            <PromoBadge dark />
            <span className={b.heroPriceSub}>
              {eur(Math.round((two * dep) / 100))} today reserves it for two · Free cancellation until 48 hours before
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

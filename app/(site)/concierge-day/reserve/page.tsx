import type { Metadata } from "next";
import { reader } from "@/lib/keystatic-reader";
import { getSocialProof } from "@/lib/social-proof";
import { getDayCatalogue } from "@/lib/day-names";
import { getReviews } from "@/lib/reviews-server";
import { SLUG_TO_TIERS, SLUG_TO_FEATURES, experienceWhere, type Tier } from "@/lib/experience-cards";
import { dayLength } from "@/lib/day-plan";
import { LIGHT_DAY_RATE } from "@/lib/pricing-math";
import { buildDepths, type ReserveDepth } from "@/lib/reserve-depths";
import { singleTier } from "@/lib/single-experience";
import { SIGNATURE_DAYS, signatureRank } from "@/lib/signature-days";
import { MAX_ONLINE_GUESTS } from "@/lib/group-size";
import ReserveFlow, { type ReserveExp } from "@/components/reserve/ReserveFlow";

export const metadata: Metadata = {
  title: "Reserve your day",
  description: "Reserve your private day in Luxor, step by step. Free cancellation until 48 hours before.",
  robots: { index: false, follow: true },
};

const SLUG_RE = /^[a-z0-9-]{2,80}$/;
// The whole days built around a feeling (one list: lib/signature-days).
const FEATURED_DAYS = SIGNATURE_DAYS;

export default async function ReservePage({
  searchParams,
}: {
  searchParams: Promise<{ depth?: string; single?: string; pick?: string; guests?: string }>;
}) {
  const sp = await searchParams;
  const [rules, page, settings, socialProof, catalogue, all, reviews] = await Promise.all([
    reader.singletons.pricingRules.read(),
    reader.singletons.conciergeDayPage.read(),
    reader.singletons.siteSettings.read(),
    getSocialProof(),
    getDayCatalogue(),
    reader.collections.experiences.all(),
    getReviews().catch(() => []),
  ]);

  const depths = buildDepths(page, rules);

  // Every experience a day can hold, with the lowest day that includes it.
  const bySlug = new Map(all.map((e) => [e.slug, e.entry]));
  const listed: ReserveExp[] = Object.entries(SLUG_TO_TIERS)
    .filter(([slug]) => bySlug.get(slug)?.isActive && catalogue[slug])
    .map(([slug, tiers]) => {
      const entry = bySlug.get(slug)!;
      const low: Tier = tiers.includes("Adventure") ? "Adventure" : tiers.includes("Original") ? "Original" : "Signature";
      return {
        slug,
        name: catalogue[slug].name,
        title: String(entry.title ?? "").replace(/^"|"$/g, ""),
        img: (entry.heroImage as string | undefined) || "/images/experiences/karnak-at-dawn-hero.jpg",
        hook: String(entry.hook ?? "").replace(/\s+/g, " ").trim(),
        low,
        wholeDay: !!dayLength(slug),
        single: singleTier(slug),
        transfer: slug === "hurghada-to-luxor-crossing" || slug === "private-airport-pickup",
        features: SLUG_TO_FEATURES[slug] ?? [],
        where: experienceWhere(slug),
        // the whole days built around a feeling carry their own moments into the checkout
        moments: FEATURED_DAYS.has(slug)
          ? ((entry.takenCareOf ?? []) as { title: string; note?: string | null }[]).map((t) => ({ title: t.title, note: t.note || "" }))
          : undefined,
      };
    });

  // the whole Signature days in their one order (Reset Your Age first), each
  // in the place the list gives the Signature days
  const sigSorted = listed.filter((e) => SIGNATURE_DAYS.has(e.slug)).sort((a, b) => signatureRank(a.slug) - signatureRank(b.slug));
  let k = 0;
  const exps = listed.map((e) => (SIGNATURE_DAYS.has(e.slug) ? sigSorted[k++] : e));

  const single = sp.single && SLUG_RE.test(sp.single) && singleTier(sp.single) ? sp.single : undefined;
  const pick = sp.pick && SLUG_RE.test(sp.pick) && exps.some((e) => e.slug === sp.pick) ? sp.pick : undefined;
  const g = Number(sp.guests);
  const guests = Number.isInteger(g) && g >= 1 && g <= MAX_ONLINE_GUESTS ? g : undefined;
  const depth: ReserveDepth["key"] | undefined =
    sp.depth === "adventure" || sp.depth === "original" || sp.depth === "signature" ? sp.depth : undefined;

  // One short guest line per step, from the published reviews.
  const quotes = reviews
    .map((r) => ({ quote: (r.pullQuote || r.quote || "").replace(/\s+/g, " ").trim(), name: r.author, where: r.location }))
    .filter((r) => r.quote.length > 30 && r.quote.length < 200)
    .slice(0, 6);

  return (
    <ReserveFlow
      depths={depths}
      exps={exps}
      rules={{
        dayRate: rules?.dayRate ?? 800,
        lightDayRate: rules?.lightDayRate ?? LIGHT_DAY_RATE,
        depositPercent: rules?.depositPercent ?? 20,
        volumeDiscount: (rules?.volumeDiscount ?? []).map((t) => ({
          minDays: t.minDays ?? 0,
          discountPercent: t.discountPercent ?? 0,
        })),
        groupSupplement: (rules?.groupSupplement ?? []).map((t) => ({
          minGuests: t.minGuests ?? 0,
          extraPerDay: t.extraPerDay ?? 0,
        })),
      }}
      initial={{ depth, single, pick, guests }}
      socialProof={socialProof}
      whatsappNumber={settings?.whatsappNumber || ""}
      quotes={quotes}
    />
  );
}

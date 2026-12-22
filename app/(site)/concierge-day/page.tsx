import HashLanding from "@/components/HashLanding";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import Reveal from "@/components/Reveal";
import Faq from "@/components/Faq";
import type { ExpSupplementTier } from "@/components/DayConfigurator";
import DepthChooser from "@/components/DepthChooser";
import { buildDepths } from "@/lib/reserve-depths";
import { reserveHref, singleFrom } from "@/lib/single-experience";
import { dayTotal, lightTotal, LIGHT_DAY_RATE, ORIGINAL_DAY_RATE } from "@/lib/pricing-math";
import { experienceFrom } from "@/lib/experience-cards";
import JsonLd from "@/components/JsonLd";
import GalleryMosaic from "@/components/GalleryMosaic";
import ValueStack from "@/components/ValueStack";
import ConsigliereSection from "@/components/ConsigliereSection";
import HeroShow, { type HeroShowItem } from "@/components/HeroShow";
import GiftsSectionServer from "@/components/GiftsSectionServer";
import TestimonialsCarousel from "@/components/TestimonialsCarousel";
import SignatureBlock, { type SignatureCard } from "@/components/SignatureBlock";
import { TIER_FROM } from "@/lib/experience-cards";
import ExperienceGrid from "@/components/ExperienceGrid";
import ConciergeChat from "@/components/ConciergeChat";
import PrincipleList from "@/components/PrincipleList";
import DayHoldSlideshow from "@/components/DayHoldSlideshow";
import { buildJourneyCards } from "@/lib/journey-cards";
import { withAspect, withPreviews } from "@/lib/image-aspect";
import { DayCountProvider } from "@/components/DayCount";
import { buildConciergeDayCards } from "@/lib/experience-cards";
import { reader } from "@/lib/keystatic-reader";
import { getFinalPriceMap } from "@/lib/pricing";
import { getSocialProof } from "@/lib/social-proof";
import { VALUE_LINES } from "@/lib/value-lines";
import ViewItemTracker from "@/components/analytics/ViewItemTracker";
import styles from "./ConciergeDayPage.module.css";
import { mixIn, REAL_DAY } from "@/lib/real-clips";
import TrustLine from "@/components/TrustLine";

// Christmas 1+1 prices are baked into this page; re-render hourly so they switch off after lib/promo.ts endsAt.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "The Signature Concierge Day",
  description:
    "A private day in Luxor, door to door from Hurghada or Marsa Alam and timed before the crowds — your own Egyptologist, the Nile or the desert, and nothing to arrange. From €330.",
};

// The curated experience cards, hover clips, icons and tier/feature data now
// live in @/lib/experience-cards (buildConciergeDayCards), shared with the
// experience pages so the gallery and their slideshows look identical.

const GALLERY = [
  { image: "/images/experiences/karnak-at-dawn-hero.jpg", caption: "Karnak, before the crowds" },
  { image: "/images/experiences/valley-of-the-kings-hero.jpg", caption: "Into the royal tombs" },
  { image: "/images/desert-stargazing-dune.jpg", caption: "The desert sky, far from everything" },
  { image: "/images/experiences/felucca-sunset-sail-hero.jpg", caption: "The Nile at golden hour" },
  { image: "/images/desert-dinner-table.jpg", caption: "A private table in the dunes" },
  { image: "/images/experiences/medinet-habu-hero.jpg", caption: "Colour still on the walls" },
  { image: "/images/experiences/balloon-hero.jpg", caption: "Dawn over Luxor" },
  { image: "/images/experiences/nile-dinner-cruise-hero.jpg", caption: "Dinner on the river" },
  { image: "/images/experiences/camel-bedouin-breakfast-hero.jpg", caption: "Breakfast at the desert's edge" },
];

const SECTION_FALLBACK = [
  "contrast",
  "mechanism",
  "dayFeel",
  "experiences",
  "consigliere",
  "builder",
  "gifts",
  "valueStack",
  "socialProof",
  "guarantee",
  "scarcity",
  "gallery",
  "threshold",
  "finalCta",
  "multiDay",
  "faq",
];

export default async function ConciergeDayPage() {
  const [page, pricingRules, experiences, product, priceMap, socialProof, settings] = await Promise.all([
    reader.singletons.conciergeDayPage.read(),
    reader.singletons.pricingRules.read(),
    reader.collections.experiences.all(),
    reader.singletons.productPageSettings.read(),
    getFinalPriceMap(),
    getSocialProof(),
    reader.singletons.siteSettings.read(),
  ]);

  const FAQ_ITEMS = (page?.faq ?? []).map((f) => ({ q: f.question, a: f.answer }));

  // Reviews are shared with the product pages (edited once, in Keystatic). Shown
  // here too, gated the same way — sample reviews render with a note but emit no
  // structured data until reviewsVerified is switched on.
  const reviews = (product?.testimonials ?? []).filter((t) => t.quote && t.author);
  const reviewsVerified = product?.reviewsVerified ?? false;

  // Real single-experience prices, pulled from the live catalogue so the
  // "assemble it yourself" comparison always reflects what these actually cost.
  const priceBySlug = (slug: string) =>
    priceMap.get(slug) ?? experiences.find((e) => e.slug === slug)?.entry.basePrice ?? 0;

  // À-la-carte price map for the builder's "see full breakdown" — sourced from
  // the SAME live product prices, so the breakdown and the value-stack always
  // agree and update from Keystatic. Keys match the builder's plan wording
  // (substring match); order preserved. Pure services/add-ons that aren't
  // standalone catalogue products keep sensible fixed values.
  // Third element = estimate: not a standalone active à-la-carte product, so its
  // price is shown flagged "(estimate)" in the breakdown.
  const alaCartePrices: [string, number, boolean?][] = [
    ["Medinet", priceBySlug("medinet-habu")],
    ["Karnak", priceBySlug("karnak-at-dawn")],
    ["Hatshepsut", priceBySlug("hatshepsut-temple")],
    ["Luxor Temple", priceBySlug("luxor-temple")],
    ["Valley of the Kings", priceBySlug("valley-of-the-kings")],
    ["Deir el-Shelwit", priceBySlug("deir-el-shelwit")],
    ["Colossi", priceBySlug("colossi-of-memnon")],
    ["Valley of the Workers", priceBySlug("deir-el-medina")],
    ["felucca", priceBySlug("felucca-sunset-sail")],
    ["sail on the Nile", priceBySlug("felucca-sunset-sail")],
    ["Sunset sail", priceBySlug("felucca-sunset-sail")],
    ["picnic", priceBySlug("private-desert-safari")],
    ["choosing", priceBySlug("private-desert-safari")],
    ["Desert rally", priceBySlug("private-desert-safari")],
    ["night in Luxor", priceBySlug("luxor-by-night")],
    ["photoshoot", 120, true],
    ["balloon", priceBySlug("hot-air-balloon-luxor")],
    ["Sailing lesson", priceBySlug("sailing-lesson-nile")],
    // Egyptologist and private car/driver are deliberately NOT priced — they're
    // part of the "handled, priceless" layer, never a declared line-item cost.
    ["Hurghada", priceBySlug("hurghada-to-luxor-crossing")],
  ];

  // Brand titles for the signature experiences in the breakdown — the place name
  // stays the clear label, the poetic product title (e.g. "Begin where the world
  // began.") shows as a small italic subtitle. Services/add-ons stay plain.
  const brandBySlug = (slug: string) =>
    experiences.find((e) => e.slug === slug)?.entry.title ?? "";
  const alaCarteBrands: [string, string][] = [
    ["Medinet", brandBySlug("medinet-habu")],
    ["Karnak", brandBySlug("karnak-at-dawn")],
    ["Hatshepsut", brandBySlug("hatshepsut-temple")],
    ["Luxor Temple", brandBySlug("luxor-temple")],
    ["Valley of the Kings", brandBySlug("valley-of-the-kings")],
    ["Deir el-Shelwit", brandBySlug("deir-el-shelwit")],
    ["Valley of the Workers", brandBySlug("deir-el-medina")],
    ["Sunset sail", brandBySlug("felucca-sunset-sail")],
    ["sail on the Nile", brandBySlug("felucca-sunset-sail")],
    ["felucca", brandBySlug("felucca-sunset-sail")],
    ["night in Luxor", brandBySlug("luxor-by-night")],
    ["balloon", brandBySlug("hot-air-balloon-luxor")],
    ["Sailing lesson", brandBySlug("sailing-lesson-nile")],
  ];
  // Each experience's REAL per-guest supplement, from its own product — so the
  // à-la-carte breakdown prices the party exactly as the single-experience pages do.
  const supBySlug = (slug: string): ExpSupplementTier[] =>
    (experiences.find((e) => e.slug === slug)?.entry.groupSupplement ?? []).map((t) => ({
      minGuests: t.minGuests ?? 0,
      extraPerGuest: t.extraPerGuest ?? 0,
    }));
  const alaCarteSupplements: [string, ExpSupplementTier[]][] = [
    ["Medinet", supBySlug("medinet-habu")],
    ["Karnak", supBySlug("karnak-at-dawn")],
    ["Hatshepsut", supBySlug("hatshepsut-temple")],
    ["Luxor Temple", supBySlug("luxor-temple")],
    ["Valley of the Kings", supBySlug("valley-of-the-kings")],
    ["Deir el-Shelwit", supBySlug("deir-el-shelwit")],
    ["Colossi", supBySlug("colossi-of-memnon")],
    ["Valley of the Workers", supBySlug("deir-el-medina")],
    ["felucca", supBySlug("felucca-sunset-sail")],
    ["sail on the Nile", supBySlug("felucca-sunset-sail")],
    ["Sunset sail", supBySlug("felucca-sunset-sail")],
    ["picnic", supBySlug("private-desert-safari")],
    ["choosing", supBySlug("private-desert-safari")],
    ["Desert rally", supBySlug("private-desert-safari")],
    ["night in Luxor", supBySlug("luxor-by-night")],
    ["balloon", supBySlug("hot-air-balloon-luxor")],
    ["Sailing lesson", supBySlug("sailing-lesson-nile")],
    ["Hurghada", supBySlug("hurghada-to-luxor-crossing")],
  ];
  const named = (name: string, slug: string) => ({
    name,
    price: priceBySlug(slug),
    subtitle: brandBySlug(slug),
  });
  // A free signature bonus (counted like the builder: priced into the "assemble
  // it yourself" total, but not counted in the "N experiences" headline).
  const bonusOf = (name: string, slug: string) => ({ ...named(name, slug), bonus: true });
  // A counted experience with no standalone price (mirrors the builder's plan).
  const freeExp = (name: string, subtitle: string) => ({ name, price: 0, subtitle });
  // Mirrors the builder's "see full breakdown" (default Medinet journey) so the
  // price anchor and the checkout breakdown always compare the same products,
  // named the same and priced from the live catalogue.
  // [day 1, day-2 additions, day-3 additions, day-4 additions]
  const experiencePlan = [
    [
      named("Medinet Habu", "medinet-habu"),
      named("Hatshepsut Temple", "hatshepsut-temple"),
      named("Sunset sail on the Nile", "felucca-sunset-sail"),
    ],
    [
      named("Valley of the Kings", "valley-of-the-kings"),
      named("Karnak at dawn", "karnak-at-dawn"),
      named("Luxor Temple", "luxor-temple"),
      named("Desert sunset picnic", "private-desert-safari"),
    ],
    [
      named("Colossi of Memnon", "colossi-of-memnon"),
      named("A night in Luxor city", "luxor-by-night"),
      freeExp("Authentic local contacts", "Hosts, artisans & storytellers, introduced for you"),
      bonusOf("The Hidden Temple of the Divine Feminine", "deir-el-shelwit"),
    ],
    [
      named("Valley of the Workers — Deir el-Medina", "deir-el-medina"),
      named("Hot-air balloon at dawn", "hot-air-balloon-luxor"),
      bonusOf("Sailing lesson on the Nile", "sailing-lesson-nile"),
    ],
  ];
  // "Everything handled for you" — shown as priceless/timeless value, never a
  // euro figure, so we never publish what a guide, guard or car actually costs.
  // The shared single-experience value lines lead, then the operational layer.
  const perDayServices = [
    ...VALUE_LINES.map(([name, worth]) => ({ name, worth })),
    { name: "A signature gift, chosen for you and locally made", worth: "to keep" },
  ];
  const oneOffServices = [
    { name: "A concierge managing every hour of it", worth: "priceless" },
    { name: "Temple guards opening doors a bus never gets", worth: "priceless" },
    { name: "Private air-conditioned car & driver", worth: "effortless" },
    { name: "Monument entries, timed before the crowds", worth: "seamless" },
    { name: "A licensed Egyptologist too, at the monuments", worth: "priceless" },
    { name: "Personal trip design & every reservation made", worth: "priceless" },
  ];

  // Images are CMS-editable via the Concierge Day page singleton, with the
  // original hardcoded sets kept as fallbacks so nothing breaks if a field is empty.
  const heroFromCms = (page?.heroImages ?? []).filter((s): s is string => !!s);
  const heroBgList =
    heroFromCms.length > 0
      ? heroFromCms
      : ["/images/nile-river-solo.jpg", "/images/west-bank-dawn.jpg", "/images/karnak-columns-detail.jpg"];
  const dreamImg = page?.dreamImage || "/images/karnak-columns-detail.jpg";

  // Cinematic hero: keep the static hero images in their order, but interleave
  // the brand film's short clips between them (same HeroShow logic, tint and
  // max-length playback as the individual product pages). Stargazing leads and
  // the stargazing/desert scenes recur; object-position centres each subject on
  // a tall mobile crop. A short run of clips tails the sequence before it loops.
  const dayClip = (src: string, poster: string, position: string) => ({
    type: "video" as const,
    src,
    poster,
    position,
  });
  const dayClips = {
    stargazing: dayClip("/videos/desert/desert-stars.mp4", "/videos/desert/desert-stars-poster.jpg", "46% 45%"),
    stargazing2: dayClip("/videos/desert/couple-stars.mp4", "/videos/desert/couple-stars-poster.jpg", "40% 46%"),
    desert: dayClip("/videos/desert/desert-camp.mp4", "/videos/desert/desert-camp-poster.jpg", "36% 45%"),
    felucca: dayClip("/videos/nile/felucca.mp4", "/videos/nile/felucca-poster.jpg", "30% 45%"),
    yoga: dayClip("/videos/temple/yoga.mp4", "/videos/temple/yoga-poster.jpg", "50% 40%"),
    table: dayClip("/videos/temple/table.mp4", "/videos/temple/table-poster.jpg", "50% 50%"),
    welcome: dayClip("/videos/temple/entering.mp4", "/videos/temple/entering-poster.jpg", "34% 45%"),
    drive: dayClip("/videos/temple/driven.mp4", "/videos/temple/driven-poster.jpg", "50% 45%"),
    desertPose: dayClip("/videos/desert/yoga.mp4", "/videos/desert/yoga-poster.jpg", "50% 40%"),
    balloon: dayClip("/videos/sky/balloon.mp4", "/videos/sky/balloon-poster.jpg", "68% 45%"),
    coupleBalloons: dayClip("/videos/sky/couple-balloons.mp4", "/videos/sky/couple-balloons-poster.jpg", "38% 45%"),
  };
  // One clip paired with each static image, leading on the stargazing scene;
  // any image past the list simply falls back to the desert yoga pose.
  // One clip per static image, strictly alternating image→clip so no two clips
  // ever play back-to-back — a run of clips overloads video decoding and the
  // last one freezes on its poster. The remaining motifs live in the gallery.
  // Real footage from the day (graded, stabilised, cropped 16:9, gently slowed)
  // crossfading between the static hero images — same HeroShow tint and timing.
  void dayClips;
  // Each also has a copy pre-cropped to the tall phone frame (/videos/real/m/).
  const realClip = (name: string, position = "50% 50%") => ({
    ...dayClip(`/videos/real/${name}.mp4`, `/videos/real/${name}-poster.jpg`, position),
    mobileSrc: `/videos/real/m/${name}.mp4`,
  });
  const daySeq = [
    realClip("stargazing"),
    realClip("felucca"),
    realClip("balloon"),
    realClip("desert"),
    realClip("yoga"),
    realClip("table"),
    realClip("welcome"),
    realClip("coupleBalloons"),
  ];
  const heroMedia: HeroShowItem[] = [];
  heroBgList.forEach((src, i) => {
    heroMedia.push({ type: "image", src });
    heroMedia.push(daySeq[i] ?? dayClips.desertPose);
  });
  // Tail the remaining clips (the stargazing/desert repeats + the desert pose)
  // so every motif shows even when there are fewer images than clips.
  for (let j = heroBgList.length; j < daySeq.length; j++) heroMedia.push(daySeq[j]);
  // The canonical Design-Your-Day gallery cards — shared with the experience
  // pages' slideshows so the two always look identical. Mirrors the CMS
  // experiences when set, else the curated fallback.
  // The "How your day flows" slideshow is switchable in the CMS; its steps also
  // feed the "Your day, start to finish" list inside each booking card.
  const journeyCards = page?.dayJourneyShow ? withAspect(buildJourneyCards(page?.dayJourney ?? [])) : [];
  // The signature experiences: shown once on this page, as one block.
  // The order here is the order of the cards: Reset Your Age (feel "Wonder")
  // always leads (lib/signature-days SIGNATURE_ORDER), then Reality Hunting
  // (the property viewing day, from the Adventure day, not a Signature day).
  const FOR_WHOM: Record<string, string> = {
    "reset-your-age": "For a new beginning",
    "reality-hunting": "For a home in Egypt",
    "ancient-journey": "For seekers of knowledge",
    "like-an-eagle": "For free spirits",
    "isis-and-osiris-honeymoon": "For couples & honeymoons",
    "initiation-to-power": "For those who lead",
    "the-return": "For a homecoming",
  };
  const FEEL: Record<string, SignatureCard["feel"]> = {
    "reality-hunting": "Reality",
    "initiation-to-power": "Power",
    "isis-and-osiris-honeymoon": "Love",
    "like-an-eagle": "Freedom",
    "ancient-journey": "Knowledge",
    "the-return": "Return",
    "reset-your-age": "Wonder",
  };
  // "Read more" on the signature card: each product's hero text, condensed.
  const SUMMARY: Record<string, string> = {
    "reality-hunting":
      "A property viewing day in Hurghada or Luxor with your own concierge. Choose homes in our search; we book and confirm the viewings, drive you between them, stay beside you at each one and tell you plainly what we think, with every word interpreted in Arabic from the Original day. You decide; the licensed agency makes the offer. Between viewings, you live the place you might call home.",
    "initiation-to-power":
      "Egypt's kings did not hold power, they embodied it, and the Egyptians believed the same power lives in everyone. Stand where it was renewed, speak the old words in stone chambers built to carry a voice, and take the principles of the kingdom home to live.",
    "isis-and-osiris-honeymoon":
      "Isis searched the whole land for Osiris and gathered what had been broken. Live Egypt's great love story as the two of you: the Nile turning gold, her hidden temple in the quiet, a table under the stars, and the world kept at a distance.",
    "like-an-eagle":
      "The Egyptians gave the sky to the falcon Horus, who saw the whole land at once, and pictured the soul as a bird, free to fly into the light. In the open desert, under sail on the Nile and over Luxor at dawn, you find the same freedom. Within.",
    "ancient-journey":
      "The Egyptians believed the soul could rise to the luminous state they called the akh, and Luxor was built as the map of that ascent: the living city on the side of the sunrise, eternity on the side of the sunset, the Nile between. Walk it as the soul's journey home.",
    "the-return":
      "For many people, arriving in Luxor feels like coming home. The Egyptians built this city around returns: the first land rising from the water, the soul flying back by night, the sun coming back every morning. A slow day to come back to your centre after a hard season, and take your own seat again.",
    "reset-your-age":
      "Reset your age, in Luxor. Not a promise about the years: a way of meeting the day the way a child does, with wonder and joy. Begin again at Medinet Habu, find the Hidden Temple of the Divine Feminine, meet Hatshepsut and celebrate on the Nile at sunset. Add days to rest in the Valley of the Kings and venture on to Aswan and Dendera.",
  };
  // The essence of each day in one or two lines, and six labels: why come, and
  // what is taken care of (from each product's own claims and "What we take care of").
  const ESSENCE: Record<string, string> = {
    "reality-hunting":
      "See the homes you chose in Hurghada or Luxor with your own concierge, and live the place between viewings: the Red Sea, the temples, the Nile.",
    "initiation-to-power":
      "Egypt's kings did not hold power, they embodied it. Stand where it was renewed, speak the old words in stone, and find the same kingdom within you.",
    "isis-and-osiris-honeymoon":
      "Egypt's great love story, lived by the two of you: the Nile turning gold, her hidden temple in the quiet, and a table under the stars.",
    "like-an-eagle":
      "The view of the falcon, who saw the whole land at once: the open desert, a full sail on the Nile, and Luxor from the air at dawn.",
    "ancient-journey":
      "Luxor, walked as a map of the soul's journey: the living city where the sun rises, eternity where it sets, and the river crossing between.",
    "the-return":
      "For many, arriving in Luxor feels like coming home. A slow day back to your centre: where the world began, the painted tombs, and the Nile at golden hour.",
    "reset-your-age":
      "Reset your age, in Luxor: a day back to the present moment, the inner child and a new direction. Begin again, meet the divine feminine, celebrate on the Nile.",
  };
  const LABELS: Record<string, string[]> = {
    "reality-hunting": ["Your viewings, booked", "Private car, door to door", "Your concierge at every home", "An honest view", "Life around it, between viewings", "Interpreting in Arabic from Original"],
    "initiation-to-power": ["The kingdom within", "Words that create", "Your voice in the stone", "Principles to live by", "The quiet hours", "Egyptologist on request"],
    "isis-and-osiris-honeymoon": ["Egypt's great love story", "Her hidden temple, just you two", "The Nile at golden hour", "A table under the stars", "The world kept at a distance", "Your story, captured"],
    "like-an-eagle": ["The falcon's view", "Into the open desert", "Rise over Luxor at dawn", "Choices, not a timetable", "Horses, camels or your own feet", "Door to door"],
    "ancient-journey": ["Luxor as a map of the soul", "Sunrise to sunset, east to west", "The knowledge behind the stone", "The crossing, by water", "Time alone where it matters", "Egyptologist on request"],
    "the-return": ["Coming home to Luxor", "Where the world began", "Back to your centre", "The Nile at golden hour", "Time to sit, not just to see", "Egyptologist on request"],
    "reset-your-age": ["Begin again", "Your vision, said aloud", "The hidden temple of the divine feminine", "A celebration on the Nile", "On foot, at your pace", "More days: the Valley, Aswan & Dendera"],
  };
  const signatureCards: SignatureCard[] = Object.keys(FOR_WHOM)
    .map((slug) => experiences.find((e) => e.slug === slug))
    .filter((e): e is NonNullable<typeof e> => !!e && !!e.entry.isActive)
    .map(({ slug, entry }) => ({
      slug,
      name: entry.name || entry.title,
      line: ESSENCE[slug] || (entry.shareLine || "").replace(/^"|"$/g, ""),
      forWhom: FOR_WHOM[slug],
      feel: FEEL[slug],
      labels: LABELS[slug],
      summary: SUMMARY[slug],
      care: (entry.takenCareOf ?? []).map((t) => ({ title: t.title, note: t.note || undefined })),
      own:
        slug === "reality-hunting"
          ? {
              tag: "Property viewing day",
              from: experienceFrom(slug).price,
              reserveHref: "/property",
              reserveLabel: "Choose homes to view →",
              discoverLabel: "Discover the day →",
            }
          : undefined,
    }));
  const singleRules = {
    lightDayRate: pricingRules?.lightDayRate ?? undefined,
    groupSupplement: (pricingRules?.groupSupplement ?? []).map((t) => ({
      minGuests: t.minGuests ?? 0,
      extraPerDay: t.extraPerDay ?? 0,
    })),
  };
  // The 1-day price for two guests on each depth, for the booking posters.
  const gs = singleRules.groupSupplement;
  const forTwo = {
    adventure: lightTotal(1, 2, pricingRules?.lightDayRate ?? LIGHT_DAY_RATE),
    original: dayTotal(1, 2, ORIGINAL_DAY_RATE, [], gs),
    signature: dayTotal(1, 2, pricingRules?.dayRate ?? 800, [], gs),
  };
  const bookFor = (slug: string) => {
    const from = singleFrom(slug, singleRules);
    const href = reserveHref(slug);
    if (from != null) return { href, label: `Book alone · from €${from}` };
    const tier = experienceFrom(slug).tier;
    return { href, label: `Reserve as ${tier === "Signature" ? "a" : "an"} ${tier} day →` };
  };
  // The whole Signature days have their own block above: not repeated here.
  const sigSlugs = new Set(Object.keys(FOR_WHOM));
  const expCards = (await withPreviews(buildConciergeDayCards({ cmsExperiences: page?.experiences, experiences })))
    .filter((c) => !c.slug || !sigSlugs.has(c.slug))
    .map((c) => (c.slug ? { ...c, book: bookFor(c.slug) } : c));
  // The same cards for the phone slideshow, in the order that sells the day:
  // Medinet Habu, Karnak, the felucca, the Valley of the Kings, then the rest.
  const STRIP_FIRST = [
    "medinet-habu",
    "karnak-at-dawn",
    "felucca-sunset-sail",
    "valley-of-the-kings",
    "hatshepsut-temple",
    "hot-air-balloon-luxor",
    "luxor-temple",
    "private-desert-safari",
    "luxor-by-night",
    "deir-el-shelwit",
    "nile-dinner-cruise",
  ];
  const rank = (slug?: string) => {
    const i = slug ? STRIP_FIRST.indexOf(slug) : -1;
    return i < 0 ? STRIP_FIRST.length : i;
  };
  const stripCards = expCards
    .map((c, i) => ({ c, i }))
    .sort((a, b) => rank(a.c.slug) - rank(b.c.slug) || a.i - b.i)
    .map((x) => x.c);
  const baseGallery =
    (page?.gallery ?? []).length > 0
      ? page!.gallery.map((g) => ({ image: g.image ?? "", caption: g.caption }))
      : GALLERY;
  // The mosaic keeps every photo AND every clip. Real footage from the day
  // leads (distinct single scenes, graded and stabilised, each captioned),
  // followed by the original brand-film clips.
  const galleryClips = [
    { video: "/videos/real/g/dawn.mp4", poster: "/videos/real/g/dawn-poster.jpg", caption: "Moments from a Luxor Rising day" },
    { video: "/videos/real/g/felucca.mp4", poster: "/videos/real/g/felucca-poster.jpg", caption: "The Nile, by felucca" },
    { video: "/videos/real/g/medinet.mp4", poster: "/videos/real/g/medinet-poster.jpg", caption: "Hieroglyphs cut in stone" },
    { video: "/videos/real/g/fields.mp4", poster: "/videos/real/g/fields-poster.jpg", caption: "Green fields at first light" },
    { video: "/videos/real/g/columns.mp4", poster: "/videos/real/g/columns-poster.jpg", caption: "Among the great columns" },
    { video: "/videos/real/g/water.mp4", poster: "/videos/real/g/water-poster.jpg", caption: "Still water at first light" },
    { video: "/videos/real/g/shrine.mp4", poster: "/videos/real/g/shrine-poster.jpg", caption: "A painted temple ceiling" },
    { video: "/videos/real/g/village.mp4", poster: "/videos/real/g/village-poster.jpg", caption: "A village at dusk" },
    { video: "/videos/real/g/desert.mp4", poster: "/videos/real/g/desert-poster.jpg", caption: "The desert at dusk" },
    { video: "/videos/desert/desert-stars.mp4", poster: "/videos/desert/desert-stars-poster.jpg", caption: "Under the desert stars" },
    { video: "/videos/nile/felucca.mp4", poster: "/videos/nile/felucca-poster.jpg", caption: "Take the tiller on the Nile" },
    { video: "/videos/sky/balloon.mp4", poster: "/videos/sky/balloon-poster.jpg", caption: "Dawn over Luxor, from the air" },
    { video: "/videos/sky/couple-balloons.mp4", poster: "/videos/sky/couple-balloons-poster.jpg", caption: "The two of you, as the balloons rise" },
    { video: "/videos/desert/couple-stars.mp4", poster: "/videos/desert/couple-stars-poster.jpg", caption: "Two of you, under the Milky Way" },
    { video: "/videos/desert/desert-camp.mp4", poster: "/videos/desert/desert-camp-poster.jpg", caption: "A private table in the dunes" },
    { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A hand-picked local table" },
    { video: "/videos/temple/yoga.mp4", poster: "/videos/temple/yoga-poster.jpg", caption: "Stillness, before the day begins" },
    { video: "/videos/temple/entering.mp4", poster: "/videos/temple/entering-poster.jpg", caption: "Walked in, before the crowds" },
    { video: "/videos/temple/driven.mp4", poster: "/videos/temple/driven-poster.jpg", caption: "The quiet drive out" },
    { video: "/videos/desert/yoga.mp4", poster: "/videos/desert/yoga-poster.jpg", caption: "A quiet moment in the sand" },
  ];
  const galleryItems: { image?: string; video?: string; poster?: string; caption?: string; vertical?: boolean; sound?: boolean }[] = [];
  // Our own tall day clips mixed in among the photos at the front, the earlier clips after.
  galleryItems.push(...mixIn<(typeof galleryItems)[number], (typeof galleryItems)[number]>(baseGallery, REAL_DAY), ...galleryClips);
  const builderImages = {
    journeyMedinet: page?.builderJourneyMedinetImage || undefined,
    journeyKarnak: page?.builderJourneyKarnakImage || undefined,
    journeyBalloon: page?.builderJourneyBalloonImage || undefined,
    journeyLight: page?.builderJourneyLightImage || undefined,
    // Adventure is your concierge on the ground — so its card shows him, face on.
    concierge: product?.consigliereImage || undefined,
    sunsetNile: page?.builderSunsetNileImage || undefined,
    sunsetPicnic: page?.builderSunsetPicnicImage || undefined,
    sunsetCustom: page?.builderSunsetCustomImage || undefined,
  };

  // Section order + visibility come from Keystatic (drag to reorder there).
  const orderedFromCms = (page?.sections ?? [])
    .filter((s) => s.visible !== false && s.section)
    .map((s) => s.section as string);
  const orderedKeys = orderedFromCms.length > 0 ? orderedFromCms : SECTION_FALLBACK;
  // When the "feel of it" section has no phases, drop the empty phase grid and
  // its bordered footnote — the note stands in as the section's centred lead.
  const hasDayShapeSteps = (page?.dayShapeSteps?.length ?? 0) > 0;

  const sectionMap: Record<string, ReactNode> = {
    contrast: (
      <section key="contrast" className={styles.problemDark}>
        <Reveal className="wrap-narrow center">
          <span className="eyebrow">{page?.contrastEyebrow}</span>
          <h2 className="display">{page?.contrastTitle}</h2>
          {(page?.contrastLead ?? "")
            .split(/\n{2,}/)
            .map((para) => para.trim())
            .filter(Boolean)
            .map((para, i) => (
              <p className="lead" key={i} style={{ marginTop: i === 0 ? "1rem" : "0.9rem" }}>
                {para}
              </p>
            ))}
        </Reveal>
      </section>
    ),
    mechanism: (
      <section key="mechanism" className={styles.mech}>
        <Reveal className="wrap-narrow">
          <div className="center">
            <span className="eyebrow">{page?.mechanismEyebrow}</span>
            <h2 className="display">{page?.mechanismTitle}</h2>
          </div>
          <p className={styles.mechText}>{page?.mechanismText}</p>
          {page?.mechanismNote && <p className={styles.mechNote}>{page.mechanismNote}</p>}
        </Reveal>
      </section>
    ),
    dayShape: (
      <section
        key="dayShape"
        style={{
          background: "var(--color-paper)",
          ...(journeyCards.length > 0 && { paddingBottom: 0 }),
        }}
      >
        <Reveal className="wrap-narrow">
          {/* No marginBottom here: the phase grid owns the gap below (its
              own margin-top), so the intro and grid aren't doubly spaced. */}
          <div className="center">
            <span className="eyebrow">{page?.dayShapeEyebrow}</span>
            {/* A double headline: what the day gives first, then how it is built. */}
            {page?.dayShapeKicker && (
              <>
                <h2 className="display">{page.dayShapeKicker}</h2>
                {page?.dayShapeKickerText && (
                  <p className="lead" style={{ marginTop: ".9rem", maxWidth: "46ch", marginInline: "auto", textWrap: "balance" }}>
                    {page.dayShapeKickerText}
                  </p>
                )}
              </>
            )}
            <h2 className="display" style={page?.dayShapeKicker ? { marginTop: "clamp(2.2rem, 5vw, 3.2rem)" } : undefined}>
              {page?.dayShapeTitle}
            </h2>
            {page?.dayShapeLead && (
              <p className="lead" style={{ marginTop: ".9rem", maxWidth: "62ch", marginInline: "auto" }}>
                {page.dayShapeLead}
              </p>
            )}
            {/* With no phases to list, the note becomes the section's own lead —
                centred under the title, not a bordered footnote hanging under an
                empty grid. */}
            {!hasDayShapeSteps && page?.dayShapeNote && (
              <p className="lead" style={{ marginTop: "1rem", maxWidth: "60ch", marginInline: "auto" }}>
                {page.dayShapeNote}
              </p>
            )}
          </div>
          {hasDayShapeSteps && (
            <>
              <PrincipleList items={page?.dayShapeSteps ?? []} />
              {page?.dayShapeNote && <p className={styles.tlNote}>{page.dayShapeNote}</p>}
            </>
          )}
        </Reveal>
        {/* The journey, stop by stop, in the experience pages' dark drifting
            slideshow — on our own photographs. Full-bleed, closing the section. */}
        {journeyCards.length > 0 && (
          <div style={{ marginTop: "clamp(4rem, 8.4vw, 7.5rem)" }}>
            <DayHoldSlideshow
              cards={journeyCards}
              eyebrow=""
              title=""
              lead=""
              flush
              designHref="#design"
              progress
              tail={{
                k: "Beyond the map",
                h: "Anywhere around Luxor, off the beaten track",
                p: "Hidden temples, quiet villages, Nile islands and the open desert. Wherever calls to you, your concierge knows the way.",
                cta: "Design your day →",
                image: "/images/concierge-day/journey/beyond-luxor-valley-hd.jpg",
              }}
            />
          </div>
        )}
      </section>
    ),
    // Merged "What your day feels like" (image) + "The feel of it" (phases) into
    // one graphic section — image on one side, the day's phases as a timeline on
    // the other. Less prose, more shape.
    dayFeel: (
      <section key="dayFeel" style={{ background: "var(--color-paper)" }}>
        <div className="wrap">
          <Reveal className={styles.dfGrid}>
            <div className={styles.dfImg}>
              <Image src={dreamImg} alt="" fill sizes="(max-width: 860px) 100vw, 46vw" />
            </div>
            <div className={styles.dfBody}>
              <span className="eyebrow">{page?.dayShapeEyebrow}</span>
              <h2 className="display">{page?.dayShapeTitle}</h2>
              <ol className={styles.timeline}>
                {(page?.dayShapeSteps ?? []).map((s, i) => (
                  <li className={styles.tlItem} key={s.time || i}>
                    <span className={styles.tlTime}>{s.time}</span>
                    <span className={styles.tlLabel}>{s.label}</span>
                  </li>
                ))}
              </ol>
              {page?.dayShapeNote && <p className={styles.tlNote}>{page.dayShapeNote}</p>}
            </div>
          </Reveal>
        </div>
      </section>
    ),
    // The person who runs the day — shared cover component with the product
    // pages, with the concierge-day "how it works" folded into the overlay.
    consigliere: (
      <ConsigliereSection
        key="consigliere"
        eyebrow={product?.consigliereEyebrow}
        title={product?.consigliereTitle ?? ""}
        lead={product?.consigliereLead}
        image={product?.consigliereImage || "/images/hosts/ahmed-nile-sunset.jpg"}
        mobileImage={product?.consigliereImageMobile || undefined}
        points={(product?.consiglierePoints ?? []).map((p) => ({
          title: p.title,
          description: p.description,
        }))}
      />
    ),
    threshold: (
      <section key="threshold" className={styles.threshold}>
        <Reveal className="wrap-narrow center">
          <span className="eyebrow">{page?.thresholdEyebrow}</span>
          <h2 className="display">{page?.thresholdTitle}</h2>
          <p className="lead" style={{ marginTop: ".9rem" }}>
            {page?.thresholdText}
          </p>
        </Reveal>
      </section>
    ),
    multiDay: (
      <section key="multiDay" className={styles.multiDay}>
        <div className={styles.multiDayBg}>
          <Image src="/images/experiences/felucca-sunset-sail-hero.jpg" alt="" fill sizes="100vw" />
        </div>
        <div className={styles.multiDayScrim} />
        <Reveal className={`wrap-narrow center ${styles.multiDayIn}`}>
          <span className="eyebrow">{page?.multiDayEyebrow}</span>
          <h2 className="display">{page?.multiDayTitle}</h2>
          <p className="lead" style={{ marginTop: ".8rem" }}>
            {page?.multiDayText}
          </p>
          <div style={{ marginTop: "1.6rem" }}>
            <Link href={page?.multiDayCtaHref || "/private-guide"} className="btn btn-ghost btn-lg">
              {page?.multiDayCtaLabel || "Begin a conversation →"}
            </Link>
          </div>
        </Reveal>
      </section>
    ),
    // "What your day feels like" + "What your day can hold" merged into one:
    // the rewritten feel copy, then the experiences themselves as the proof of it.
    dream: (
      <section key="dream" id="experiences" style={{ background: "var(--color-paper)", paddingBottom: "clamp(1.6rem, 3vw, 2.6rem)", scrollMarginTop: "4.5rem" }}>
        <div className="wrap">
          <Reveal className="center">
            <span className="eyebrow">{page?.dreamEyebrow}</span>
            <h2
              className="display"
              style={{ fontSize: "clamp(2.4rem, 5.2vw, 3.6rem)", lineHeight: 1.06, marginTop: ".5rem" }}
            >
              {page?.dreamTitle}
            </h2>
            <span className={styles.feelRule} aria-hidden />
            {(page?.dreamText ?? "")
              .split(/\n{2,}/)
              .map((para) => para.trim())
              .filter(Boolean)
              .map((para, i) =>
                i === 0 ? (
                  <p className={styles.feelLead} key={i}>
                    {para}
                  </p>
                ) : (
                  <p
                    className="lead"
                    key={i}
                    style={{ marginTop: "1rem", maxWidth: "62ch", marginInline: "auto" }}
                  >
                    {para}
                  </p>
                ),
              )}
          </Reveal>
          {/* the four signature experiences — their one place on this page */}
          <SignatureBlock
            cards={signatureCards}
            from={TIER_FROM.Adventure}
            tierFrom={{ adventure: TIER_FROM.Adventure, original: TIER_FROM.Original, signature: TIER_FROM.Signature }}
            socialProof={socialProof}
            tier={{
              included: [...(page?.cards?.signature?.included ?? [])],
              caveatsLabel: page?.cards?.signature?.caveatsLabel || undefined,
              caveats: [...(page?.cards?.signature?.caveats ?? [])],
            }}
            flow={(page?.dayJourney ?? []).map((d) => ({ time: d.time, subtitle: d.subtitle || undefined, label: d.label || undefined }))}
            flowNotes={(page?.dayFlowNotes ?? []).map((n) => ({ h: n.h, p: n.p || undefined }))}
          />
        </div>
        {/* desktop & tablet: the grid; phones: one swipeable row, the key days first */}
        <span id="single" className={styles.anchor} aria-hidden />
        <div className={`wrap ${styles.holdGrid}`}>
          <ExperienceGrid cards={expCards} initial={6} />
        </div>
        <div className={styles.holdStrip}>
          <ExperienceGrid cards={stripCards} layout="strip" />
        </div>
      </section>
    ),
    howItWorks: (
      <section key="howItWorks" id="how">
        <Reveal className="wrap-narrow center">
          <span className="eyebrow">How it works</span>
          <h2 className="display">You design it. We arrange everything.</h2>
          <div className="steps3">
            <div className="s3">
              <div className="num">01</div>
              <h4>You design your day</h4>
              <p>Tell us your date and shape your day — it takes a minute.</p>
            </div>
            <div className="s3">
              <div className="num">02</div>
              <h4>We arrange every detail</h4>
              <p>
                One concierge handles every hour — entries timed before the crowds, private
                transfer, and the temple guards who open doors a bus never gets. A licensed
                Egyptologist joins you at the monuments too.
              </p>
            </div>
            <div className="s3">
              <div className="num">03</div>
              <h4>You simply arrive</h4>
              <p>Your concierge is reachable all day. You experience Luxor; we handle the rest.</p>
            </div>
          </div>
          <div className="disclosure">
            Luxor Rising is your private concierge &amp; advisor. We arrange and coordinate;
            experiences, guiding and transfers are delivered by our licensed local partners. Each
            concierge day is a single day with no overnight stay.
          </div>
        </Reveal>
      </section>
    ),
    // Merged into the "dream" / "What your day feels like" position above.
    experiences: null,
    builder: (
      <section key="builder" id="design" style={{ background: "var(--color-paper)", scrollMarginTop: "4.5rem" }}>
        {/* "Design your day" links land exactly here, even as the page above settles */}
        <HashLanding id="design" />
        <div className="wrap">
          <DepthChooser
            depths={buildDepths(page, pricingRules)}
            forTwo={forTwo}
            socialProof={socialProof}
            depositPercent={pricingRules?.depositPercent ?? 20}
          />
        </div>
      </section>
    ),
    valueStack: (
      <section key="valueStack">
        <Reveal className="wrap-narrow center">
          <span className="eyebrow">What&apos;s handled for you</span>
          <h2 className="display">
            A day that would cost you far more to assemble — if you even could.
          </h2>
          <p className="lead" style={{ marginTop: ".7rem" }}>
            Booked piece by piece — real prices from our own single experiences — a private
            journey like this adds up fast, and that&apos;s before the hours of planning, the
            language, and knowing who to trust. Choose how many days below and see it for yourself.
          </p>
        </Reveal>
        <ValueStack
          dayRate={pricingRules?.dayRate ?? 800}
          volumeDiscount={(pricingRules?.volumeDiscount ?? []).map((t) => ({
            minDays: t.minDays ?? 0,
            discountPercent: t.discountPercent ?? 0,
          }))}
          experiencePlan={experiencePlan}
          perDayServices={perDayServices}
          oneOffServices={oneOffServices}
        />
        <div className="center" style={{ marginTop: "2rem" }}>
          <Link href="#design" className="btn btn-primary btn-lg">
            Design your day →
          </Link>
        </div>
      </section>
    ),
    socialProof:
      reviews.length > 0 ? (
        <section key="socialProof" style={{ background: "var(--color-paper)", paddingBottom: "clamp(1.2rem, 3vw, 2.2rem)" }}>
          <Reveal className="wrap center">
            <span className="eyebrow">From recent guests</span>
            <h2 className="display">The day they remember most.</h2>
            {!reviewsVerified && (
              <p className="muted" style={{ fontSize: ".74rem", marginTop: ".6rem" }}>
                Sample reviews — shown for layout only, to be replaced with real guest words.
              </p>
            )}
            <TestimonialsCarousel items={reviews} />
          </Reveal>
        </section>
      ) : null,
    guarantee: (
      <section key="guarantee" className={styles.guarantee}>
        <div className={styles.guaranteeBg}>
          <Image src="/images/medinet-habu-facade.jpg" alt="" fill sizes="100vw" />
        </div>
        <div className={styles.guaranteeScrim} />
        <Reveal className={`wrap-narrow center ${styles.grInner}`}>
          <span className="eyebrow">The Luxor Rising promise</span>
          <h2 className="display">Your day, guaranteed — or we make it right.</h2>
          <div className={styles.grGrid}>
            <div className={styles.gr}>
              <h4>Love the first two hours, or we refund the rest</h4>
              <p>Not different from any tour you&apos;ve taken? Say so in the first two hours. If we can&apos;t put it right, we stop there and refund what&apos;s left after costs already committed.</p>
            </div>
            <div className={styles.gr}>
              <h4>Cancel freely</h4>
              <p>Free cancellation until 48 hours before — refunded, less only costs already committed on your behalf.</p>
            </div>
            <div className={styles.gr}>
              <h4>Pay your way</h4>
              <p>Pay in full, or 20% today: the rest charged automatically 48 hours before, or paid on the day in pounds, euros or dollars.</p>
            </div>
          </div>
        </Reveal>
      </section>
    ),
    scarcity: (
      <section key="scarcity" className={styles.scarcity}>
        <div className="wrap-narrow">
          <div className={styles.scarBadge}>{page?.scarcityBadge}</div>
          <h2 className="display">{page?.scarcityTitle}</h2>
          <p className="lead" style={{ marginTop: ".9rem" }}>
            {page?.scarcityText}
          </p>
          <div style={{ marginTop: "1.6rem" }}>
            <Link href="#design" className="btn btn-primary btn-lg">
              Check your date →
            </Link>
          </div>
        </div>
      </section>
    ),
    gallery: (
      // follows the reviews on the same ground, as one continuous part of the page
      <section key="gallery" style={{ background: "var(--color-paper)", paddingTop: "clamp(1rem, 2.5vw, 1.8rem)" }}>
        <div className="wrap center" style={{ marginBottom: ".5rem" }}>
          <span className={styles.flowRule} aria-hidden />
          <span className="eyebrow">And the moments themselves</span>
          <h3 className="display" style={{ fontSize: "clamp(1.7rem, 3.4vw, 2.4rem)", margin: ".35rem 0 0" }}>
            Moments from a Luxor Rising day
          </h3>
        </div>
        <div className="wrap">
          <GalleryMosaic items={galleryItems} initial={8} />
        </div>
      </section>
    ),
    finalCta: (
      <section key="finalCta" className={styles.finalcta}>
        <div className={styles.finalBg}>
          <Image src="/images/experiences/karnak-at-dawn-hero.jpg" alt="" fill sizes="100vw" />
        </div>
        <div className={styles.finalScrim} />
        <Reveal className={`wrap-narrow center ${styles.finalIn}`}>
          <span className="eyebrow">{page?.finalEyebrow}</span>
          <h2 className="display">{page?.finalTitle}</h2>
          <p className="lead" style={{ marginTop: ".8rem" }}>
            {page?.finalText}
          </p>
          <div style={{ marginTop: "1.8rem" }}>
            <Link href="#design" className="btn btn-primary btn-lg">
              Design your day →
            </Link>
          </div>
          {/* The Luxor Rising promise, folded into the close as one guarantee section */}
          <div className={styles.finalGuarantee}>
            <span className={styles.finalGrEyebrow}>The Luxor Rising promise — or we make it right</span>
            <div className={styles.finalGrGrid}>
              <div className={styles.finalGr}>
                <h4>Love the first two hours, or we refund the rest</h4>
                <p>Not different from any tour you&apos;ve taken? Say so in the first two hours. If we can&apos;t put it right, we stop there and refund what&apos;s left after costs already committed.</p>
              </div>
              <div className={styles.finalGr}>
                <h4>Cancel freely</h4>
                <p>Free cancellation until 48 hours before — refunded, less only costs already committed on your behalf.</p>
              </div>
              <div className={styles.finalGr}>
                <h4>Pay your way</h4>
                <p>Pay in full, or 20% today: the rest charged automatically 48 hours before, or paid on the day in pounds, euros or dollars.</p>
              </div>
            </div>
          </div>
          <p className={styles.finalFine}>
            Free cancellation until 48 hours before · 20% today or pay in full · a handful of days each week
          </p>
        </Reveal>
      </section>
    ),
    faq: (
      <section key="faq" id="faq">
        <div className="wrap-narrow center">
          <span className="eyebrow">Good to know</span>
          <h2 className="display">Questions, answered</h2>
        </div>
        <div className="wrap-narrow" style={{ paddingTop: 0 }}>
          <Faq items={FAQ_ITEMS} />
        </div>
      </section>
    ),
    gifts: <GiftsSectionServer key="gifts" />,
  };

  // Product/Service structured data for the money page. AggregateOffer carries
  // the honest "from €X" floor; no review markup here (see reviewsVerified).
  const conciergeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "The Signature Concierge Day",
    description:
      "A private day in Luxor, timed before the crowds — your own Egyptologist, the Nile or the desert, and nothing for you to arrange.",
    brand: { "@type": "Brand", name: "Luxor Rising" },
    image: "https://www.luxorrising.com/images/experiences/karnak-at-dawn-hero.jpg",
    offers: {
      "@type": "AggregateOffer",
      lowPrice: page?.startingPrice ?? 330,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: "https://www.luxorrising.com/concierge-day",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <JsonLd data={conciergeJsonLd} />
      <JsonLd data={faqJsonLd} />
      <Nav ctaHref="/concierge-day" ctaLabel="Design your day" />

      {/* HERO */}
      <section className={styles.phero}>
        <div className={styles.pheroBgs}>
          <HeroShow items={heroMedia} />
        </div>
        {/* HeroShow carries its own tint; this adds a light extra scrim on top
            for a middle darkness — darker than the tint alone, lighter than the
            old full scrim. */}
        <div className={styles.pheroScrim} style={{ opacity: 0.5 }} />
        <div className={`wrap ${styles.pheroContent}`}>
          <span className="eyebrow">{page?.heroEyebrow}</span>
          <h1 className="display">{page?.heroTitle}</h1>
          <div className={styles.oneline}>{page?.heroSubtitle}</div>
          <Link href="/reviews" className={styles.raterow} title="Read our reviews">
            <TrustLine text={socialProof} starsClassName="stars" stars="★ ★ ★ ★ ★" /> ↗
          </Link>
          <div className={styles.priceRow}>
            <span className="from">From</span>
            <span className="amt">€{page?.startingPrice ?? 330}</span>
            {/* "/ day" stays beside the price; the transfer note gets its own line
                on phones so it never wraps into a tall block beside the figure. */}
            <span className="per">{(page?.priceNote ?? "").split(/\s[—–-]\s/)[0]}</span>
            {/\s[—–-]\s/.test(page?.priceNote ?? "") && (
              <span className={styles.priceSub}>
                {(page?.priceNote ?? "").split(/\s[—–-]\s/).slice(1).join(" — ")}
              </span>
            )}
          </div>
          <Link href="#design" className="btn btn-primary btn-lg">
            Design your day →
          </Link>
          <div className={styles.heroFacts}>
            <div className={styles.f}>
              <b>Zero</b>
              <span>Friction for you</span>
            </div>
            <div className={styles.f}>
              <b>≤4</b>
              <span>You &amp; your group</span>
            </div>
            <div className={styles.f}>
              <b>Local</b>
              <span>Licensed experts</span>
            </div>
            <div className={styles.f}>
              <b>48-hour</b>
              <span>Free cancellation</span>
            </div>
          </div>
          <p className={styles.heroGift}>
            <span className={styles.heroGiftMark} aria-hidden>
              ✦
            </span>{" "}
            A signature gift, hand-picked and locally made, included from your first full day.{" "}
            <a href="#gifts" className={styles.heroGiftLink}>
              See the gifts →
            </a>
          </p>
        </div>
      </section>

      {/* Sections render in the order set in Keystatic. The builder and value
          stack both live inside one DayCountProvider so they share day count
          wherever they sit in the order. */}
      <DayCountProvider>{orderedKeys.map((k) => sectionMap[k]).filter(Boolean)}</DayCountProvider>

      <FullFooter columns={FOOTER_COLUMNS} />
      <ConciergeChat whatsappNumber={settings?.whatsappNumber || ""} context="Design Your Day" />
      {/* view_item for the feed's "design-your-day" row (dynamic remarketing). */}
      <ViewItemTracker id="design-your-day" name="The Concierge Day" price={page?.startingPrice ?? 330} />
    </>
  );
}

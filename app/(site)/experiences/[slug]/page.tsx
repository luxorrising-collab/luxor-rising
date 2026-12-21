import { isRedSeaStandalone } from "@/lib/red-sea";
import PhotoCredits from "@/components/PhotoCredits";
import { IMAGE_CREDIT_BY_SRC } from "@/lib/image-credits.generated";
import StickyBar from "@/components/StickyBar";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import JsonLd from "@/components/JsonLd";
import ExperienceConfigurator from "@/components/ExperienceConfigurator";
import ExperienceTemplate from "@/components/ExperienceTemplate";
import DayHoldSlideshow from "@/components/DayHoldSlideshow";
import DesignYourDayCta from "@/components/DesignYourDayCta";
import SignatureDayInside from "@/components/SignatureDayInside";
import { SIGNATURE_DAYS } from "@/lib/signature-days";
import TakenCareOfSection from "@/components/TakenCareOfSection";
import type { HeroShowItem } from "@/components/HeroShow";
import EnquiryForm from "@/components/EnquiryForm";
import { reader } from "@/lib/keystatic-reader";
import { getFinalPrice, parseEuro } from "@/lib/pricing";
import { experienceFrom, SLUG_TO_TIERS, TIER_FROM } from "@/lib/experience-cards";
import { isWholeSingle, reserveHref, singleFrom, singleTier } from "@/lib/single-experience";
import { getSocialProof } from "@/lib/social-proof";
import { resolveGift } from "@/lib/gifts";
import { buildConciergeDayCards, dydExpHref } from "@/lib/experience-cards";
import { REAL_BY_EXPERIENCE } from "@/lib/real-clips";
import { experiencePath } from "@/lib/public-slug";
import ViewingScope from "@/components/reserve/ViewingScope";

// Christmas 1+1 prices are baked into this page; re-render hourly so they switch off after lib/promo.ts endsAt.
export const revalidate = 3600;

async function getData(slug: string) {
  const [entry, globals, pricingRules, conciergePage, experiences, finalPrice, crossingPrice, socialProof] =
    await Promise.all([
      reader.collections.experiences.read(slug, { resolveLinkedFiles: true }),
      reader.singletons.productPageSettings.read(),
      reader.singletons.pricingRules.read(),
      reader.singletons.conciergeDayPage.read(),
      reader.collections.experiences.all(),
      getFinalPrice(slug),
      getFinalPrice("hurghada-to-luxor-crossing"),
      getSocialProof(),
    ]);
  // Inactive experiences 404 rather than render at their direct URL.
  if (!entry || !entry.isActive) return null;
  // Single source of truth: the Product-prices singleton wins when it has a
  // value for this product, so every price anchor below stays consistent.
  const basePrice = finalPrice ?? entry.basePrice ?? 0;
  const vst = parseEuro(entry.valueStackTotal);
  // Only show the struck-through "assembled separately" total while it stays
  // above our price — otherwise it reads as crossing out a smaller number.
  const showAssembledTotal = vst != null && vst > basePrice;
  return {
    entry,
    globals,
    pricingRules,
    conciergePage,
    experiences,
    basePrice,
    showAssembledTotal,
    socialProof,
    crossingPrice: crossingPrice ?? 675,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getData(slug);
  if (!data) return {};
  const { entry, basePrice } = data;
  // Funnel pages (Luxor single-day experiences) sell the day from €330, not a
  // single-experience price — so keep the "from €X" in the SEO title/description
  // consistent with what the page actually shows.
  const isRedSea = isRedSeaStandalone(slug);
  // The Hurghada ⇄ Luxor crossing now funnels into Design Your Day too (the day
  // price already includes the coast transfer), so it sells "from €330" like the
  // rest; the paused standalone Red Sea boats would keep their own price.
  const isLuxorFunnel =
    entry.bookingType !== "enquiry" && (!isRedSea || slug === "hurghada-to-luxor-crossing");
  const swap = (s: string) => {
    if (isLuxorFunnel && entry.basePrice) {
      return s.replace(new RegExp(`€\\s?${entry.basePrice}\\b`, "g"), `€${experienceFrom(slug).price}`);
    }
    return entry.basePrice && basePrice !== entry.basePrice
      ? s.replace(new RegExp(`€\\s?${entry.basePrice}\\b`, "g"), `€${basePrice}`)
      : s;
  };
  const title = swap(entry.metaTitle || entry.title);
  const description = swap(entry.metaDescription || entry.hook);
  return {
    title,
    description,
    alternates: { canonical: experiencePath(slug) },
    openGraph: {
      type: "website",
      siteName: "Luxor Rising",
      title,
      description,
      // A branded share image: the hero photo, a warm tint, the price and the share line.
      images: entry.heroImage ? [{ url: `/api/og/experience/${slug}`, width: 1200, height: 630, alt: entry.name || entry.title }] : undefined,
      url: experiencePath(slug),
    },
  };
}

export default async function ExperienceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Medinet Habu has its own hand-built page at the top-level /medinet-habu
  // route (used throughout marketing links and JSON-LD) — send this path to
  // it instead of rendering a duplicate.
  if (slug === "medinet-habu") {
    redirect("/medinet-habu");
  }

  const data = await getData(slug);
  if (!data) notFound();
  const { entry, globals, pricingRules, conciergePage, experiences, basePrice, showAssembledTotal, socialProof, crossingPrice } = data;
  // Enquiry-only products (e.g. a bespoke multi-week retreat) reuse the standard
  // product page, but swap Stripe checkout for the enquiry form and drop the
  // fixed-price / "reserve" language.
  const isEnquiry = entry.bookingType === "enquiry";

  // Where the experience happens — labels the included door-to-door transfer,
  // and decides whether to offer the Hurghada ⇄ Luxor crossing add-on (it makes
  // no sense on the Red Sea / Hurghada experiences, or on the crossing itself).
  const isRedSea = isRedSeaStandalone(slug);
  const region = isRedSea ? "Hurghada" : "Luxor";
  const hurghadaTransfer = isRedSea ? 0 : crossingPrice;

  // Luxor single-day experiences funnel into Design Your Day (the Medinet Habu
  // pattern): no single-experience checkout — instead a Design-your-day CTA, the
  // "what your day can hold" slideshow, and "what we take care of". The Hurghada
  // crossing funnels in too (the €330 day already includes the coast transfer).
  // Enquiry retreats keep their enquiry flow; the paused standalone Red Sea boats
  // would keep their own single-experience checkout.
  const isLuxorFunnel = !isEnquiry && (!isRedSea || slug === "hurghada-to-luxor-crossing");
  // Signature days sold directly on their own page: one day, booked right here
  // (charged as a one-day Signature day, so the price, the payment rules, the
  // concierge brief and the emails are exactly Design Your Day's).
  const funnel = isLuxorFunnel;
  // A product that is a whole day (the featured Signature days, the day trips):
  // the day is the product, so "Reserve this day" leads, then "Add to my day",
  // then "Design your day". One primary action per page.
  // A whole day that is one experience (El Quseir, Dendera & Abydos…) is booked
  // on its own: the same page, but "Reserve this experience".
  const wholeSingle = isWholeSingle(slug);
  const wholeDay = isLuxorFunnel && (!singleTier(slug) || wholeSingle);
  const reserveLabel = wholeSingle ? "Reserve this experience →" : "Reserve this day →";
  const dayTier = experienceFrom(slug).tier;
  // A short, clean label for the funnel copy ("Make X part of your day") — trim
  // any "— subtitle" so long product names read naturally.
  const shortName = (entry.name || entry.title).split(/\s[—–-]\s/)[0].trim();
  const stripCards = isLuxorFunnel
    ? buildConciergeDayCards({
        cmsExperiences: conciergePage?.experiences,
        experiences,
      }).filter((c) => c.href !== dydExpHref(slug))
    : [];

  // A featured Signature day: one booking block, what it includes beside the price.
  const signatureDay = funnel && SIGNATURE_DAYS.has(slug);
  // Reality Hunting is the property viewing day: it starts in the property
  // search (pick the homes), then reserves like any day.
  const viewingDay = slug === "reality-hunting";

  // Cinematic hero slideshow, per product. Starts on the product's own hero
  // image (so first paint is unchanged / LCP-safe), then crossfades through
  // short muted desert clips (cut from the brand film) and real gallery photos.
  const g = (i: number) => `/images/experiences/${slug}/gallery/${i}/image.jpg`;
  // Our own 16:9 footage (graded, stabilised), with a copy cropped to the phone frame.
  const realHero = (name: string, position = "50% 50%"): HeroShowItem => ({
    type: "video",
    src: `/videos/real/${name}.mp4`,
    poster: `/videos/real/${name}-poster.jpg`,
    mobileSrc: `/videos/real/m/${name}.mp4`,
    alt: entry.title,
    position,
  });
  const clip = (dir: string, name: string) => ({
    src: `/videos/${dir}/${name}.mp4`,
    poster: `/videos/${dir}/${name}-poster.jpg`,
  });

  // Temple products share one clip set (model welcomed in, a slow morning, a
  // local table in the hero; the drive and writing in the gallery). a/b are two
  // serene, people-free detail photos from this product's own gallery.
  const templeHero = (a: number, b: number): HeroShowItem[] => [
    { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("temple", "entering"), position: "34% 45%" },
    { type: "image", src: g(a), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("temple", "yoga"), position: "50% 40%" },
    { type: "image", src: g(b), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("temple", "table"), position: "50% 50%" },
  ];
  const templeGallery = [
    { video: "/videos/temple/driven.mp4", poster: "/videos/temple/driven-poster.jpg", caption: "The drive out, before the day begins." },
    { video: "/videos/temple/reading.mp4", poster: "/videos/temple/reading-poster.jpg", caption: "Time to sit with it, and write it down." },
    { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A hand-picked local table — a real meal where locals eat." },
  ];

  // Nile products: a private sail, dinner on the water, and a slow Nile hour,
  // alternating with serene river photos. a/b are two photos from the gallery.
  const nileHero = (a: number, b: number): HeroShowItem[] => [
    { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("nile", "felucca"), position: "30% 45%" },
    { type: "image", src: g(a), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("nile", "dinner"), position: "60% 45%" },
    { type: "image", src: g(b), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("nile", "nile"), position: "26% 50%" },
  ];
  const nileGallery = [
    { video: "/videos/nile/sailing.mp4", poster: "/videos/nile/sailing-poster.jpg", caption: "Out on the water, the sail full." },
    { video: "/videos/temple/reading.mp4", poster: "/videos/temple/reading-poster.jpg", caption: "Time on the water to think it over." },
    { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A hand-picked local table — a real meal where locals eat." },
  ];

  // Balloon products: the dawn ascent, the monuments you float over, and the
  // breakfast after. Sea products use the brand's quiet-luxury "feel" clips,
  // since there is no Red Sea footage — the sea is carried by the photos.
  const balloonHero = (a: number, b: number): HeroShowItem[] => [
    { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("sky", "balloon"), position: "68% 45%" },
    { type: "image", src: g(a), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("temple", "entering"), position: "34% 45%" },
    { type: "image", src: g(b), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("temple", "table"), position: "50% 50%" },
  ];
  const seaHero = (a: number, b: number): HeroShowItem[] => [
    { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("nile", "nile"), position: "26% 50%" },
    { type: "image", src: g(a), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("temple", "reading"), position: "50% 50%" },
    { type: "image", src: g(b), alt: entry.title, position: "50% 50%" },
    { type: "video", ...clip("desert", "yoga"), position: "50% 40%" },
  ];
  const seaGallery = [
    { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A table set, just for you." },
  ];
  // Balloon products: the dawn ascent itself, then a slow moment on the ground.
  // (No drive-to-the-temple clip — you don't drive into a balloon.)
  const balloonGallery = [
    { video: "/videos/sky/balloon.mp4", poster: "/videos/sky/balloon-poster.jpg", caption: "The dawn ascent, over the valley." },
    { video: "/videos/temple/reading.mp4", poster: "/videos/temple/reading-poster.jpg", caption: "A slow moment, before the sky." },
    { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A hand-picked local breakfast, after you land." },
  ];

  const HERO_MEDIA: Record<string, HeroShowItem[]> = {
    "private-desert-safari": [
      { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "60% 50%" },
      { type: "video", ...clip("desert", "couple-stars"), position: "40% 46%" },
      { type: "image", src: g(5), alt: "Red sand dunes at sunset", position: "50% 55%" },
      // The last two clips, kept separate: the woman in the golden desert,
      // then the portrait under the stars.
      { type: "video", ...clip("desert", "desert-camp"), position: "36% 45%" },
      { type: "image", src: g(8), alt: "The Milky Way over the dunes", position: "50% 55%" },
      { type: "video", ...clip("desert", "desert-stars"), position: "46% 45%" },
    ],
    "karnak-at-dawn": templeHero(0, 3),
    "luxor-temple": templeHero(0, 1),
    "hatshepsut-temple": templeHero(0, 1),
    "valley-of-the-kings": templeHero(0, 2),
    "colossi-of-memnon": templeHero(2, 0),
    "deir-el-medina": templeHero(0, 3),
    "dendera-abydos": templeHero(0, 2),
    "ramesseum-valley-of-queens": templeHero(1, 0),
    "luxor-by-night": templeHero(2, 3),
    "hurghada-to-luxor-crossing": templeHero(1, 3),
    "felucca-sunset-sail": nileHero(1, 3),
    "banana-island-felucca": nileHero(0, 2),
    "sailing-lesson-nile": nileHero(3, 2),
    // Dinner cruise leads the hero with the table on the water.
    "nile-dinner-cruise": [
      { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("nile", "dinner"), position: "60% 45%" },
      { type: "image", src: g(0), alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("nile", "nile"), position: "26% 50%" },
      { type: "image", src: g(3), alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("nile", "felucca"), position: "30% 45%" },
    ],
    // Desert products.
    "desert-astronomy-night": [
      { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("desert", "desert-stars"), position: "46% 45%" },
      { type: "image", src: g(0), alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("desert", "yoga"), position: "50% 40%" },
      { type: "image", src: g(3), alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("desert", "desert-camp"), position: "36% 45%" },
    ],
    "camel-bedouin-breakfast": [
      { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("desert", "desert-camp"), position: "36% 45%" },
      { type: "image", src: g(2), alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("desert", "yoga"), position: "50% 40%" },
      { type: "image", src: g(0), alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("temple", "table"), position: "50% 50%" },
    ],
    // The property viewing day: the homes, then the life around them.
    "reality-hunting": [
      { type: "image", src: entry.heroImage ?? "", alt: "A rooftop terrace in Hurghada at sunrise, looking over the town to the Red Sea", position: "72% 50%" },
      { type: "image", src: "/images/experiences/sea-town.jpg", alt: "Hurghada's rooftops in the morning sun, the Red Sea beyond", position: "50% 50%" },
      { type: "video", ...clip("nile", "nile"), position: "26% 50%" },
      { type: "image", src: "/images/villas/luxor-nile-terrace.jpg", alt: "A terrace over the green fields of Luxor", position: "50% 50%" },
      { type: "image", src: "/images/experiences/yacht-terrace.jpg", alt: "First light over the Red Sea from a terrace in Hurghada", position: "50% 50%" },
    ],
    // Balloon.
    "hot-air-balloon-luxor": balloonHero(2, 3),
    "hot-air-balloon-private-vip": balloonHero(1, 3),
    // Red Sea.
    "private-yacht-red-sea": seaHero(2, 1),
    "red-sea-boat-snorkelling": seaHero(3, 1),
    // No gallery photos — hero image plus clips only.
    "deir-el-shelwit": [
      { type: "image", src: entry.heroImage ?? "", alt: entry.title, position: "50% 50%" },
      { type: "video", ...clip("temple", "entering"), position: "34% 45%" },
      { type: "video", ...clip("temple", "yoga"), position: "50% 40%" },
      { type: "video", ...clip("temple", "table"), position: "50% 50%" },
    ],
    // Aswan, the temple road south and the coast (2026-11): open-licence photos.
    "philae-temple-aswan": templeHero(0, 1),
    "unfinished-obelisk-nubian-museum": templeHero(0, 1),
    "elephantine-island-satet-aswan": templeHero(0, 1),
    "tombs-of-the-nobles-aswan-st-simeon": templeHero(0, 1),
    "abu-simbel-private-road-trip": templeHero(0, 1),
    "esna-temple-ceiling": templeHero(0, 1),
    "edfu-temple-of-horus": templeHero(0, 1),
    "kom-ombo-temple": templeHero(0, 1),
    "el-kab-nekhbet": templeHero(0, 1),
    "luxor-to-aswan-temples-private": templeHero(0, 1),
    "goddess-route-egypt": templeHero(0, 1),
    "el-quseir-wadi-el-gemal": templeHero(0, 1),
    "private-airport-pickup": templeHero(0, 1),
    "nubian-village-aswan-boat": nileHero(0, 1),
    // The coast and horse riding (2026-11): open-licence photos.
    "giftun-island-private-boat": seaHero(0, 1),
    "abu-dabbab-turtles-marsa-alam": seaHero(0, 1),
    "hurghada-museum-souq-evening": templeHero(0, 1),
    "coast-road-trip-egypt": seaHero(0, 1),
    "horse-ride-beach-hurghada": seaHero(0, 1),
    "horse-ride-luxor-west-bank": templeHero(0, 1),
    // The long signature products: real photographs alternating with our real
    // 16:9 footage (never two clips back to back), like the Design Your Day hero.
    "thirty-days-in-the-desert": [
      { type: "image", src: "/images/villas/luxor-nile-terrace.jpg", alt: entry.title, position: "50% 50%" },
      realHero("stargazing", "60% 50%"),
      { type: "image", src: "/images/villas/hurghada-sea-dawn.jpg", alt: entry.title, position: "50% 50%" },
      realHero("balloon", "50% 50%"),
      { type: "image", src: "/images/villas/retreat-terrace-sunset.jpg", alt: entry.title, position: "50% 50%" },
      realHero("desert", "50% 50%"),
      { type: "image", src: "/images/experiences/real/desert-car-01.jpg", alt: entry.title, position: "40% 50%" },
      realHero("felucca", "50% 50%"),
      { type: "image", src: "/images/villas/living-room.jpg", alt: entry.title, position: "50% 50%" },
      realHero("coupleBalloons", "50% 50%"),
    ],
    "initiation-to-power": [
      { type: "image", src: "/images/experiences/real/medinet-habu-05.jpg", alt: entry.title, position: "50% 40%" },
      realHero("welcome", "40% 50%"),
      { type: "image", src: "/images/experiences/real/medinet-habu-01.jpg", alt: entry.title, position: "40% 50%" },
      realHero("table", "50% 50%"),
      { type: "image", src: "/images/experiences/real/luxor-temple-04.jpg", alt: entry.title, position: "45% 40%" },
      realHero("yoga", "45% 50%"),
      { type: "image", src: "/images/experiences/real/karnak-03.jpg", alt: entry.title, position: "50% 50%" },
    ],
    // The honeymoon: Isis herself opens it (a slow, AI-made portrait with a real
    // Luxor plate behind her; phones play a tall cut centred on her), then real
    // Nile and dawn photographs. The couple clips live in the gallery.
    "isis-and-osiris-honeymoon": [
      {
        type: "video",
        src: "/videos/goddess/isis-tear.mp4",
        poster: "/videos/goddess/isis-tear-poster.jpg",
        mobileSrc: "/videos/goddess/isis-tear-m.mp4",
        alt: "Isis, the goddess who would not let love be lost",
        position: "72% 50%",
      },
      { type: "image", src: "/images/experiences/real/balloons-01.jpg", alt: entry.title, position: "50% 50%" },
      realHero("felucca", "50% 50%"),
      { type: "image", src: "/images/articles/isis-osiris-dendera.jpg", alt: entry.title, position: "50% 50%" },
      { type: "image", src: "/images/experiences/real/nile-03.jpg", alt: entry.title, position: "50% 50%" },
    ],
    "like-an-eagle": [
      // phones: centred on the balloons over the Theban hills
      { type: "image", src: "/images/experiences/real/balloons-01.jpg", alt: entry.title, position: "35% 50%" },
      realHero("stargazing", "60% 50%"),
      { type: "image", src: "/images/experiences/real/nile-03.jpg", alt: entry.title, position: "50% 50%" },
      realHero("felucca", "50% 50%"),
      { type: "image", src: "/images/experiences/real/desert-car-02.jpg", alt: entry.title, position: "50% 55%" },
      realHero("desert", "50% 50%"),
      { type: "image", src: "/images/experiences/real/desert-car-09.jpg", alt: entry.title, position: "50% 50%" },
    ],
    // The return: a woman alone in the light at Karnak, then the drive in (the
    // arrival), the city at sunset, the felucca, Medinet Habu and the river.
    "the-return": [
      { type: "image", src: "/images/experiences/the-return/hero.jpg", alt: "A woman alone in the morning light, in a temple corridor in Luxor", position: "48% 64%" },
      { type: "video", ...clip("temple", "driven"), alt: entry.title, position: "64% 45%" },
      { type: "image", src: "/images/experiences/real/luxor-life-02.jpg", alt: entry.title, position: "50% 50%" },
      realHero("felucca", "50% 50%"),
      { type: "image", src: "/images/experiences/real/medinet-habu-05.jpg", alt: entry.title, position: "50% 40%" },
      { type: "image", src: "/images/experiences/real/nile-02.jpg", alt: entry.title, position: "50% 50%" },
    ],
    // Reset your age: joy at the bow of a felucca, then the day in order (Medinet
    // Habu, Hatshepsut), then the days you can add: the Valley, the Hidden Temple
    // of the Divine Feminine, the desert, Luxor Temple lit against the dark.
    "reset-your-age": [
      { type: "image", src: "/images/experiences/real/nile-01.jpg", alt: "Arms raised in joy at the bow of a felucca on the Nile at sunset", position: "50% 40%" },
      realHero("felucca", "50% 50%"),
      { type: "image", src: "/images/experiences/real/medinet-habu-01.jpg", alt: entry.title, position: "50% 50%" },
      { type: "image", src: "/images/experiences/real/hatshepsut-01.jpg", alt: entry.title, position: "50% 50%" },
      { type: "image", src: "/images/experiences/real/valley-of-the-kings-05.jpg", alt: entry.title, position: "50% 50%" },
      { type: "image", src: "/images/experiences/deir-el-shelwit/heroImage.jpg", alt: "Isis and the gods carved on the walls of Deir el-Shelwit, the Temple of Isis in Luxor", position: "50% 30%" },
      realHero("desert", "50% 50%"),
      { type: "image", src: "/images/experiences/real/luxor-temple-03.jpg", alt: entry.title, position: "50% 50%" },
    ],
    "ancient-journey": [
      { type: "image", src: "/images/experiences/real/karnak-24.jpg", alt: entry.title, position: "50% 62%" },
      realHero("yoga", "45% 50%"),
      { type: "image", src: "/images/experiences/real/karnak-12.jpg", alt: entry.title, position: "50% 45%" },
      realHero("welcome", "40% 50%"),
      { type: "image", src: "/images/experiences/real/medinet-habu-02.jpg", alt: entry.title, position: "50% 50%" },
      realHero("table", "50% 50%"),
      { type: "image", src: "/images/experiences/real/valley-of-the-kings-07.jpg", alt: entry.title, position: "50% 50%" },
    ],
  };
  // Hero slideshow — real photographs only (no AI "feel" clips), in the
  // established sequence. If a hero was clip-heavy, top it up from the gallery
  // (in order) so every experience still cross-fades a few photos.
  const heroPhotos: HeroShowItem[] = (HERO_MEDIA[slug] ?? []).filter(
    (m) => m.type === "image"
  );
  if (heroPhotos.length === 0 && entry.heroImage) {
    heroPhotos.push({ type: "image", src: entry.heroImage, alt: entry.title, position: "50% 50%" });
  }
  if (heroPhotos.length < 3) {
    const used = new Set(heroPhotos.map((m) => m.src));
    for (const gimg of entry.gallery) {
      if (heroPhotos.length >= 5) break;
      if (gimg.image && !used.has(gimg.image)) {
        heroPhotos.push({ type: "image", src: gimg.image, alt: entry.title, position: "50% 50%" });
        used.add(gimg.image);
      }
    }
  }
  const LONG_SIGNATURE = new Set([
    "thirty-days-in-the-desert",
    "initiation-to-power",
    "isis-and-osiris-honeymoon",
    "like-an-eagle",
    "ancient-journey",
    "the-return",
    "reset-your-age",
  ]);
  const heroMedia = LONG_SIGNATURE.has(slug) && HERO_MEDIA[slug] ? HERO_MEDIA[slug] : heroPhotos;

  // Short "feel" clips shown as their own tiles inside the gallery mosaic.
  const GALLERY_VIDEOS: Record<
    string,
    { video: string; poster: string; caption: string; alt?: string; lead?: boolean }[]
  > = {
    // The under-the-stars and desert clips lead the gallery — no temple drive.
    "private-desert-safari": [
      { video: "/videos/desert/couple-stars.mp4", poster: "/videos/desert/couple-stars-poster.jpg", caption: "Two of you, under more stars than you've ever seen." },
      { video: "/videos/desert/desert-stars.mp4", poster: "/videos/desert/desert-stars-poster.jpg", caption: "The Milky Way, the fire, and all the time in the world." },
      { video: "/videos/desert/desert-camp.mp4", poster: "/videos/desert/desert-camp-poster.jpg", caption: "Your camp in the sand, set for you alone." },
      { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A hand-picked local table — a real meal where locals eat." },
    ],
    "karnak-at-dawn": templeGallery,
    "luxor-temple": templeGallery,
    "hatshepsut-temple": templeGallery,
    "valley-of-the-kings": templeGallery,
    "colossi-of-memnon": templeGallery,
    "deir-el-medina": templeGallery,
    "dendera-abydos": templeGallery,
    "ramesseum-valley-of-queens": templeGallery,
    "luxor-by-night": templeGallery,
    "hurghada-to-luxor-crossing": templeGallery,
    "felucca-sunset-sail": nileGallery,
    "banana-island-felucca": nileGallery,
    "sailing-lesson-nile": nileGallery,
    "nile-dinner-cruise": nileGallery,
    "desert-astronomy-night": [
      { video: "/videos/desert/couple-stars.mp4", poster: "/videos/desert/couple-stars-poster.jpg", caption: "Under the Milky Way, by the fire." },
      { video: "/videos/temple/reading.mp4", poster: "/videos/temple/reading-poster.jpg", caption: "Time to sit with it, and write it down." },
      { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A hand-picked local table — a real meal where locals eat." },
    ],
    "camel-bedouin-breakfast": [
      { video: "/videos/desert/desert-stars.mp4", poster: "/videos/desert/desert-stars-poster.jpg", caption: "The camp under the stars, the night before." },
      { video: "/videos/temple/reading.mp4", poster: "/videos/temple/reading-poster.jpg", caption: "A slow start, before the heat." },
      { video: "/videos/temple/table.mp4", poster: "/videos/temple/table-poster.jpg", caption: "A proper Bedouin breakfast, hand-picked for you." },
    ],
    "hot-air-balloon-luxor": balloonGallery,
    "hot-air-balloon-private-vip": balloonGallery,
    "private-yacht-red-sea": seaGallery,
    "red-sea-boat-snorkelling": seaGallery,
    // No gallery photos — a clips-only gallery, with the drive.
    "deir-el-shelwit": templeGallery,
    "philae-temple-aswan": templeGallery,
    "unfinished-obelisk-nubian-museum": templeGallery,
    "elephantine-island-satet-aswan": templeGallery,
    "tombs-of-the-nobles-aswan-st-simeon": templeGallery,
    "abu-simbel-private-road-trip": templeGallery,
    "esna-temple-ceiling": templeGallery,
    "edfu-temple-of-horus": templeGallery,
    "kom-ombo-temple": templeGallery,
    "el-kab-nekhbet": templeGallery,
    "luxor-to-aswan-temples-private": templeGallery,
    "goddess-route-egypt": templeGallery,
    "el-quseir-wadi-el-gemal": templeGallery,
    "nubian-village-aswan-boat": nileGallery,
    "hurghada-museum-souq-evening": templeGallery,
    "coast-road-trip-egypt": templeGallery,
    // The month is told in our real footage (lib/real-clips.ts), so no visualisations.
    "thirty-days-in-the-desert": [],
    "isis-and-osiris-honeymoon": [
      // the couple, high in the gallery
      { video: "/videos/sky/couple-balloons.mp4", poster: "/videos/sky/couple-balloons-poster.jpg", caption: "The two of you, as the balloons rise.", lead: true },
      { video: "/videos/desert/couple-stars.mp4", poster: "/videos/desert/couple-stars-poster.jpg", caption: "Two of you, under the Milky Way.", lead: true },
    ],
  };
  const galleryVideos = GALLERY_VIDEOS[slug];

  const MOMENT_IMAGE: Record<string, string> = {
    "private-desert-safari": "/images/experiences/private-desert-safari/moment.jpg",
    "karnak-at-dawn": g(1),
    "luxor-temple": g(3),
    "hatshepsut-temple": g(0),
    "valley-of-the-kings": g(2),
    "colossi-of-memnon": g(2),
    "deir-el-medina": g(3),
    "dendera-abydos": g(1),
    "ramesseum-valley-of-queens": g(1),
    "luxor-by-night": g(3),
    "hurghada-to-luxor-crossing": g(3),
    "felucca-sunset-sail": g(0),
    "banana-island-felucca": g(1),
    "sailing-lesson-nile": g(2),
    "nile-dinner-cruise": g(2),
    "desert-astronomy-night": g(3),
    "camel-bedouin-breakfast": g(0),
    "reality-hunting": "/images/experiences/sea-terrace.jpg",
    "hot-air-balloon-luxor": g(2),
    "hot-air-balloon-private-vip": g(3),
    "private-yacht-red-sea": g(2),
    "red-sea-boat-snorkelling": g(3),
  };
  Object.assign(MOMENT_IMAGE, {
    "thirty-days-in-the-desert": "/images/villas/retreat-terrace-sunset.jpg",
    "initiation-to-power": "/images/experiences/real/luxor-temple-07.jpg",
    "isis-and-osiris-honeymoon": "/images/experiences/real/nile-03.jpg",
    "like-an-eagle": "/images/experiences/real/desert-car-10.jpg",
    "ancient-journey": "/images/experiences/real/karnak-12.jpg",
    "the-return": "/images/experiences/real/luxor-life-03.jpg",
    "reset-your-age": "/images/experiences/real/nile-04.jpg",
  });
  const momentImage = MOMENT_IMAGE[slug];

  const heroImageUrl = entry.heroImage ? `https://www.luxorrising.com${entry.heroImage}` : undefined;
  const galleryImageUrls = entry.gallery.map((g) => `https://www.luxorrising.com${g.image}`);

  // Guest reviews also power star ratings in search results. Emitted ONLY once
  // reviewsVerified is true — i.e. every review is a real, attributable guest.
  // Sample reviews still render on the page, but never as structured data.
  const realReviews = (globals?.testimonials ?? []).filter((t) => t.quote && t.author);
  // Visual review summary (stars in the hero + on the price card). Shown for
  // sample reviews too — it's presentational only; structured data stays gated.
  const reviewCount = realReviews.length;
  const reviewAverage = reviewCount
    ? (realReviews.reduce((a, t) => a + (t.rating ?? 5), 0) / reviewCount).toFixed(1)
    : undefined;
  const reviewJsonLd =
    globals?.reviewsVerified && realReviews.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: (
              realReviews.reduce((a, t) => a + (t.rating ?? 5), 0) / realReviews.length
            ).toFixed(1),
            reviewCount: realReviews.length,
          },
          review: realReviews.map((t) => ({
            "@type": "Review",
            reviewBody: t.quote,
            author: { "@type": "Person", name: t.author },
            ...(t.date ? { datePublished: t.date } : {}),
            reviewRating: {
              "@type": "Rating",
              ratingValue: String(t.rating ?? 5),
              bestRating: "5",
            },
          })),
        }
      : {};

  // Earlier or searched-for names, so search engines and AI answers tie them to this page.
  const ALT_NAMES: Record<string, string[]> = {
    "isis-and-osiris-honeymoon": ["The Isis & Osiris Honeymoon", "Isis and Osiris honeymoon in Luxor"],
    "reality-hunting": ["Property viewing day", "Property viewing trip in Egypt", "Property viewing in Hurghada", "Property viewing in Luxor"],
    "reset-your-age": ["Reset your age in Luxor", "Inner child journey in Egypt", "A private day of new beginnings in Luxor"],
    "valley-of-the-kings": ["Valley of the Kings", "Valley of the Kings private tour", "Valley of the Kings tombs, Luxor"],
  };
  const JSON_LD = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.luxorrising.com/" },
          { "@type": "ListItem", position: 2, name: "Experiences", item: "https://www.luxorrising.com/experiences" },
          { "@type": "ListItem", position: 3, name: entry.title, item: `https://www.luxorrising.com${experiencePath(slug)}` },
        ],
      },
      {
        "@type": "Product",
        name: entry.title,
        ...(ALT_NAMES[slug] ? { alternateName: ALT_NAMES[slug] } : {}),
        image: heroImageUrl ? [heroImageUrl, ...galleryImageUrls] : galleryImageUrls,
        description: entry.hook,
        brand: { "@type": "Brand", name: "Luxor Rising" },
        category: viewingDay ? "Property viewing service" : "Private guided experience",
        ...reviewJsonLd,
        areaServed: viewingDay
          ? [
              { "@type": "City", name: "Hurghada", containedInPlace: { "@type": "Country", name: "Egypt" } },
              { "@type": "City", name: "Luxor", containedInPlace: { "@type": "Country", name: "Egypt" } },
            ]
          : "Luxor, Egypt",
        offers: isEnquiry
          ? {
              "@type": "Offer",
              priceSpecification: { "@type": "PriceSpecification", priceCurrency: "EUR" },
              availability: "https://schema.org/LimitedAvailability",
              url: `https://www.luxorrising.com${experiencePath(slug)}#book`,
            }
          : signatureDay
          ? {
              // A whole day built around a feeling: the same day at three depths.
              "@type": "AggregateOffer",
              lowPrice: String(pricingRules?.lightDayRate ?? TIER_FROM.Adventure),
              highPrice: String(pricingRules?.dayRate ?? TIER_FROM.Signature),
              offerCount: "3",
              priceCurrency: "EUR",
              availability: "https://schema.org/InStock",
              url: `https://www.luxorrising.com${experiencePath(slug)}#book`,
            }
          : {
              "@type": "Offer",
              // Funnel pages sell the day, so search data carries the day's price.
              price: String(isLuxorFunnel ? experienceFrom(slug).price : basePrice),
              priceCurrency: "EUR",
              availability: "https://schema.org/InStock",
              url: `https://www.luxorrising.com${experiencePath(slug)}#book`,
            },
      },
      {
        "@type": "FAQPage",
        mainEntity: entry.faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={JSON_LD} />
      <Nav
        ctaHref={funnel ? "/concierge-day" : "#book"}
        ctaLabel={funnel ? "Design your day" : isEnquiry ? "Enquire" : "Reserve"}
      />

      <ExperienceTemplate
        isEnquiry={isEnquiry}
        socialProof={socialProof}
        title={entry.title}
        hook={entry.hook}
        heroEyebrow={entry.heroEyebrow}
        heroImage={entry.heroImage ?? ""}
        heroMedia={heroMedia}
        hidePrice={funnel}
        heroPrice={
          isLuxorFunnel
            ? {
                label: signatureDay ? "A whole private day, from" : wholeDay ? `A whole ${dayTier} day, from` : "Included in a private day from",
                amount: experienceFrom(slug).price,
                // a featured day: one quiet line, the depth is chosen in the checkout
                note: signatureDay
                  ? ""
                  : wholeDay && dayTier === "Signature"
                    ? "· everything included"
                    : "· transfer included",
              }
            : undefined
        }
        heroLabels={
          // a featured day shows the single quiet price line (heroPrice) instead
          isLuxorFunnel && !signatureDay
            ? {
                tiers: [...(SLUG_TO_TIERS[slug] ?? [])].reverse(),
                from: experienceFrom(slug).price,
                transfer: true,
              }
            : undefined
        }
        heroCtaLabel={viewingDay ? "Choose homes to view →" : wholeDay ? reserveLabel : funnel ? "Design your day →" : undefined}
        heroCtaHref={viewingDay ? "/property" : wholeDay ? reserveHref(slug) : funnel ? "/concierge-day#design" : "#book"}
        heroReserve={
          viewingDay
            ? { label: "Reserve a viewing day →", href: reserveHref(slug) }
            : wholeDay
            ? { label: "Design your day →", href: "/concierge-day#design" }
            : funnel
              ? { label: "Reserve this experience →", href: reserveHref(slug) }
              : undefined
        }
        heroAddFirst={wholeDay}
        addToDay={isLuxorFunnel ? { slug, name: shortName } : undefined}
        viewItem={{ id: slug, name: shortName, price: isLuxorFunnel ? experienceFrom(slug).price : basePrice }}
        glanceLead={entry.glanceLead}
        bestTime={entry.bestTime}
        duration={entry.duration}
        glanceIncludes={entry.glanceIncludes}
        highlights={entry.highlights.map((h) => ({ title: h.title, description: h.description }))}
        contentNode={entry.content.node}
        momentQuote={entry.momentQuote || undefined}
        momentImage={momentImage}
        gallery={entry.gallery.map((g) => ({
          src: g.image ?? "",
          alt: g.caption,
          caption: g.caption,
          credit: g.image ? IMAGE_CREDIT_BY_SRC[g.image] : undefined,
        }))}
        galleryVideos={galleryVideos}
        realClips={REAL_BY_EXPERIENCE[slug]}
        bookEyebrow={funnel ? "Reserve" : entry.bookEyebrow}
        bookTitle={signatureDay ? "" : funnel ? `Reserve ${shortName}` : entry.bookTitle}
        bookLead={
          wholeDay
            ? "A whole private day. Every price is for your whole group, and the date and the details take a minute in the checkout."
            : funnel && singleTier(slug)
            ? `On its own or as part of a whole private day. Every price is for your whole group.`
            : funnel
            ? `Make ${shortName} part of your day. Choose what you'd love to see, and your concierge plans the rest — the order, the timing, the car and every detail, arranged end to end. You see the price as you build.`
            : entry.bookLead
        }
        bookNote={funnel ? undefined : entry.bookNote || undefined}
        preBook={
          signatureDay ? (
            <SignatureDayInside
              name={shortName}
              special={entry.takenCareOf.map((t) => ({ label: t.title, note: t.note || undefined }))}
              card={{
                lead: conciergePage?.cards?.signature?.lead || undefined,
                included: [...(conciergePage?.cards?.signature?.included ?? [])],
                caveatsLabel: conciergePage?.cards?.signature?.caveatsLabel || undefined,
                caveats: [...(conciergePage?.cards?.signature?.caveats ?? [])],
                note: conciergePage?.cards?.signature?.note || undefined,
              }}
              flow={(conciergePage?.dayJourney ?? []).map((d) => ({
                time: d.time,
                subtitle: d.subtitle || undefined,
                label: d.label || undefined,
              }))}
              flowNotes={(conciergePage?.dayFlowNotes ?? []).map((n) => ({ h: n.h, p: n.p || undefined }))}
              aside={<DesignYourDayCta slug={slug} name={shortName} image={`/images/cards/${slug}.jpg`} variant="aside" />}
            />
          ) : funnel ? (
            <DayHoldSlideshow cards={stripCards} />
          ) : undefined
        }
        postContent={
          // a Signature day already lists all of it in its booking block
          funnel && !signatureDay ? (
            <>
              <TakenCareOfSection
                title={viewingDay ? "Your viewing day, handled" : `Everything about ${shortName}, handled`}
                items={entry.takenCareOf.map((t) => ({ title: t.title, note: t.note || undefined }))}
              />
              {viewingDay && (
                <div className="wrap-narrow" style={{ paddingBottom: "2.5rem" }}>
                  <ViewingScope />
                </div>
              )}
            </>
          ) : undefined
        }
        configurator={
          signatureDay ? null : funnel ? (
            <DesignYourDayCta slug={slug} name={shortName} image={entry.heroImage || undefined} />
          ) : isEnquiry ? (
            <div className="wrap-narrow" style={{ paddingTop: "1.5rem" }}>
              {entry.takenCareOf.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                    gap: "1.1rem 2rem",
                    margin: "0 0 2.5rem",
                    textAlign: "left",
                  }}
                >
                  {entry.takenCareOf.map((t) => (
                    <div key={t.title} style={{ display: "flex", gap: ".8rem" }}>
                      <span aria-hidden style={{ color: "var(--color-gold)", fontFamily: "var(--font-display)", lineHeight: 1.3 }}>✦</span>
                      <div>
                        <b style={{ display: "block", color: "var(--color-ink)", fontWeight: 500 }}>{t.title}</b>
                        {t.note && <span style={{ color: "var(--color-muted)", fontSize: ".92rem", lineHeight: 1.55 }}>{t.note}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <EnquiryForm topic={entry.name || entry.title} note={entry.bookNote || undefined} />
            </div>
          ) : (
            <ExperienceConfigurator
              name={entry.name || entry.title}
              slug={slug}
              basePrice={basePrice}
              maxGuests={entry.maxGuests ?? 4}
              groupSupplement={entry.groupSupplement.map((t) => ({
                minGuests: t.minGuests ?? 0,
                extraPerGuest: t.extraPerGuest ?? 0,
              }))}
              depositPercent={pricingRules?.depositPercent ?? 20}
              glanceIncludes={entry.glanceIncludes}
              includeItems={entry.takenCareOf.map((t) => ({ title: t.title, note: t.note || undefined }))}
              feelText={entry.glanceIncludes}
              socialProof={socialProof}
              image={entry.heroImage || undefined}
              title={entry.title || undefined}
              region={region}
              hurghadaTransfer={hurghadaTransfer}
              giftFeatured={resolveGift(entry.signatureGift, entry.category)}
            />
          )
        }
        valueStackRows={entry.valueStackRows.map((r) => ({ label: r.label, price: r.price }))}
        valueStackTotal={entry.valueStackTotal}
        showAssembledTotal={showAssembledTotal}
        basePrice={basePrice}
        priceNote={entry.priceNote}
        pricePerPerson={entry.pricePerPerson || undefined}
        faq={entry.faq.map((f) => ({ q: f.question, a: f.answer }))}
        howItWorksEyebrow={globals?.howItWorksEyebrow ?? "How it works"}
        howItWorksTitle={globals?.howItWorksTitle ?? "You choose a date. We arrange everything."}
        howItWorksSteps={(globals?.howItWorksSteps ?? []).map((s) => ({ title: s.title, description: s.description }))}
        disclosureText={globals?.disclosureText ?? ""}
        consigliereEyebrow={globals?.consigliereEyebrow}
        consigliereTitle={globals?.consigliereTitle}
        consigliereLead={globals?.consigliereLead}
        consigliereImage={globals?.consigliereImage || undefined}
        consigliereImageMobile={globals?.consigliereImageMobile || undefined}
        consiglierePoints={(globals?.consiglierePoints ?? []).map((p) => ({ title: p.title, description: p.description }))}
        guaranteeEyebrow={globals?.guaranteeEyebrow ?? "Our promise"}
        guaranteeTitle={globals?.guaranteeTitle ?? "Reserved with confidence — or we make it right."}
        guaranteeItems={(globals?.guaranteeItems ?? []).map((g) => ({ title: g.title, description: g.description }))}
        testimonialsEyebrow={globals?.testimonialsEyebrow ?? "From recent guests"}
        testimonialsTitle={globals?.testimonialsTitle ?? ""}
        testimonials={(globals?.testimonials ?? []).map((t) => ({
          quote: t.quote,
          author: t.author,
          rating: t.rating ?? undefined,
          date: t.date || undefined,
          signature: t.signature || undefined,
          signatureSub: t.signatureSub || undefined,
          signatureHref: t.signatureHref || undefined,
          image: t.image || undefined,
        }))}
        reviewsVerified={globals?.reviewsVerified ?? false}
        reviewAverage={reviewAverage}
        reviewCount={reviewCount}
        finalTitle={
          isLuxorFunnel
            ? `Make ${shortName} part of your day.`
            : isEnquiry
              ? "Begin a private conversation"
              : `Reserve ${entry.title}`
        }
        finalText={
          isLuxorFunnel
            ? `${shortName} is one of the ways to spend a Luxor Rising day — design the whole day around it, private and arranged end to end, from €${experienceFrom(slug).price}.`
            : isEnquiry
              ? "Fully bespoke and arranged end to end. Tell us what you’re carrying — we reply personally, within 24 hours."
              : `Private, certified-guided, and arranged end to end — from €${basePrice}.`
        }
        finalCtaHref={wholeDay ? reserveHref(slug) : isLuxorFunnel && singleTier(slug) ? "#book" : isLuxorFunnel ? "/concierge-day" : "#book"}
        finalCtaLabel={
          wholeDay
            ? reserveLabel
            : isLuxorFunnel && singleTier(slug)
            ? "Reserve →"
            : isLuxorFunnel
            ? "Design your day →"
            : isEnquiry
              ? "Request an invitation →"
              : "Reserve this experience →"
        }
        giftFeatured={isEnquiry ? undefined : resolveGift(entry.signatureGift, entry.category)}
        showValueAnchor={globals?.showValueAnchor ?? false}
      />

      {isLuxorFunnel && (
        <StickyBar
          name={shortName}
          meta={
            signatureDay
              ? `A whole private day from €${experienceFrom(slug).price} · private`
              : wholeDay
              ? `A whole ${dayTier} day from €${experienceFrom(slug).price} · private`
              : `On its own from €${singleFrom(slug, {
                  lightDayRate: pricingRules?.lightDayRate ?? undefined,
                  dayRate: pricingRules?.dayRate ?? undefined,
                  groupSupplement: (pricingRules?.groupSupplement ?? []).map((g) => ({ minGuests: g.minGuests ?? 0, extraPerDay: g.extraPerDay ?? 0 })),
                })} · or part of a whole day`
          }
          ctaHref={wholeDay ? reserveHref(slug) : "#book"}
          ctaLabel={wholeDay ? reserveLabel : "Reserve →"}
          ctaShort="Reserve"
          revealOnScroll
        />
      )}
      <PhotoCredits slug={slug} />
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

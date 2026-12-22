import { AddToDay } from "./MyDay";
import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import Markdoc, { Tag, type Node } from "@markdoc/markdoc";
import Reveal from "./Reveal";
import ItineraryStop from "./ItineraryStop";
import MomentBanner from "./MomentBanner";
import ExperienceReadMore from "./ExperienceReadMore";
import Faq from "./Faq";
import Gallery, { type GalleryImage } from "./Gallery";
import ConsigliereSection from "./ConsigliereSection";
import HeroShow, { type HeroShowItem } from "./HeroShow";
import TestimonialsCarousel from "./TestimonialsCarousel";
import GiftsSectionServer from "./GiftsSectionServer";
import { VALUE_LINES } from "@/lib/value-lines";
import { mixIn, type RealClip } from "@/lib/real-clips";
import { type GiftKey } from "@/lib/gifts";
import ViewItemTracker from "@/components/analytics/ViewItemTracker";
import styles from "./ExperienceTemplate.module.css";
import TrustLine from "@/components/TrustLine";

const HIGHLIGHT_ICONS = ["✦", "❖", "◆", "✧"];

/** Compose the gallery mosaic: the "feel" clips lead (the first as the feature
    tile, a second as a wide tile mid-grid), the deduplicated photos fill in. */
function buildGalleryTiles(
  gallery: ExperienceGalleryItem[],
  videos?: { video: string; poster: string; caption: string; alt?: string; lead?: boolean }[],
  real: RealClip[] = [],
): GalleryImage[] {
  // Our own footage leads: tall 9:16 clips mixed in among the photos (a clip, the
  // feature photo, a clip, two photos…), the brand-film clips at the end as before.
  if (real.length > 0) {
    const photos: GalleryImage[] = gallery.map((g) => ({
      src: g.src,
      alt: g.alt || g.caption,
      caption: g.caption,
      credit: g.credit,
      width: 1600,
      height: 1000,
    }));
    if (photos[0]) photos[0].span = "feat";
    const clips: GalleryImage[] = real.map((r) => ({
      src: r.poster,
      poster: r.poster,
      video: r.video,
      alt: r.caption,
      caption: r.caption,
      width: 1080,
      height: 1920,
      span: "tall",
      sound: r.sound,
    }));
    const tiles = mixIn(photos, clips);
    const film = (v: { video: string; poster: string; caption: string; alt?: string }): GalleryImage => ({ src: v.poster, poster: v.poster, video: v.video, alt: v.alt || v.caption, caption: v.caption, width: 1600, height: 1000, span: "wide" });
    // "lead" films sit near the top (after the first few tiles, a few tiles apart);
    // the rest follow at the end as before
    let at = 3;
    for (const v of (videos ?? []).filter((x) => x.lead)) {
      tiles.splice(Math.min(at, tiles.length), 0, film(v));
      at += 4;
    }
    for (const v of (videos ?? []).filter((x) => !x.lead)) tiles.push(film(v));
    return tiles;
  }
  const imgs: GalleryImage[] = gallery.map((g) => ({
    src: g.src,
    alt: g.alt || g.caption,
    caption: g.caption,
    credit: g.credit,
    width: 1600,
    height: 1000,
  }));
  if (!videos || videos.length === 0) {
    if (imgs[0]) imgs[0].span = "feat";
    return imgs;
  }
  const vids: GalleryImage[] = videos.map((v) => ({
    src: v.poster,
    poster: v.poster,
    video: v.video,
    alt: v.alt || v.caption,
    caption: v.caption,
    width: 1600,
    height: 1000,
  }));
  // Real photographs first (the first one as the 2×2 feature), then the
  // visualisation clips at the end as 2-wide tiles, so guests see the place
  // itself before any "yours with a pro photographer" film. grid-auto-flow:dense
  // backfills any cell a span would leave empty, so the mosaic stays gap-free.
  if (imgs.length === 0) return [{ ...vids[0], span: "feat" }, ...vids.slice(1).map((v) => ({ ...v, span: "wide" as const }))];
  const tiles: GalleryImage[] = [{ ...imgs[0], span: "feat" }, ...imgs.slice(1)];
  vids.forEach((v) => tiles.push({ ...v, span: "wide" }));
  return tiles;
}

export type ExperienceHighlight = { title: string; description: string };
export type ExperienceGalleryItem = {
  src: string;
  alt: string;
  caption: string;
  credit?: { author: string; licence: string; source: string };
};
export type ValueStackRow = { label: string; price: string };
export type FaqItemData = { q: string; a: string };
export type HowItWorksStep = { title: string; description: string };
export type GuaranteeItem = { title: string; description: string };
export type ConsigliereePoint = { title: string; description: string };
export type Testimonial = {
  quote: string;
  author: string;
  rating?: number;
  date?: string;
  signature?: string;
  signatureSub?: string;
  signatureHref?: string;
  image?: string;
};

// The story's own Markdoc tags, registered in keystatic.config.ts too.
// {% stop %}: one stop of the day as a scannable block (components/ItineraryStop).
// {% moment %}: a carrying experience as a full-bleed photo banner in the
// hero's language (components/MomentBanner).
// {% more experience="slug" /%}: a "Read more" fold with that experience's
// full story, fetched when opened (components/ExperienceReadMore).
const STORY_MARKDOC = {
  tags: {
    stop: {
      render: "ItineraryStop",
      children: ["paragraph", "list", "inline"],
      attributes: {
        step: { type: String },
        when: { type: String },
        place: { type: String },
        meaning: { type: String },
        duration: { type: String },
        href: { type: String },
      },
    },
    moment: {
      render: "MomentBanner",
      children: ["paragraph", "inline"],
      attributes: {
        image: { type: String },
        title: { type: String },
        eyebrow: { type: String },
        position: { type: String },
      },
    },
    more: {
      render: "ExperienceReadMore",
      selfClosing: true,
      attributes: {
        experience: { type: String },
        label: { type: String },
      },
    },
  },
};

export type ExperienceTemplateProps = {
  title: string;
  hook: string;
  heroEyebrow: string;
  heroImage: string;
  /** Optional cinematic hero slideshow (images + muted video clips). When set
      with 2+ items it replaces the single hero image, starting on the first. */
  heroMedia?: HeroShowItem[];
  glanceLead: string;
  bestTime: string;
  duration: string;
  glanceIncludes: string;
  highlights: ExperienceHighlight[];
  contentNode: Node;
  momentQuote?: string;
  /** Background for the full-bleed quote band; defaults to the hero image. */
  momentImage?: string;
  gallery: ExperienceGalleryItem[];
  /** Optional short "feel" video clips shown as their own tiles in the gallery. */
  galleryVideos?: { video: string; poster: string; caption: string; alt?: string; lead?: boolean }[];
  /** Our own real footage for this experience (tall clips, mixed in at the front). */
  realClips?: RealClip[];
  bookEyebrow: string;
  bookTitle: string;
  bookLead: string;
  bookNote?: string;
  /** Enquiry-only product: swap checkout price/CTAs for a "request an invitation" flow. */
  isEnquiry?: boolean;
  /** Design-Your-Day funnel: hide the single-experience price everywhere. */
  hidePrice?: boolean;
  /** Show a Design-Your-Day-framed price in the hero instead (amount + note). */
  heroPrice?: { amount: number; note: string; label?: string };
  /** Labels shown in the hero in place of the price line: the tiers that
   *  include it, the price, the day and the transfer. */
  heroLabels?: { tiers?: string[]; from?: number; transfer?: boolean };
  /** Override the primary hero CTA (label + target). */
  heroCtaLabel?: string;
  heroCtaHref?: string;
  /** A second hero action beside the main one (e.g. reserve this experience on its own). */
  heroReserve?: { label: string; href: string };
  /** Put "Add to my day" before heroReserve (whole days: Reserve · Add · Design). */
  heroAddFirst?: boolean;
  /** Show "+ Add to my day" (the site-wide basket) in place of "Why it matters". */
  addToDay?: { slug: string; name: string };
  /** view_item for analytics and dynamic remarketing (id = the feed row's ID). */
  viewItem?: { id: string; name: string; price: number };
  /** A block rendered right after the Reserve/checkout section (above the
      gifts/presents section) — e.g. "What we take care of". */
  postContent?: React.ReactNode;
  /** A full-width block rendered at the very top of the Reserve/checkout section. */
  preBook?: React.ReactNode;
  /** A block rendered at the very end of the page (e.g. single-experience advantages). */
  pageEnd?: React.ReactNode;
  /** Main social-proof line (from Site settings), shown next to ★★★★★ in the hero. */
  socialProof?: string;
  configurator: React.ReactNode;
  valueStackRows: ValueStackRow[];
  valueStackTotal: string;
  /** Hide the struck-through "assembled separately" total when it would sit below our price. */
  showAssembledTotal?: boolean;
  basePrice: number;
  priceNote: string;
  pricePerPerson?: string;
  faq: FaqItemData[];
  howItWorksEyebrow: string;
  howItWorksTitle: string;
  howItWorksSteps: HowItWorksStep[];
  disclosureText: string;
  consigliereEyebrow?: string;
  consigliereTitle?: string;
  consigliereLead?: string;
  consigliereImage?: string;
  consigliereImageMobile?: string;
  consiglierePoints?: ConsigliereePoint[];
  guaranteeEyebrow: string;
  guaranteeTitle: string;
  guaranteeItems: GuaranteeItem[];
  testimonialsEyebrow: string;
  testimonialsTitle: string;
  testimonials: Testimonial[];
  /** When false, testimonials are shown but flagged as samples (no fake stars claimed as verified). */
  reviewsVerified?: boolean;
  /** Aggregate review summary — shown as a star line in the hero, like the home page. */
  reviewAverage?: string;
  reviewCount?: number;
  finalTitle: string;
  finalText: string;
  finalCtaHref: string;
  finalCtaLabel: string;
  /** The signature gift guests receive on this experience. When set, a gift
      line appears in the hero and the gifts showcase runs after checkout. */
  giftFeatured?: GiftKey;
  /** Show the "What's handled for you" value-anchor block. Off by default. */
  showValueAnchor?: boolean;
};

export default function ExperienceTemplate({
  title,
  hook,
  heroEyebrow,
  heroImage,
  heroMedia,
  glanceLead,
  bestTime,
  duration,
  glanceIncludes,
  highlights,
  contentNode,
  momentQuote,
  momentImage,
  gallery,
  galleryVideos,
  realClips,
  bookEyebrow,
  bookTitle,
  bookLead,
  bookNote,
  isEnquiry = false,
  hidePrice = false,
  heroPrice,
  heroLabels,
  heroCtaLabel,
  heroCtaHref = "#book",
  heroReserve,
  heroAddFirst = false,
  addToDay,
  viewItem,
  postContent,
  preBook,
  pageEnd,
  socialProof = "33+ private days arranged · ★★★★★ on Google",
  configurator,
  basePrice,
  priceNote,
  pricePerPerson,
  faq,
  howItWorksEyebrow,
  howItWorksTitle,
  howItWorksSteps,
  disclosureText,
  consigliereEyebrow,
  consigliereTitle,
  consigliereLead,
  consigliereImage,
  consigliereImageMobile,
  consiglierePoints = [],
  guaranteeEyebrow,
  guaranteeTitle,
  guaranteeItems,
  testimonialsEyebrow,
  testimonialsTitle,
  testimonials,
  reviewsVerified = false,
  finalTitle,
  finalText,
  finalCtaHref,
  finalCtaLabel,
  giftFeatured,
  showValueAnchor = false,
}: ExperienceTemplateProps) {
  const transformed = Markdoc.transform(contentNode, STORY_MARKDOC);
  const contentChildren = Tag.isTag(transformed) ? transformed.children : [transformed];

  return (
    <>
      {viewItem && <ViewItemTracker id={viewItem.id} name={viewItem.name} price={viewItem.price} />}
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          {heroMedia && heroMedia.length > 1 ? (
            <HeroShow items={heroMedia} />
          ) : (
            <Image src={heroImage} alt="" fill priority sizes="100vw" />
          )}
        </div>
        <div className={styles.heroScrim} />
        <div className={`wrap ${styles.heroContent}`}>
          <span className="eyebrow">{heroEyebrow}</span>
          <h1 className="display">{title}</h1>
          <div className={styles.heroSub}>{hook}</div>
          {heroLabels ? (
            <ul className={styles.heroLabels} aria-label="At a glance">
              {heroLabels.tiers && heroLabels.tiers.length > 0 && (
                <li className={styles.hlTiers}>
                  <span className={styles.hlTiersLabel}>Included in</span>
                  {heroLabels.tiers.map((t) => (
                    <span key={t} className={`${styles.hlTier} ${t === "Signature" ? styles.hlSig : ""}`}>
                      {t}
                    </span>
                  ))}
                </li>
              )}
              <li>
                {heroLabels.from ? (
                  <>
                    From <b className={styles.hlAmt}>€{heroLabels.from}</b> a{" "}
                  </>
                ) : null}
                Luxor Rising day
              </li>
              {heroLabels.transfer && (
                <li>
                  <span className={styles.hlDesk}>Delivered end to end</span>
                  <span className={styles.hlMob}>End to end</span>
                </li>
              )}
            </ul>
          ) : heroPrice ? (
            <div className={styles.priceRow}>
              <span className="from">{heroPrice.label ?? "From"}</span>
              <span className="amt">€{heroPrice.amount}</span>
              <span className="per">{heroPrice.note}</span>
            </div>
          ) : (
            !isEnquiry &&
            !hidePrice && (
              <div className={styles.priceRow}>
                <span className="from">From</span>
                <span className="amt">€{basePrice}</span>
                <span className="per">{priceNote}</span>
              </div>
            )
          )}
          <div className={styles.heroCta}>
            <Link href={heroCtaHref} className="btn btn-primary btn-lg">
              {heroCtaLabel ?? (isEnquiry ? "Request an invitation →" : "Reserve this experience →")}
            </Link>
            {!heroAddFirst && heroReserve && (
              <Link href={heroReserve.href} className="btn btn-ghost btn-lg">
                {heroReserve.label}
              </Link>
            )}
            {addToDay ? (
              <AddToDay slug={addToDay.slug} name={addToDay.name} variant="hero" />
            ) : (
              <Link href="#content" className="btn btn-ghost btn-lg">
                Why it matters
              </Link>
            )}
            {heroAddFirst && heroReserve && (
              <Link href={heroReserve.href} className="btn btn-ghost btn-lg">
                {heroReserve.label}
              </Link>
            )}
          </div>
          <Link href="/reviews" className={styles.heroTrust} title="Read our reviews">
            <TrustLine text={socialProof} starsClassName="stars" stars="★ ★ ★ ★ ★" /> ↗
          </Link>
          {giftFeatured && (
            <p className={styles.heroGift}>
              <span className={styles.heroGiftMark} aria-hidden>
                ✦
              </span>{" "}
              On this day you receive a signature gift, hand-picked and locally made, yours to
              keep.{" "}
              <Link href="#gifts" className={styles.heroGiftLink}>
                See the gift →
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* AT A GLANCE */}
      <section className={styles.glance}>
        <div className="wrap">
          <p className={styles.glanceLead}>{glanceLead}</p>
          <div className={styles.glanceRule} />
          <div className={styles.glanceFacts}>
            <div className={styles.gf}>
              <span>Duration</span>
              {duration}
            </div>
            <div className={styles.gf}>
              <span>Best time</span>
              {bestTime}
            </div>
            <div className={styles.gf}>
              <span>{isEnquiry ? "Format" : hidePrice ? "In your day" : "From"}</span>
              {isEnquiry ? "Fully bespoke" : hidePrice ? "Included" : <>€{basePrice}</>}
            </div>
            <div className={styles.gf}>
              <span>{isEnquiry ? "Places" : "Cancellation"}</span>
              {isEnquiry ? "By invitation" : "Free, until 48 h before"}
            </div>
          </div>
          {/* Only the feel of the day here — "What we take care of" lives once,
              down in the Reserve section, so it isn't said twice on the page. */}
          {glanceIncludes && <p className={styles.glanceIncl}>{glanceIncludes}</p>}
        </div>
      </section>

      {/* CONTENT (flowing narrative from markdoc) */}
      <section id="content">
        <Reveal className={`wrap ${styles.body}`}>
          {Markdoc.renderers.react(contentChildren, React, { components: { ItineraryStop, MomentBanner, ExperienceReadMore } })}
        </Reveal>
      </section>

      {/* MOMENT (optional dramatic break) */}
      {momentQuote && (
        <section className={styles.moment}>
          <Image src={momentImage || heroImage} alt="" fill sizes="100vw" />
          <div className={styles.momentScrim} />
          <Reveal className={`wrap ${styles.momentIn}`}>
            <p>{momentQuote}</p>
          </Reveal>
        </section>
      )}

      {/* HIGHLIGHTS */}
      {highlights.length > 0 && (
        <section style={{ background: "var(--color-paper)" }}>
          <div className="wrap">
            <div className="center" style={{ marginBottom: ".4rem" }}>
              <span className="eyebrow">On the day</span>
              <h2 className="display">What you&apos;ll experience</h2>
            </div>
            <Reveal className={styles.seeGrid}>
              {highlights.map((h, i) => (
                <div className={styles.see} key={h.title || i}>
                  <div className="ix">{HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length]}</div>
                  <div>
                    <h4>{h.title}</h4>
                    <p>{h.description}</p>
                  </div>
                </div>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* TESTIMONIALS — then the gallery straight after, on the same ground, as one
          continuous part of the page (as on Design Your Day). On phones the
          reviews play as full-screen stories. */}
      {testimonials.length > 0 && (
        <section style={{ background: "var(--color-paper)", paddingBottom: "clamp(1.2rem, 3vw, 2.2rem)" }}>
          <Reveal className="wrap center">
            <span className="eyebrow">{testimonialsEyebrow}</span>
            <h2 className="display">{testimonialsTitle}</h2>
            {!reviewsVerified && (
              <p className={styles.sampleNote}>
                Sample reviews — shown for layout only, to be replaced with real guest words.
              </p>
            )}
            <TestimonialsCarousel items={testimonials} />
          </Reveal>
        </section>
      )}

      {/* GALLERY */}
      {(gallery.length > 0 || (galleryVideos?.length ?? 0) > 0 || (realClips?.length ?? 0) > 0) && (
        <section
          id="gallery"
          style={
            testimonials.length > 0
              ? { background: "var(--color-paper)", paddingTop: "clamp(1rem, 2.5vw, 1.8rem)" }
              : undefined
          }
        >
          <div className="wrap">
            {testimonials.length > 0 ? (
              <div className="center" style={{ marginBottom: "1.6rem" }}>
                <span
                  aria-hidden
                  style={{
                    display: "block",
                    width: 44,
                    height: 1,
                    margin: "0 auto 1.1rem",
                    background: "var(--color-gold, #c9a063)",
                    opacity: 0.6,
                  }}
                />
                <span className="eyebrow">And the moments themselves</span>
                <h3 className="display" style={{ fontSize: "clamp(1.7rem, 3.4vw, 2.4rem)", margin: ".35rem 0 0" }}>
                  Moments from this experience
                </h3>
              </div>
            ) : (
              <div className="center" style={{ marginBottom: "1.8rem" }}>
                <span className="eyebrow">A closer look</span>
                <h2 className="display">Moments from this experience</h2>
              </div>
            )}
            <Gallery tiles={buildGalleryTiles(gallery, galleryVideos, realClips)} />
          </div>
        </section>
      )}

      {/* WHO RUNS YOUR DAY — full-bleed concierge cover, shared with the
          concierge-day page. The full-width image is the break after the gallery. */}
      {consigliereTitle && (
        <ConsigliereSection
          eyebrow={consigliereEyebrow}
          title={consigliereTitle}
          lead={consigliereLead}
          image={consigliereImage}
          mobileImage={consigliereImageMobile}
          points={consiglierePoints}
        />
      )}

      {/* BOOK / CONFIGURATOR */}
      <section
        id="book"
        style={{
          background: "var(--color-paper)",
          // When a preBook band is present it sits flush under the section
          // above (its own padding gives the breathing room), so drop the
          // paper gap on top.
          ...(preBook ? { paddingTop: 0 } : {}),
          // a booking block that is the whole section (a Signature day): no paper below it
          ...(preBook && !bookTitle && !configurator ? { paddingBottom: 0 } : {}),
        }}
      >
        {preBook}
        {(bookTitle || configurator) && (
        <div className="wrap">
          <div className="center" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)", marginBottom: ".3rem" }}>
            <span className="eyebrow">{bookEyebrow}</span>
            <h2 className="display">{bookTitle}</h2>
            <p className="lead" style={{ marginTop: ".6rem" }}>
              {bookLead}
            </p>
            {bookNote && (
              <p style={{ marginTop: ".5rem", fontSize: ".82rem", color: "var(--color-gold-deep)" }}>
                {bookNote}
              </p>
            )}
          </div>
          {configurator}
        </div>
        )}
      </section>

      {postContent}

      {/* SIGNATURE GIFT — below the checkout (as on Design Your Day): the gift
          received here, the story, then the whole set, inviting into DYD. */}
      {giftFeatured && <GiftsSectionServer designHref="/concierge-day" />}

      {/* VALUE ANCHOR — what a private day here is really worth. Hidden by
          default now (toggle `showValueAnchor` in the product page settings). */}
      {showValueAnchor && (
      <section>
        <Reveal className="wrap-narrow center">
          <span className="eyebrow">What&apos;s handled for you</span>
          <h2 className="display">Some of it has a price. The best of it doesn&apos;t.</h2>
          <div className={styles.stack}>
            {VALUE_LINES.map(([label, worth]) => (
              <div className={styles.stackRow} key={label}>
                <span className={styles.label}>{label}</span>
                <span className={styles.worth}>{worth}</span>
              </div>
            ))}
            {!isEnquiry && (
              <div className={`${styles.stackRow} ${styles.fin}`}>
                <span className={styles.label}>Your private experience, from</span>
                <span className={styles.worth}>€{basePrice}</span>
              </div>
            )}
          </div>
        </Reveal>
      </section>
      )}

      {/* GUARANTEE */}
      <section className={styles.guarantee}>
        <Reveal className="wrap">
          <span className="eyebrow" style={{ color: "var(--color-gold-soft)" }}>
            {guaranteeEyebrow}
          </span>
          <h2 className="display">{guaranteeTitle}</h2>
          <div className={styles.grGrid}>
            {guaranteeItems.map((g, i) => (
              <div className={styles.gr} key={g.title || i}>
                <h4>{g.title}</h4>
                <p>{g.description}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      {faq.length > 0 && (
        <section>
          <Reveal className="wrap-narrow">
            <div className="center" style={{ marginBottom: "1.6rem" }}>
              <span className="eyebrow">Good to know</span>
              <h2 className="display">Questions, answered</h2>
            </div>
            <Faq items={faq.map((f) => ({ q: f.q, a: f.a }))} />
          </Reveal>
        </section>
      )}

      {/* FINAL */}
      <section className={styles.final}>
        <Reveal className="wrap-narrow">
          <span className="eyebrow">Your date is waiting</span>
          <h2 className="display">{finalTitle}</h2>
          <p className="lead" style={{ marginTop: ".8rem" }}>
            {finalText}
          </p>
          <div
            style={{
              marginTop: "1.8rem",
              display: "flex",
              gap: ".8rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link href={finalCtaHref} className="btn btn-primary btn-lg">
              {finalCtaLabel}
            </Link>
            <Link href="/concierge-day" className="btn btn-line btn-lg">
              Or build a whole day
            </Link>
          </div>
        </Reveal>
      </section>

      {pageEnd}
    </>
  );
}

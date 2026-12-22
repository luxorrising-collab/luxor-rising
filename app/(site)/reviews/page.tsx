import type { Metadata } from "next";
import Image from "next/image";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import PartnersTrackRecord from "@/components/reviews/PartnersTrackRecord";
import GuestStoriesCarousel from "@/components/reviews/GuestStoriesCarousel";
import TestimonialsCarousel from "@/components/TestimonialsCarousel";
import { reader } from "@/lib/keystatic-reader";
import { sourceStats } from "@/lib/partners";
import { getReviews } from "@/lib/reviews-server";
import { getPartners } from "@/lib/partners-server";
import styles from "@/components/reviews/reviews.module.css";

export const metadata: Metadata = {
  title: "Reviews — what guests say about their private days in Luxor",
  description:
    "What guests say about their private days in Luxor with Luxor Rising, linked to the originals on Google, and the public Google reviews of the local partners we work with.",
  alternates: { canonical: "/reviews" },
};

export default async function ReviewsPage() {
  const [reviews, partners, productSettings] = await Promise.all([
    getReviews(),
    getPartners(),
    reader.singletons.productPageSettings.read(),
  ]);
  // the same "moments" carousel as Design Your Day and the product pages
  const moments = (productSettings?.testimonials ?? []).filter((t) => t.quote && t.author);

  const directSources = partners.filter((p) => p.channel === "direct");
  const partnerSources = partners.filter((p) => p.channel !== "direct");
  const partnerStats = sourceStats(partnerSources);

  // Our own Google Business Profile — the one link that proves the stories below.
  const ourProfile = directSources.find((p) => p.profileUrl) ?? null;

  // The long-form guest stories: reviews of our own days. Featured first,
  // then explicit order, then the fullest account.
  const stories = reviews
    .filter((r) => r.verified && directSources.some((s) => s.slug === r.partner))
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        a.order - b.order ||
        b.quote.length - a.quote.length,
    );

  // The concierge's own transfer company: its public Google record, shown as-is.
  const conciergeCo = partnerSources.find((p) => p.slug === "royal-transfer-egypt") ?? null;
  const asOf = (d: string | null) => {
    const p = d ? new Date(d) : null;
    return p && !Number.isNaN(p.getTime())
      ? p.toLocaleDateString("en-GB", { month: "short", year: "numeric" })
      : "";
  };

  // No rating markup here: Google treats a business's reviews of itself as
  // self-serving, and the originals already live on Google, linked below.

  return (
    <>
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />

      <section className={`wrap ${styles.hero}`}>
        <span className="eyebrow">Guest stories</span>
        <h1 className="display" style={{ margin: ".3rem 0 0" }}>
          The day people don&apos;t stop talking about.
        </h1>
        <p className={styles.heroLead}>
          A private day in Luxor has a way of staying with people. Here are a
          few of those days, told in full — in the words guests reached for
          afterwards.
        </p>
        <dl className={styles.ledger}>
          <div>
            <dt>33+</dt>
            <dd>private days arranged</dd>
          </div>
          <div>
            <dt className={styles.ledgerStars} aria-label="Five stars">★★★★★</dt>
            <dd>
              {ourProfile?.profileUrl ? (
                <a href={ourProfile.profileUrl} target="_blank" rel="noopener noreferrer nofollow">
                  every review on Google ↗
                </a>
              ) : (
                "every review on Google"
              )}
            </dd>
          </div>
          {conciergeCo && conciergeCo.rating > 0 && (
            <div>
              <dt>{conciergeCo.rating.toFixed(1)}</dt>
              <dd>
                {conciergeCo.profileUrl ? (
                  <a href={conciergeCo.profileUrl} target="_blank" rel="noopener noreferrer nofollow">
                    your concierge on Google
                    {conciergeCo.reviewCount > 0 && <> · {conciergeCo.reviewCount} reviews</>} ↗
                  </a>
                ) : (
                  <>
                    your concierge on Google
                    {conciergeCo.reviewCount > 0 && <> · {conciergeCo.reviewCount} reviews</>}
                  </>
                )}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* The guest days, told in full, straight under the hero: equal cards, each opening in place. */}
      {stories.length > 0 && (
        <section className={`wrap ${styles.storiesSection}`} id="stories">
          <div className={styles.sectionHead}>
            <span className="eyebrow">In their own words</span>
            <h2 className="display" style={{ margin: ".2rem 0 0" }}>
              Read the whole stories
            </h2>
            <p>Every story here comes from a guest whose day we arranged, in their own words, linked to the original on Google where they posted it.</p>
          </div>
          <GuestStoriesCarousel stories={stories} />
        </section>
      )}

      {/* Moments: short lines from our guests, the coverflow used across the site — below the stories. */}
      {moments.length > 0 && (
        <section className={styles.momentsBand} aria-label="Moments from our guests">
          <div className={styles.momentsBg} aria-hidden="true">
            <Image src="/images/reviews/desert-sun.jpg" alt="" fill sizes="100vw" />
          </div>
          <div className={styles.momentsInner}>
            <TestimonialsCarousel items={moments} reviewsHref="#stories" />
          </div>
        </section>
      )}

      {/* The receipts — the public track record of the specialists we hand-pick. */}
      {partnerSources.length > 0 && (
        <section className={styles.receipts}>
          <div className="wrap">
            <div className={styles.sectionHead}>
              <span className="eyebrow">The receipts</span>
              <h2 className="display" style={{ margin: ".2rem 0 0" }}>
                The specialists we hand-pick already have a name.
              </h2>
              <p>
                We don&apos;t do it all ourselves — we choose the best local
                driver, guide and boatman, each with their own public record.
                Straight from their profiles, unedited.
              </p>
              {partnerStats && (
                <div className={styles.sectionRating}>
                  <span className={styles.stars}>
                    {"★".repeat(Math.round(partnerStats.average))}
                  </span>
                  <b>{partnerStats.average.toFixed(1)}</b>
                  <span>
                    · {partnerStats.count}{" "}
                    {partnerStats.count === 1 ? "review" : "reviews"} on Google
                  </span>
                  {partnerStats.asOf && (
                    <span className={styles.asof}>· as of {asOf(partnerStats.asOf)}</span>
                  )}
                </div>
              )}
              <span className={styles.vetBadge}>
                <span aria-hidden>🤝</span>
                <span>
                  <strong>Hand-picked and personally tested</strong> — we work
                  alongside every partner, for up to 30 days, before they ever
                  touch your trip.
                </span>
              </span>
            </div>
            <PartnersTrackRecord partners={partnerSources} reviews={reviews} />
          </div>
        </section>
      )}

      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import Faq from "./Faq";
import ExperienceCard from "./ExperienceCard";
import KnowPlace, { SrcLink, type KnowTab } from "./destination/KnowPlace";
import DayReel from "./destination/DayReel";
import type { DestinationGuide, Src } from "@/lib/destination-guide";
import styles from "./DestinationTemplate.module.css";
import d from "./destination/destination.module.css";

// Local prototype only: a quiet link to the property analysis of the area.
// A link, never data: the property pages are not part of the live site.
const PROPERTY_DEV = process.env.NODE_ENV !== "production";

export type DestinationCard = {
  image: string;
  meta: string;
  title: string;
  hook: string;
  badge?: string;
  priceLabel: string;
  priceValue: string;
  priceNote?: string;
  ctaLabel: string;
  href: string;
};
export type GuideSection = { heading: string; body: string };
export type FaqItem = { question: string; answer: string };

export type DestinationData = {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroTrustLine: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  trustItems: string[];
  showFeature: boolean;
  featureEyebrow: string;
  featureTitle: string;
  featureBody: string;
  featureImage: string;
  featurePriceValue: string;
  featurePriceNote: string;
  featureCtaLabel: string;
  featureCtaHref: string;
  experiencesEyebrow: string;
  experiencesTitle: string;
  experiencesLead: string;
  experiences: DestinationCard[];
  guideEyebrow: string;
  guideTitle: string;
  guideIntro: string;
  guideSections: GuideSection[];
  guideLinkLabel: string;
  guideLinkHref: string;
  faqTitle: string;
  faq: FaqItem[];
  closerEyebrow: string;
  closerTitle: string;
  closerText: string;
  closerCtaLabel: string;
  closerCtaHref: string;
  closerSecondaryLabel: string;
  closerSecondaryHref: string;
};

function sourcesOf(guide: DestinationGuide): Src[] {
  const all = [...guide.tabs.flatMap((t) => t.points.map((p) => p.src)), guide.climate.src];
  const seen = new Map<string, Src>();
  for (const s of all) if (s && s.url.startsWith("http") && !seen.has(s.url)) seen.set(s.url, s);
  return [...seen.values()];
}

export default function DestinationTemplate({ data, guide }: { data: DestinationData; guide?: DestinationGuide }) {
  const placeName = guide?.name ?? "";
  // The Keystatic "things to do" notes open the guide; the area guide follows.
  const tabs: KnowTab[] = guide
    ? [
        ...(data.guideSections.length
          ? [
              {
                id: "todo",
                label: "Things to do",
                title: `Things to do in ${placeName}`,
                body: (
                  <>
                    <div className={d.kpOrient}>
                      {data.guideSections.map((s) => (
                        <div key={s.heading}>
                          <h4>{s.heading}</h4>
                          <p>{s.body}</p>
                        </div>
                      ))}
                    </div>
                    {data.guideLinkLabel && (
                      <Link href={data.guideLinkHref} className={d.kpMore}>
                        {data.guideLinkLabel}
                      </Link>
                    )}
                  </>
                ),
              },
            ]
          : []),
        ...guide.tabs,
      ]
    : [];
  const faq = [...data.faq, ...(guide?.faq ?? [])];

  return (
    <>
      {/* HERO */}
      <header className={styles.hero}>
        <div className={styles.heroBg}>
          <Image src={data.heroImage} alt="" fill priority sizes="100vw" />
        </div>
        <div className={styles.heroScrim} />
        <div className={`wrap ${styles.heroContent} ${guide ? styles.heroWide : ""}`}>
          {guide && (
            <nav className={d.crumbs} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden>›</span>
              <span aria-current="page">{placeName}</span>
            </nav>
          )}
          <span className="eyebrow">{data.heroEyebrow}</span>
          <h1 className="display">{data.heroTitle}</h1>
          <p className={styles.heroSub}>{data.heroSubtitle}</p>
          <div className={styles.heroCta}>
            <Link href={data.primaryCtaHref} className="btn btn-primary btn-lg">
              {data.primaryCtaLabel}
            </Link>
            {data.secondaryCtaLabel && (
              <Link href={data.secondaryCtaHref} className="btn btn-ghost btn-lg">
                {data.secondaryCtaLabel}
              </Link>
            )}
          </div>
          {data.heroTrustLine && (
            <Link href="/reviews" className={styles.heroTrust} title="Read our reviews">
              <span className="stars">★ ★ ★ ★ ★</span> {data.heroTrustLine} ↗
            </Link>
          )}
          {guide && (
            <dl className={d.facts} aria-label={`${placeName} key facts`}>
              {guide.facts.map((f) => (
                <div key={f.dt}>
                  <dt>{f.dt}</dt>
                  <dd>{f.dd}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      {/* TRUST STRIP */}
      {data.trustItems.length > 0 && (
        <div className={styles.trust}>
          <div className={`wrap ${styles.trustIn}`}>
            {data.trustItems.map((item, i) => (
              <div className={styles.trustItem} key={item}>
                {i > 0 && <span className={styles.tdot} />}
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AT A GLANCE: the answer first */}
      {guide && (
        <section className={d.summary} aria-labelledby="at-a-glance">
          <h2 id="at-a-glance" className={d.summaryH}>
            {placeName} at a glance
          </h2>
          <p className={d.summaryP}>{guide.summary}</p>
        </section>
      )}

      {/* FEATURE BLOCK (optional) */}
      {data.showFeature && (
        <section>
          <Reveal className={`wrap ${styles.split}`}>
            <div className={styles.splitMedia}>
              <Image src={data.featureImage} alt="" fill sizes="(max-width: 820px) 100vw, 50vw" />
            </div>
            <div className={styles.splitCopy}>
              <span className="eyebrow">{data.featureEyebrow}</span>
              <h2 className="display" style={{ margin: ".3rem 0 1rem" }}>
                {data.featureTitle}
              </h2>
              <p style={{ color: "var(--color-espresso)", opacity: 0.85 }}>{data.featureBody}</p>
              <div className={styles.priceRow}>
                <b>{data.featurePriceValue}</b> <small>{data.featurePriceNote}</small>
                <Link href={data.featureCtaHref} className="btn btn-primary" style={{ marginLeft: "auto" }}>
                  {data.featureCtaLabel}
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* EXPERIENCES */}
      {data.experiences.length > 0 && (
        <section
          id="experiences"
          className={styles.anchor}
          style={{ background: "var(--color-paper)", borderTop: "1px solid var(--color-cream-deep)", borderBottom: "1px solid var(--color-cream-deep)" }}
        >
          <div className="wrap">
            <div className="center">
              <span className="eyebrow">{data.experiencesEyebrow}</span>
              <h2 className="display">{data.experiencesTitle}</h2>
              {data.experiencesLead && (
                <p className="lead" style={{ marginTop: ".6rem", maxWidth: "52ch", marginLeft: "auto", marginRight: "auto" }}>
                  {data.experiencesLead}
                </p>
              )}
            </div>
            <Reveal className={styles.grid}>
              {data.experiences.map((e) => (
                <ExperienceCard
                  key={e.title}
                  href={e.href}
                  src={e.image}
                  alt={e.title}
                  meta={e.meta}
                  title={e.title}
                  hook={e.hook}
                  badge={e.badge || undefined}
                  priceLabel={e.priceLabel}
                  priceValue={e.priceValue}
                  priceNote={e.priceNote || undefined}
                  ctaLabel={e.ctaLabel}
                  ctaVariant="secondary"
                />
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* KNOW THE PLACE: tabbed guide (with the area guide) */}
      {guide ? (
        <section id="guide" className={d.kpWrap} aria-labelledby="guide-h">
          <div className="center" style={{ marginBottom: "1.4rem" }}>
            <span className="eyebrow">{data.guideEyebrow}</span>
            <h2 id="guide-h" className="display" style={{ margin: ".3rem 0 .6rem" }}>
              {data.guideTitle}
            </h2>
            {data.guideIntro && (
              <p style={{ color: "var(--color-muted)", maxWidth: "60ch", margin: "0 auto" }}>{data.guideIntro}</p>
            )}
          </div>
          <KnowPlace eyebrow={`Know ${placeName}`} tabs={tabs} />
        </section>
      ) : (
        data.guideSections.length > 0 && (
          <section id="guide">
            <Reveal className={`wrap-narrow ${styles.guideWrap}`}>
              <span className="eyebrow">{data.guideEyebrow}</span>
              <h2 className="display" style={{ margin: ".3rem 0 1rem" }}>
                {data.guideTitle}
              </h2>
              {data.guideIntro && <p style={{ color: "var(--color-muted)", marginBottom: "1.2rem" }}>{data.guideIntro}</p>}
              {data.guideSections.map((s) => (
                <div key={s.heading}>
                  <h3>{s.heading}</h3>
                  <p>{s.body}</p>
                </div>
              ))}
              {data.guideLinkLabel && (
                <p style={{ marginTop: "1rem" }}>
                  <Link
                    href={data.guideLinkHref}
                    style={{ color: "var(--color-gold-deep)", borderBottom: "1px solid var(--color-gold-soft)", paddingBottom: ".2rem", fontSize: ".85rem" }}
                  >
                    {data.guideLinkLabel}
                  </Link>
                </p>
              )}
            </Reveal>
          </section>
        )
      )}

      {/* A DAY IN THE LIFE: filmic band */}
      {guide && (
        <section className={d.day} aria-labelledby="day-h">
          <div className={d.dayIn}>
            <div className={d.dayHead}>
              <p className={d.dayEye}>{guide.day.eyebrow}</p>
              <h2 id="day-h" className={d.dayH}>
                {guide.day.title}
              </h2>
              <p className={d.dayLede}>{guide.day.lede}</p>
            </div>
            <DayReel scenes={guide.day.scenes} />
          </div>
        </section>
      )}

      {/* SEASONS */}
      {guide && (
        <section className={d.info} aria-labelledby="seasons-h">
          <div className={d.panel}>
            <h2 id="seasons-h" className={d.panelT}>
              When to go: {placeName} month by month
            </h2>
            <div className={d.tableWrap}>
              <table className={d.climate}>
                <caption className={d.srOnly}>Average temperatures in {placeName}, °C</caption>
                <thead>
                  <tr>
                    <th scope="col" />
                    {guide.climate.rows.map((r) => (
                      <th scope="col" key={r.m}>
                        {r.m}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Day</th>
                    {guide.climate.rows.map((r) => (
                      <td key={r.m} className={r.hi >= 36 ? d.hot : r.hi <= 30 ? d.mild : undefined}>
                        {r.hi}°
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Night</th>
                    {guide.climate.rows.map((r) => (
                      <td key={r.m}>{r.lo}°</td>
                    ))}
                  </tr>
                  {guide.climate.rows.some((r) => r.sea != null) && (
                    <tr>
                      <th scope="row">Sea</th>
                      {guide.climate.rows.map((r) => (
                        <td key={r.m}>{r.sea != null ? `${r.sea}°` : "–"}</td>
                      ))}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className={d.note}>
              {guide.climate.note} <SrcLink src={guide.climate.src} />
            </p>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faq.length > 0 && (
        <section style={{ background: "var(--color-paper)" }}>
          <Reveal className="wrap-narrow">
            <div className="center" style={{ marginBottom: "1.6rem" }}>
              <span className="eyebrow">Good to know</span>
              <h2 className="display">{data.faqTitle}</h2>
            </div>
            <Faq items={faq.map((f) => ({ q: f.question, a: f.answer }))} />
          </Reveal>
        </section>
      )}

      {/* SOURCES */}
      {guide && (
        <div className={d.sources} style={{ paddingTop: "clamp(2rem, 4vw, 2.8rem)" }}>
          <details>
            <summary>Sources for the facts on this page</summary>
            <ul>
              {sourcesOf(guide).map((s) => (
                <li key={s.url}>
                  <SrcLink src={s} />
                </li>
              ))}
            </ul>
          </details>
          {PROPERTY_DEV && (
            <Link href={guide.propertyHref} className={d.propLink}>
              Property in this area →
            </Link>
          )}
        </div>
      )}

      {/* CLOSER */}
      <section className={styles.closer}>
        <Reveal className="wrap-narrow">
          <span className="eyebrow">{data.closerEyebrow}</span>
          <h2 className="display">{data.closerTitle}</h2>
          <p className="lead" style={{ marginTop: ".8rem" }}>
            {data.closerText}
          </p>
          <div style={{ marginTop: "1.8rem", display: "flex", gap: ".8rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href={data.closerCtaHref} className="btn btn-primary btn-lg">
              {data.closerCtaLabel}
            </Link>
            {data.closerSecondaryLabel && (
              <Link href={data.closerSecondaryHref} className="btn btn-line btn-lg">
                {data.closerSecondaryLabel}
              </Link>
            )}
          </div>
        </Reveal>
      </section>
    </>
  );
}

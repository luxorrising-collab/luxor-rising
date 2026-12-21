"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type ReactNode } from "react";
import styles from "./SignatureBlock.module.css";
import { experienceHref } from "@/lib/public-slug";
import { SignatureSections, type SignatureTier, type SignatureFlowStep, type SignatureFlowNote } from "./SignatureIncluded";

export type SignatureFeel = "Reality" | "Power" | "Love" | "Freedom" | "Knowledge" | "Return" | "Wonder";

export type SignatureCard = {
  slug: string;
  name: string;
  /** one evocative line */
  line: string;
  /** an honest "who it's for" */
  forWhom: string;
  /** the feeling the day is built around */
  feel: SignatureFeel;
  /** why come and what is taken care of — icon labels, at most six */
  labels?: string[];
  /** a condensed version of the product's hero text, for "Read more" */
  summary?: string;
  /** the product's "What we take care of" items */
  care?: { title: string; note?: string }[];
  /** A day shown here that is not a Signature day (Reality Hunting, from the
   *  Adventure day): its own tag, price and reserve link, no Signature extras. */
  own?: { tag: string; from: number; reserveHref: string; reserveLabel: string; discoverLabel: string };
};

const ico = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);
/** A line icon for each feeling: a crown, a heart, wings, an eye, the sun coming back, a star. */
const FEEL_ICON: Record<SignatureFeel, ReactNode> = {
  // a house with a key-hole: the home you might call yours
  Reality: ico(
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <circle cx="12" cy="13.2" r="1.5" />
      <path d="M12 14.7V17" />
    </>,
  ),
  Power: ico(
    <>
      <path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5L19 17H5L3.5 8.5Z" />
      <path d="M5 20h14" />
    </>,
  ),
  Love: ico(<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" />),
  Freedom: ico(
    <>
      <path d="M12 15c-2-3.6-5.2-6-9.5-6.5 1.6 3.6 4.4 6.6 9.5 8.5 5.1-1.9 7.9-4.9 9.5-8.5-4.3.5-7.5 2.9-9.5 6.5Z" />
      <path d="M12 17v3.5" />
    </>,
  ),
  Knowledge: ico(
    <>
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>,
  ),
  Return: ico(
    <>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
      <path d="M4.5 3.5v3.7h3.7" />
      <circle cx="12" cy="12" r="2.2" />
    </>,
  ),
  // a four-pointed star with a small one beside it: the wonder of a child
  Wonder: ico(
    <>
      <path d="M10 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5Z" />
      <path d="M18 14.5c.3 1.8 1.2 2.7 3 3-1.8.3-2.7 1.2-3 3-.3-1.8-1.2-2.7-3-3 1.8-.3 2.7-1.2 3-3Z" />
    </>,
  ),
};

/** An icon for each "What we take care of" item, picked from its words. */
const CARE_ICONS: [RegExp, ReactNode][] = [
  [/voice/i, ico(<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />)],
  [/principle|ma'at|balance/i, ico(<><path d="M12 4v16M7 20h10M5 8h14" /><path d="M5 8l-2.5 6a3 3 0 0 0 5 0L5 8ZM19 8l-2.5 6a3 3 0 0 0 5 0L19 8Z" /></>)],
  [/falcon|eagle|freedom/i, ico(<><path d="M12 15c-2-3.6-5.2-6-9.5-6.5 1.6 3.6 4.4 6.6 9.5 8.5 5.1-1.9 7.9-4.9 9.5-8.5-4.3.5-7.5 2.9-9.5 6.5Z" /><path d="M12 17v3.5" /></>)],
  [/home|return|seat|centre/i, ico(<><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4.5 3.5v3.7h3.7" /><circle cx="12" cy="12" r="2.2" /></>)],
  [/map|soul/i, ico(<><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>)],
  [/rise over|balloon/i, ico(<><path d="M12 3a6 6 0 0 1 6 6c0 4-6 8-6 8s-6-4-6-8a6 6 0 0 1 6-6Z" /><path d="M10.5 20h3M11 17l-.6 3M13 17l.6 3" /></>)],
  [/sunrise|sunset|dawn|golden/i, ico(<><circle cx="12" cy="13" r="3.4" /><path d="M12 4.5v2M4.5 13H2.5M21.5 13h-2M6 7 4.7 5.7M18 7l1.3-1.3M3 20h18" /></>)],
  [/love/i, ico(<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" />)],
  [/king|crown/i, ico(<><path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5L19 17H5L3.5 8.5Z" /><path d="M5 20h14" /></>)],
  [/egyptologist|guide/i, ico(<><circle cx="12" cy="8" r="3" /><path d="M6 20a6 6 0 0 1 12 0" /></>)],
  [/door to door|private car/i, ico(<><path d="M4 16v-4l2-5h12l2 5v4H4Z" /><circle cx="7.5" cy="16.5" r="1.6" /><circle cx="16.5" cy="16.5" r="1.6" /><path d="M4 12h16" /></>)],
  [/words|knowledge|read/i, ico(<><path d="M12 6.5c-2-1.4-4.6-2-8-2v13c3.4 0 6 .6 8 2 2-1.4 4.6-2 8-2v-13c-3.4 0-6 .6-8 2Z" /><path d="M12 6.5v13" /></>)],
  [/nile|crossing|sail|water/i, ico(<path d="M3 8c3 2 6 2 9 0s6-2 9 0M3 13c3 2 6 2 9 0s6-2 9 0M3 18c3 2 6 2 9 0s6-2 9 0" />)],
  [/stars|table/i, ico(<path d="M20 14a8 8 0 1 1-9-9 7 7 0 0 0 9 9Z" />)],
  [/air|sky/i, ico(<><path d="M12 3a6 6 0 0 1 6 6c0 4-6 8-6 8s-6-4-6-8a6 6 0 0 1 6-6Z" /><path d="M10.5 20h3M11 17l-.6 3M13 17l.6 3" /></>)],
  [/desert/i, ico(<><path d="M3 18c3-5 6-7 9-7s6 2 9 7" /><circle cx="8" cy="8" r="2" /></>)],
  [/horse|camel|feet/i, ico(<><path d="M5 20c1-5 3-8 7-8s6 3 7 8" /><path d="M12 12V8l3-3" /><circle cx="16" cy="4.5" r="1.3" /></>)],
  [/captured|story/i, ico(<><rect x="3" y="7" width="18" height="12" rx="2" /><circle cx="12" cy="13" r="3.4" /><path d="M8.5 7l1.5-2.5h4L15.5 7" /></>)],
  [/temple|chamber|map/i, ico(<><path d="M4 10 12 5l8 5" /><path d="M5 10h14M7 10v9M12 10v9M17 10v9M4 19h16" /></>)],
  [/distance|world/i, ico(<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6L12 3Z" />)],
  [/quiet|still|alone|hour/i, ico(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>)],
  [/moment|own/i, ico(<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" />)],
];
const SPARK = ico(<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />);
const careIcon = (title: string) => CARE_ICONS.find(([re]) => re.test(title))?.[1] ?? SPARK;

/**
 * The signature experiences, shown once on the page and one at a time, as a
 * single premium hero card in the style of the experience cards below it. A row
 * of feelings — Power, Love, Freedom, Knowledge, Return — chooses the card (no autoplay:
 * the guest decides). Phones get the tall image; swipe or tap a feeling.
 */
export default function SignatureBlock({
  cards,
  from,
  tierFrom,
  socialProof,
  tier,
  flow,
  flowNotes,
  id = "signature",
}: {
  cards: SignatureCard[];
  /** the lowest day price a whole day built around a feeling is taken at */
  from: number;
  /** each depth's day price: the same day at Adventure, Original or Signature */
  tierFrom?: { adventure: number; original: number; signature: number };
  /** what every Signature day includes, as on the product page and the checkout */
  tier?: SignatureTier;
  flow?: SignatureFlowStep[];
  flowNotes?: SignatureFlowNote[];
  /** e.g. "4.9 · 33+ private days arranged" (Site settings) */
  socialProof?: string;
  id?: string;
}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const touch = useRef<number | null>(null);
  const n = cards.length;
  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);
  if (!n) return null;
  const c = cards[active];

  return (
    <div className={styles.block} id={id}>
      <div className={styles.head}>
        <span className="eyebrow">Signature experiences</span>
        <h3 className={styles.title}>Whole days built around a feeling</h3>
      </div>

      <div className={styles.feels} role="tablist" aria-label="Choose a feeling">
        {cards.map((card, i) => (
          <button
            key={card.slug}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            className={`${styles.feel} ${i === active ? styles.feelOn : ""}`}
            onClick={() => go(i)}
          >
            <span className={styles.feelIco}>{FEEL_ICON[card.feel]}</span>
            <span className={styles.feelWord}>{card.feel}</span>
          </button>
        ))}
      </div>

      <div
        className={`${styles.stage} ${open ? styles.stageOpen : ""}`}
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
        }}
      >
        {/* every image is stacked and cross-fades; the wide crop on large screens, the tall one on phones */}
        {cards.map((card, i) => (
          <picture key={card.slug} className={`${styles.pic} ${i === active ? styles.picOn : ""}`} aria-hidden>
            <source media="(max-width: 680px)" srcSet={`/images/cards/${card.slug}.jpg`} />
            <img src={`/images/cards/wide/${card.slug}.jpg`} alt="" className={styles.img} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
          </picture>
        ))}
        <span className={styles.scrim} aria-hidden />

        <span className={styles.tag}>
          <svg className={styles.tagStar} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 2.5l2.6 6.6 7 .5-5.4 4.5 1.8 6.9L12 17.2l-6 3.8 1.8-6.9L2.4 9.6l7-.5Z" />
          </svg>
          {c.own?.tag ?? "Signature experience"}
        </span>
        <span className={styles.count} aria-hidden>
          {String(active + 1).padStart(2, "0")} <i>/</i> {String(n).padStart(2, "0")}
        </span>

        <div className={styles.tx} key={c.slug}>
          <span className={styles.kicker}>
            <span className={styles.kickerIco}>{FEEL_ICON[c.feel]}</span>
            {c.feel} · {c.forWhom}
          </span>
          <h4 className={styles.name}>{c.name}</h4>
          {c.line ? <p className={styles.line}>{c.line}</p> : null}
          <span className={styles.rule} aria-hidden />
          {c.labels?.length ? (
            <ul className={styles.feats}>
              {c.labels.slice(0, 6).map((t) => (
                <li key={t} className={styles.feat}>
                  <span className={styles.featIco}>{careIcon(t)}</span>
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
          <div className={styles.foot}>
            {/* whole days are not sold alone: into the reservation, on the choice of depth */}
            <Link href={c.own?.reserveHref ?? `/concierge-day/reserve?pick=${c.slug}`} className="btn btn-primary btn-lg">
              {c.own?.reserveLabel ?? "Reserve this day →"}
            </Link>
            <Link href={experienceHref(c.slug)} className="btn btn-ghost btn-lg">
              {c.own?.discoverLabel ?? "Discover the day →"}
            </Link>
            <button
              type="button"
              className={styles.readBtn}
              aria-expanded={open}
              aria-controls={`${id}-more`}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? "Read less" : "Read more"} <span aria-hidden className={open ? styles.chevUp : styles.chev}>⌄</span>
            </button>
          </div>
          <ul className={styles.trust}>
            {socialProof ? (
              <li>
                <span aria-hidden className={styles.trustStar}>★</span> {socialProof}
              </li>
            ) : null}
            <li>Free cancellation until 48 hours before</li>
            {c.own ? (
              <li>From €{c.own.from} a day, for your whole group</li>
            ) : tierFrom ? (
              <li>From €{tierFrom.adventure} a day, for your whole group</li>
            ) : (
              <li>
                <a href="#gifts" className={styles.trustGift}>
                  With the Signature gift collection →
                </a>
              </li>
            )}
          </ul>
        </div>

        {n > 1 ? (
          <>
            <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => go(active - 1)} aria-label="Previous signature experience">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => go(active + 1)} aria-label="Next signature experience">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        ) : null}
      </div>

      {/* "Read more": the story in brief, what is taken care of, and the price — attached under the card */}
      <div id={`${id}-more`} className={`${styles.more} ${open ? styles.moreOpen : ""}`} aria-hidden={!open}>
        <div className={styles.moreInner} key={c.slug}>
          <div className={styles.moreStory}>
            <span className={styles.moreEyebrow}>The day in brief</span>
            {c.summary ? <p className={styles.moreText}>{c.summary}</p> : null}
            <p className={styles.morePrice}>
              From <b>€{c.own?.from ?? from}</b> a day · private, for one to four guests
            </p>
            {!c.own && tierFrom ? (
              <p className={styles.moreText}>
                When you reserve, you choose how deep the day goes; fully hosted, your concierge also{" "}
                <Link href="/private-villas" tabIndex={open ? 0 : -1}>arranges your stay</Link>.
              </p>
            ) : null}
            <Link href={experienceHref(c.slug)} className={styles.moreLink} tabIndex={open ? 0 : -1}>
              The full story of {c.name} →
            </Link>
          </div>
          {c.care?.length ? (
            <div className={styles.moreCare}>
              <span className={styles.moreEyebrow}>What we take care of</span>
              <ul className={styles.careList}>
                {c.care.map((t) => (
                  <li key={t.title} className={styles.careItem}>
                    <span className={styles.careIco}>{careIcon(t.title)}</span>
                    <span>
                      <b>{t.title}</b>
                      {t.note ? <small>{t.note}</small> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {/* the rest of the day, as on its page and in the checkout: each section folded */}
          {c.own ? null : (
            <div className={styles.moreGroups}>
              <SignatureSections card={tier} flow={flow} flowNotes={flowNotes} />
            </div>
          )}
        </div>
      </div>

      <p className={styles.reassure}>
        Each one takes a whole private day, from €{from}, door to door. 20% secures your date.
      </p>
      {/* the other two ways in, under the whole days */}
      <div className={styles.orWays}>
        <h3 className={styles.orTitle}>Or design your day in detail, and pick single experiences</h3>
      </div>
    </div>
  );
}

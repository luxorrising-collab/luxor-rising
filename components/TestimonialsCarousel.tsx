"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./TestimonialsCarousel.module.css";
import { withReviewClips } from "@/lib/review-clips";
import GalleryStories, { type StoryItem } from "./GalleryStories";

// Every card is our own footage, filmed on our own days in Luxor (not on the
// reviewer's day), so the label says exactly that.
const FILMED = "Filmed on a Luxor Rising day";

export type Moment = {
  quote: string;
  author?: string | null;
  rating?: number | null;
  signature?: string | null;
  signatureSub?: string | null;
  signatureHref?: string | null;
  image?: string | null;
};

/** A muted looping clip behind a card; only the cards in and next to focus load one. */
function CardClip({ src, poster, play, sound = false }: { src: string; poster?: string; play: boolean; sound?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // muted is set before play(): browsers only autoplay a muted clip
    el.muted = !sound;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (play && !reduce) el.play().catch(() => {});
    else el.pause();
  }, [play, sound]);
  return <video ref={ref} className={styles.img} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden />;
}

/** A 3-D "coverflow" carousel of powerful review excerpts: one moment in focus,
 *  neighbours scaled back and faded for depth. The author repeats (mostly one
 *  guest for now) so it's kept quiet here — full attribution + verification live
 *  on the reviews page, linked below. Auto-advances, pauses on hover/focus, and
 *  respects prefers-reduced-motion.
 *  On wide screens the stage runs the full width of the page: the middle three
 *  cards keep their places, and the cards beyond them carry on outward, smaller
 *  and fading gradually into the page at both edges. */
export default function TestimonialsCarousel({
  items: quotes,
  reviewsHref = "/reviews",
}: {
  items: Moment[];
  reviewsHref?: string;
}) {
  // mobile-format cards: every quote on a real clip (Daniela Hall's on real photos),
  // with our subtitled films mixed in between
  const items = useMemo(() => withReviewClips(quotes), [quotes]);
  const n = items.length;
  const [sound, setSound] = useState(false);
  // a tap on the card in focus opens every review full screen, like the gallery
  const [viewer, setViewer] = useState<number | null>(null);
  const stories = useMemo<StoryItem[]>(
    () =>
      items.map((t) =>
        t.film
          ? { video: t.film.video, poster: t.film.poster, caption: t.film.caption, sound: t.film.sound, tag: FILMED }
          : {
              video: t.video,
              poster: t.poster,
              image: t.image ?? undefined,
              quote: { text: t.quote, signature: t.signature ?? undefined, signatureSub: t.signatureSub ?? undefined },
              tag: FILMED,
            },
      ),
    [items],
  );
  const openViewer = (i: number) => (e: React.MouseEvent) => {
    // links and buttons on the card keep their own job
    if ((e.target as HTMLElement).closest("a, button")) return;
    setPaused(true);
    setViewer(i);
  };
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  // On wide screens the coverflow opens up to five cards in view.
  const [wide, setWide] = useState(false);
  // The width of the centre column the middle three cards are laid out on; on
  // wide screens every position is measured from it, so they never move.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [cw, setCw] = useState(0);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCw(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 980px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (n <= 1 || paused) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % n), items[idx]?.film ? 9000 : 5200);
    return () => clearTimeout(t);
  }, [n, paused, idx, items]);
  // the sound goes off again whenever the focus moves on
  useEffect(() => setSound(false), [idx]);

  if (!n) return null;
  const go = (i: number) => setIdx(((i % n) + n) % n);

  // Position each slide by its signed distance from the focused one. Every card
  // keeps the same size: the neighbours sit side by side, a little dimmer, and
  // fade out toward the edges of the stage (on phones the next card peeks in).
  function place(i: number): React.CSSProperties {
    let off = (((i - idx) % n) + n) % n;
    if (off > n / 2) off -= n;
    const a = Math.abs(off);
    const dir = off < 0 ? -1 : 1;
    const base = "translate(-50%, -50%)";
    if (off === 0)
      return { left: "50%", transform: base, opacity: 1, filter: "none", zIndex: 4, pointerEvents: "auto" };
    // the card's width as laid out by the CSS (wide / tablet / phone)
    const card = wide ? Math.min(cw * 0.34, 330) : cw < 620 ? Math.min(cw * 0.74, 320) : Math.min(cw * 0.6, 330);
    const gap = wide ? 22 : 14;
    const x = a * (card + gap);
    const far = wide ? a > 3 : a > 1;
    return {
      left: `calc(50% + ${dir * x}px)`,
      ...(wide ? { width: card } : {}),
      transform: base,
      opacity: far ? 0 : Math.max(0.45, 1 - 0.18 * a),
      filter: `brightness(${Math.max(0.55, 0.88 - 0.1 * (a - 1))})`,
      zIndex: 3,
      pointerEvents: far ? "none" : "auto",
      cursor: "pointer",
    };
  }

  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      style={{ "--cw": `${cw}px` } as React.CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* phones: the reviews as full-screen stories, like the opened gallery */}
      <div className={styles.phoneStories}>
        <GalleryStories items={stories} label="Guest reviews" />
      </div>
      <div className={styles.deskOnly}>
      <div className={styles.stage}>
        {items.map((t, i) => {
          const isCenter = (((i - idx) % n) + n) % n === 0;
          const dist = Math.min((((i - idx) % n) + n) % n, (((idx - i) % n) + n) % n);
          if (t.film)
            return (
              <figure
                key={i}
                className={`${styles.slide} ${styles.film}`}
                style={place(i)}
                aria-hidden={!isCenter}
                aria-label={t.film.caption}
                onClick={!isCenter ? () => go(i) : openViewer(i)}
              >
                {dist <= (wide ? 6 : 2) && (
                  <Image className={styles.img} src={t.film.poster} alt="" aria-hidden fill sizes="(max-width: 620px) 82vw, 330px" quality={70} draggable={false} />
                )}
                {dist <= 1 && <CardClip src={t.film.video} poster={t.film.poster} play={isCenter} sound={isCenter && sound} />}
                <div className={styles.filmShade} aria-hidden="true" />
                <span className={styles.filmTag}>{FILMED}</span>
                <span className={styles.filmCap}>{t.film.caption}</span>
                {isCenter && t.film.sound && (
                  <button
                    type="button"
                    className={styles.soundBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSound((v) => !v);
                      setPaused(true);
                    }}
                    aria-pressed={sound}
                  >
                    {sound ? "Sound off" : "Sound on"}
                  </button>
                )}
              </figure>
            );
          return (
            <figure
              key={i}
              className={styles.slide}
              style={place(i)}
              aria-hidden={!isCenter}
              onClick={!isCenter ? () => go(i) : openViewer(i)}
            >
              {t.image && dist <= (wide ? 6 : 2) && (
                <Image
                  className={styles.img}
                  src={t.image}
                  alt=""
                  aria-hidden
                  fill
                  sizes="(max-width: 620px) 82vw, 330px"
                  quality={75}
                  draggable={false}
                />
              )}
              {t.video && dist <= 1 && <CardClip src={t.video} poster={t.poster} play={dist === 0} />}
              <div className={styles.tint} aria-hidden="true" />
              <span className={styles.filmTag}>{FILMED}</span>
              <div className={styles.body}>
                <blockquote className={styles.quote}>&ldquo;{t.quote}&rdquo;</blockquote>
              </div>
              {t.signature && (
                <figcaption className={styles.sig}>
                  {t.signatureHref && isCenter ? (
                    <Link href={t.signatureHref} className={styles.sigLink}>
                      {t.signature}
                    </Link>
                  ) : (
                    <span className={styles.sigName}>{t.signature}</span>
                  )}
                  {t.signatureSub && <span className={styles.sigSub}>{t.signatureSub}</span>}
                </figcaption>
              )}
            </figure>
          );
        })}

        {n > 1 && (
          <>
            <button
              type="button"
              className={`${styles.arrow} ${styles.prev}`}
              onClick={() => go(idx - 1)}
              aria-label="Previous review"
            >
              ‹
            </button>
            <button
              type="button"
              className={`${styles.arrow} ${styles.next}`}
              onClick={() => go(idx + 1)}
              aria-label="Next review"
            >
              ›
            </button>
          </>
        )}
      </div>

      {n > 1 && (
        <div className={styles.dots} role="tablist" aria-label="Choose a review">
          {items.map((_, i) => (
            <button
              type="button"
              key={i}
              className={`${styles.dot} ${items[i].film ? styles.dotFilm : ""} ${i === idx ? styles.on : ""}`}
              aria-label={items[i].film ? `Film: ${items[i].film!.caption}` : `Review ${i + 1} of ${n}`}
              aria-current={i === idx}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
      </div>

      {viewer !== null && (
        <GalleryStories
          items={stories}
          label="Guest reviews"
          start={viewer}
          onClose={() => {
            setViewer(null);
            setPaused(false);
          }}
        />
      )}

      <Link href={reviewsHref} className={styles.foot}>
        Verified guest reviews — read them in full ↗
      </Link>
    </div>
  );
}

"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import styles from "./GalleryStories.module.css";
import { isPeopleVisualisation, VISUALISATION_TAG } from "@/lib/visualisation";

export type StoryItem = {
  image?: string;
  video?: string;
  poster?: string;
  caption?: string;
  alt?: string;
  /** spoken and subtitled: offers sound */
  sound?: boolean;
  /** a guest's words, set over the picture (the review stories) */
  quote?: { text: string; signature?: string; signatureSub?: string };
  /** a small label at the top, e.g. "Filmed on a Luxor Rising day" */
  tag?: string;
};

const PHOTO_MS = 5000;
const QUOTE_MS = 7000;
const CLIP_MAX_MS = 16000;

/**
 * Full-screen stories, the way Instagram does them: every moment fills the screen
 * edge to edge. Swipe or tap the sides to move; it moves on by itself (a photo every
 * few seconds, a clip when it ends); press and hold to pause. Clips load only when
 * their slide is near. With `onClose` it opens as an overlay over the page, starting
 * at `start`, with a close button (and Esc).
 */
export default function GalleryStories({
  items,
  label = "Moments",
  start = 0,
  onClose,
}: {
  items: StoryItem[];
  label?: string;
  start?: number;
  onClose?: () => void;
}) {
  const n = items.length;
  const overlay = !!onClose;
  const track = React.useRef<HTMLDivElement>(null);
  const wrap = React.useRef<HTMLDivElement>(null);
  const [idx, setIdx] = React.useState(Math.max(0, Math.min(n - 1, start)));
  const [inView, setInView] = React.useState(overlay);
  const [held, setHeld] = React.useState(false);
  const [sound, setSound] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const videos = React.useRef<(HTMLVideoElement | null)[]>([]);

  React.useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  // as an overlay: open at the chosen moment, keep the page still, close on Esc
  React.useEffect(() => {
    if (!overlay) return;
    const el = track.current;
    if (el) el.scrollLeft = Math.max(0, Math.min(n - 1, start)) * el.clientWidth;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
      else if (e.key === "ArrowRight") el?.scrollBy({ left: el.clientWidth, behavior: "smooth" });
      else if (e.key === "ArrowLeft") el?.scrollBy({ left: -el.clientWidth, behavior: "smooth" });
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
    // opened once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // on screen? (auto-advance and playback only then)
  React.useEffect(() => {
    if (overlay) return;
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [overlay]);

  // which slide is showing, from the scroll position (swipes included)
  React.useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
        setIdx((p) => (p === i ? p : Math.max(0, Math.min(n - 1, i))));
      });
    };
    el.addEventListener("scroll", on, { passive: true });
    return () => {
      el.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  const go = React.useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      // past the last moment, an overlay closes; inline stories loop
      if (overlay && i >= n) return onClose?.();
      const to = ((i % n) + n) % n;
      el.scrollTo({ left: to * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
      setIdx(to);
    },
    [n, reduced, overlay, onClose],
  );

  // the sound goes off when the slide changes
  React.useEffect(() => setSound(false), [idx]);

  // play the showing clip, pause the rest
  React.useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      v.muted = !(i === idx && sound);
      if (i === idx && inView && !held && !reduced) v.play().catch(() => {});
      else v.pause();
    });
  }, [idx, inView, held, sound, reduced]);

  // auto-advance with a progress bar, like stories
  React.useEffect(() => {
    setProgress(0);
  }, [idx]);
  React.useEffect(() => {
    if (!inView || held || reduced || n < 2) return;
    const item = items[idx];
    const still = item.quote ? QUOTE_MS : PHOTO_MS;
    const start0 = performance.now() - progress * still;
    let raf = 0;
    const tick = (now: number) => {
      const v = videos.current[idx];
      let p: number;
      if (item.video && !item.quote && v && v.duration && isFinite(v.duration)) {
        p = Math.min(1, v.currentTime / Math.min(v.duration, CLIP_MAX_MS / 1000));
      } else {
        p = Math.min(1, (now - start0) / (item.video && !item.quote ? CLIP_MAX_MS : still));
      }
      setProgress(p);
      if (p >= 1) go(idx + 1);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // progress is read once when (re)starting, on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, inView, held, reduced, n, items, go]);

  if (!n) return null;
  const segs = n <= 24;
  const cur = items[idx];
  const shell = (
    <div
      ref={wrap}
      className={`${styles.wrap} ${overlay ? styles.overlay : ""}`}
      aria-roledescription="carousel"
      aria-label={label}
      role={overlay ? "dialog" : undefined}
      aria-modal={overlay || undefined}
    >
      <div
        ref={track}
        className={styles.track}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
        onClick={(e) => {
          // a tap on the left third goes back, on the right third forward (a swipe scrolls)
          const r = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          if (x < 0.33) go(idx - 1);
          else if (x > 0.67) go(idx + 1);
        }}
      >
        {items.map((it, i) => {
          const near = Math.abs(i - idx) <= 1;
          return (
            <figure key={i} className={styles.slide} aria-hidden={i !== idx} aria-label={`${i + 1} of ${n}`}>
              {it.video ? (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  className={styles.media}
                  poster={it.poster ?? it.image}
                  muted
                  playsInline
                  loop={!!it.quote}
                  preload="none"
                  onEnded={() => i === idx && !it.quote && go(idx + 1)}
                >
                  {near && <source src={it.video} type="video/mp4" />}
                </video>
              ) : (
                Math.abs(i - idx) <= 2 && (
                  <Image
                    className={`${styles.media} ${i === idx && !reduced ? styles.drift : ""}`}
                    src={it.image ?? ""}
                    alt={it.alt ?? it.caption ?? ""}
                    fill
                    sizes="100vw"
                  />
                )
              )}
              {it.quote && (
                <div className={styles.quoteWrap}>
                  <blockquote className={styles.quote}>&ldquo;{it.quote.text}&rdquo;</blockquote>
                  {it.quote.signature && (
                    <p className={styles.quoteSig}>
                      {it.quote.signature}
                      {it.quote.signatureSub && <span>{it.quote.signatureSub}</span>}
                    </p>
                  )}
                </div>
              )}
            </figure>
          );
        })}
      </div>

      {/* top: progress, like stories */}
      <div className={styles.top} aria-hidden="true">
        {segs ? (
          <div className={styles.segs}>
            {items.map((_, i) => (
              <span key={i} className={styles.seg}>
                <i style={{ transform: `scaleX(${i < idx ? 1 : i === idx ? progress : 0})` }} />
              </span>
            ))}
          </div>
        ) : (
          <div className={styles.segs}>
            <span className={styles.seg}>
              <i style={{ transform: `scaleX(${(idx + progress) / n})` }} />
            </span>
          </div>
        )}
        <div className={styles.meta}>
          <span className={styles.count}>
            {idx + 1} / {n}
          </span>
          {cur.tag ? <span className={styles.film}>{cur.tag}</span> : cur.video && <span className={styles.film}>Film</span>}
        </div>
      </div>

      {overlay && (
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          ✕
        </button>
      )}

      {/* for keyboards and screen readers (taps and swipes work on the picture itself) */}
      <button type="button" className={styles.srBtn} aria-label="Previous" onClick={() => go(idx - 1)} />
      <button type="button" className={styles.srBtn} aria-label="Next" onClick={() => go(idx + 1)} />

      {/* bottom: the caption */}
      <div className={styles.bottom}>
        {cur.caption && !cur.quote && <p className={styles.caption}>{cur.caption}</p>}
        {isPeopleVisualisation(cur.video) && <span className={styles.vis}>{VISUALISATION_TAG}</span>}
        {cur.video && cur.sound && (
          <button type="button" className={styles.sound} onClick={() => setSound((v) => !v)} aria-pressed={sound}>
            {sound ? "Sound off" : "Sound on"}
          </button>
        )}
      </div>
    </div>
  );
  // an overlay renders into <body>, clear of any animated (transformed) parent
  return overlay ? createPortal(shell, document.body) : shell;
}

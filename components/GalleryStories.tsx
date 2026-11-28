"use client";

import * as React from "react";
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
};

const PHOTO_MS = 5000;
const CLIP_MAX_MS = 16000;

/**
 * The gallery on phones, the way Instagram stories feel: every moment fills the
 * screen like the hero, edge to edge and top to bottom. Swipe or tap the sides to
 * move; it moves on by itself while it is on screen (a photo every 5 s, a clip
 * when it ends); press and hold to pause. Clips load only when their slide is near.
 */
export default function GalleryStories({ items, label = "Moments" }: { items: StoryItem[]; label?: string }) {
  const n = items.length;
  const track = React.useRef<HTMLDivElement>(null);
  const wrap = React.useRef<HTMLDivElement>(null);
  const [idx, setIdx] = React.useState(0);
  const [inView, setInView] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [sound, setSound] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const videos = React.useRef<(HTMLVideoElement | null)[]>([]);

  React.useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  // on screen? (auto-advance and playback only then)
  React.useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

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
      const to = ((i % n) + n) % n;
      el.scrollTo({ left: to * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
      setIdx(to);
    },
    [n, reduced],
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
    let start = performance.now() - progress * PHOTO_MS;
    let raf = 0;
    const tick = (now: number) => {
      const v = videos.current[idx];
      let p: number;
      if (item.video && v && v.duration && isFinite(v.duration)) {
        p = Math.min(1, v.currentTime / Math.min(v.duration, CLIP_MAX_MS / 1000));
      } else {
        p = Math.min(1, (now - start) / (item.video ? CLIP_MAX_MS : PHOTO_MS));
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
  return (
    <div ref={wrap} className={styles.wrap} aria-roledescription="carousel" aria-label={label}>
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
                  loop={false}
                  preload="none"
                  onEnded={() => i === idx && go(idx + 1)}
                >
                  {near && <source src={it.video} type="video/mp4" />}
                </video>
              ) : (
                Math.abs(i - idx) <= 2 && (
                  <Image className={`${styles.media} ${i === idx && !reduced ? styles.drift : ""}`} src={it.image ?? ""} alt={it.alt ?? it.caption ?? ""} fill sizes="100vw" />
                )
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
          {cur.video && <span className={styles.film}>Film</span>}
        </div>
      </div>

      {/* for keyboards and screen readers (taps and swipes work on the picture itself) */}
      <button type="button" className={styles.srBtn} aria-label="Previous" onClick={() => go(idx - 1)} />
      <button type="button" className={styles.srBtn} aria-label="Next" onClick={() => go(idx + 1)} />

      {/* bottom: the caption */}
      <div className={styles.bottom}>
        {cur.caption && <p className={styles.caption}>{cur.caption}</p>}
        {isPeopleVisualisation(cur.video) && <span className={styles.vis}>{VISUALISATION_TAG}</span>}
        {cur.video && cur.sound && (
          <button type="button" className={styles.sound} onClick={() => setSound((v) => !v)} aria-pressed={sound}>
            {sound ? "Sound off" : "Sound on"}
          </button>
        )}
      </div>
    </div>
  );
}

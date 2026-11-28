"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import styles from "./Gallery.module.css";
import LazyClip from "./LazyClip";
import GalleryStories from "./GalleryStories";
import { isPeopleVisualisation, VISUALISATION_NOTE, VISUALISATION_TAG } from "@/lib/visualisation";

export type GalleryImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  span?: "feat" | "wide" | "tall";
  /** Spoken and subtitled: opens with sound in the lightbox. */
  sound?: boolean;
  /** When set, this tile is a muted looping video (src is used as its poster). */
  video?: string;
  poster?: string;
  /** Open-licence photo credit, shown when the photo opens. */
  credit?: { author: string; licence: string; source: string };
};

// "CC BY-SA 4.0" → its licence page; public domain / CC0 link to their deeds.
const licenceUrl = (licence: string) => {
  const m = licence.match(/CC (BY(?:-SA)?) (\d\.\d)/i);
  if (m) return `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/`;
  if (/CC0/i.test(licence)) return "https://creativecommons.org/publicdomain/zero/1.0/";
  return undefined;
};

export type GalleryPlaceholder = {
  placeholder: true;
  caption: string;
  span?: "feat" | "wide";
};

type Tile = GalleryImage | GalleryPlaceholder;

export default function Gallery({ tiles }: { tiles: Tile[] }) {
  const photos = tiles.filter((t): t is GalleryImage => !("placeholder" in t));
  // A long gallery opens with its first tiles and a "Show all" button, so the page
  // stays light (the clips load only as they come near anyway).
  const [all, setAll] = useState(false);
  const collapsible = tiles.length > 30;
  const shown = collapsible && !all ? tiles.slice(0, 20) : tiles;
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((i) => {
        if (i === null) return i;
        return (i + delta + photos.length) % photos.length;
      });
    },
    [photos.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openIndex, close, step]);

  const active = openIndex !== null ? photos[openIndex] : null;
  let photoCursor = -1;

  return (
    <>
      {/* phones: full-screen stories, like the hero */}
      <div className={styles.phone}>
        <GalleryStories
          items={photos.map((p) => ({ image: p.src, video: p.video, poster: p.poster, caption: p.caption, alt: p.alt, sound: p.sound }))}
        />
      </div>
      <div className={styles.desk}>
      <div className={styles.mosaic}>
        {shown.map((t, i) => {
          if ("placeholder" in t) {
            return (
              <figure
                key={i}
                className={`${styles.tile} ${styles.placeholder} ${
                  t.span ? styles[t.span] : ""
                }`}
              >
                <div className={styles.placeholderFill} />
                <figcaption className={styles.caption}>
                  {t.caption}{" "}
                  <span className={styles.placeholderTag}>Photo coming</span>
                </figcaption>
              </figure>
            );
          }
          photoCursor++;
          const idx = photoCursor;
          return (
            <figure
              key={i}
              className={`${styles.tile} ${t.span ? styles[t.span] : ""}`}
              onClick={() => setOpenIndex(idx)}
            >
              {t.video ? (
                <>
                  <LazyClip src={t.video} poster={t.poster ?? t.src} reduced={reduced} />
                  <span className={styles.playBadge}>Film</span>
                </>
              ) : (
                <Image src={t.src} alt={t.alt} fill sizes="(max-width: 680px) 50vw, 25vw" />
              )}
              <figcaption className={styles.caption}>
                {t.caption}
                {isPeopleVisualisation(t.video) && <span className={styles.vis}>{VISUALISATION_TAG}</span>}
              </figcaption>
            </figure>
          );
        })}
      </div>
      {collapsible && (
        <div className={styles.moreWrap}>
          <button type="button" className={styles.moreBtn} aria-expanded={all} onClick={() => setAll((v) => !v)}>
            {all ? "Show less" : `Show all ${tiles.length} moments`}
          </button>
        </div>
      )}
      </div>

      <div
        className={`${styles.lightbox} ${active ? styles.open : ""}`}
        aria-hidden={!active}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <button className={styles.lbClose} aria-label="Close" onClick={close}>
          &times;
        </button>
        <button
          className={`${styles.lbNav} ${styles.lbPrev}`}
          aria-label="Previous"
          onClick={() => step(-1)}
        >
          &lsaquo;
        </button>
        <figure className={styles.lbFig}>
          {active && (
            <div className={styles.lbImgWrap}>
              {active.video ? (
                <video
                  src={active.video}
                  poster={active.poster ?? active.src}
                  controls
                  autoPlay
                  loop
                  muted={!active.sound}
                  playsInline
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              ) : (
                <Image
                  src={active.src}
                  alt={active.alt}
                  fill
                  sizes="90vw"
                  style={{ objectFit: "contain" }}
                />
              )}
            </div>
          )}
          <figcaption>
            {active?.caption}
            {isPeopleVisualisation(active?.video) && <span className={styles.lbVis}>{VISUALISATION_NOTE}</span>}
            {active?.credit && (
              <span className={styles.lbCredit}>
                Photo:{" "}
                <a href={active.credit.source} target="_blank" rel="noopener nofollow">
                  {active.credit.author}
                </a>
                {" · "}
                {licenceUrl(active.credit.licence) ? (
                  <a href={licenceUrl(active.credit.licence)} target="_blank" rel="noopener nofollow">
                    {active.credit.licence}
                  </a>
                ) : (
                  active.credit.licence
                )}
                {" · via Wikimedia Commons"}
              </span>
            )}
          </figcaption>
        </figure>
        <button
          className={`${styles.lbNav} ${styles.lbNext}`}
          aria-label="Next"
          onClick={() => step(1)}
        >
          &rsaquo;
        </button>
      </div>
    </>
  );
}

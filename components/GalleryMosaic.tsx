"use client";

import * as React from "react";
import Image from "next/image";
import styles from "./GalleryMosaic.module.css";
import LazyClip from "./LazyClip";
import GalleryStories from "./GalleryStories";
import { isPeopleVisualisation, VISUALISATION_NOTE, VISUALISATION_TAG } from "@/lib/visualisation";

/** vertical: a tall 9:16 clip (gets a tall tile) · sound: spoken and subtitled, opens with sound */
type Item = { image?: string; video?: string; poster?: string; caption?: string; vertical?: boolean; sound?: boolean };

export default function GalleryMosaic({ items, initial = 6 }: { items: Item[]; initial?: number }) {
  const [expanded, setExpanded] = React.useState(false);
  const [openIdx, setOpenIdx] = React.useState<number | null>(null);
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  const collapsible = items.length > initial;
  const collapsed = collapsible && !expanded;
  const visible = collapsed ? items.slice(0, initial) : items;

  const close = React.useCallback(() => setOpenIdx(null), []);
  const step = React.useCallback(
    (dir: number) => setOpenIdx((i) => (i === null ? i : (i + dir + visible.length) % visible.length)),
    [visible.length],
  );

  React.useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [openIdx, close, step]);

  if (!items?.length) return null;
  const open = openIdx === null ? null : visible[openIdx];
  // the first photo is the big 2×2 tile (tall clips keep their own tall tile)
  const bigIdx = visible.findIndex((g) => !g.vertical);

  return (
    <div className={styles.wrap}>
      {/* phones: full-screen stories, like the hero — every moment, not just the first few */}
      <div className={styles.phone}>
        <GalleryStories items={items.map((g) => ({ image: g.image, video: g.video, poster: g.poster, caption: g.caption, sound: g.sound }))} />
      </div>
      <div className={styles.desk}>
      <div className={`${styles.mosaic} ${collapsed ? styles.isCollapsed : ""}`}>
        {visible.map((g, i) => (
          <button
            type="button"
            key={g.image || g.video || i}
            className={`${styles.gm} ${g.vertical ? styles.gmTall : i === bigIdx ? styles.gmBig : ""}`}
            onClick={() => setOpenIdx(i)}
            aria-label={g.caption ? `Enlarge: ${g.caption}` : g.video ? "Play clip" : "Enlarge image"}
          >
            {g.video ? (
              <>
                <LazyClip src={g.video} poster={g.poster ?? g.image} reduced={reduced} />
                <span className={styles.gmBadge}>Film</span>
              </>
            ) : (
              <Image
                src={g.image ?? ""}
                alt={g.caption ?? ""}
                fill
                sizes={i === bigIdx ? "(max-width: 560px) 100vw, 50vw" : "(max-width: 560px) 50vw, 25vw"}
              />
            )}
            {(g.caption || isPeopleVisualisation(g.video)) && (
              <span className={styles.gmCap}>
                {g.caption}
                {isPeopleVisualisation(g.video) && <span className={styles.gmVis}>{VISUALISATION_TAG}</span>}
              </span>
            )}
            <span className={styles.zoom} aria-hidden>
              ⤢
            </span>
          </button>
        ))}
        {collapsed && <div className={styles.fade} aria-hidden />}
      </div>

      {collapsible && (
        <div className={styles.moreWrap}>
          <button
            type="button"
            className={styles.moreBtn}
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Show less" : `Show all ${items.length} moments`}
          </button>
        </div>
      )}
      </div>

      {open && (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={open.caption ?? "Image"} onClick={close}>
          <button type="button" className={styles.lbClose} aria-label="Close" onClick={close}>
            ✕
          </button>
          {visible.length > 1 && (
            <button
              type="button"
              className={`${styles.lbArrow} ${styles.lbPrev}`}
              aria-label="Previous"
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
            >
              ‹
            </button>
          )}
          <figure className={styles.lbFigure} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lbImg}>
              {open.video ? (
                <video
                  src={open.video}
                  poster={open.poster ?? open.image}
                  controls
                  autoPlay
                  loop
                  muted={!open.sound}
                  playsInline
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              ) : (
                <Image src={open.image ?? ""} alt={open.caption ?? ""} fill sizes="92vw" />
              )}
            </div>
            {(open.caption || isPeopleVisualisation(open.video)) && (
              <figcaption className={styles.lbCap}>
                {open.caption}
                {isPeopleVisualisation(open.video) && <span className={styles.lbVis}>{VISUALISATION_NOTE}</span>}
              </figcaption>
            )}
          </figure>
          {visible.length > 1 && (
            <button
              type="button"
              className={`${styles.lbArrow} ${styles.lbNext}`}
              aria-label="Next"
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
            >
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}

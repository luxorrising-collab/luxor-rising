import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./MomentBanner.module.css";

/**
 * One of the experiences that carry a day, as a full-bleed photo banner in the
 * language of the page hero and the momentQuote band: a big photograph, the
 * hero's warm veil, a display-serif title and one or two lines. Written in an
 * experience's story as a Markdoc tag:
 *
 *   {% moment image="/images/experiences/real/karnak-03.jpg"
 *      eyebrow="Day two · Karnak"
 *      title="Walk Karnak as the architecture of your own soul" %}
 *   One or two lines.
 *   {% /moment %}
 *
 * `position` (optional) is the photo's focal point, e.g. "50% 35%".
 * Registered in keystatic.config.ts (experiences → content → components) so
 * the editor keeps it, and rendered by ExperienceTemplate. Breaks out of the
 * 720px story column to the full width of the screen.
 */
export default function MomentBanner({
  image,
  title,
  eyebrow,
  position,
  children,
}: {
  image?: string;
  title?: string;
  eyebrow?: string;
  position?: string;
  children?: ReactNode;
}) {
  return (
    <figure className={styles.banner} aria-label={title || eyebrow || "A moment of the day"}>
      {image && (
        <div className={styles.bg}>
          <Image
            src={image}
            alt=""
            fill
            sizes="100vw"
            style={position ? { objectPosition: position } : undefined}
          />
        </div>
      )}
      <span className={styles.scrim} aria-hidden />
      <figcaption className={styles.inner}>
        {eyebrow && <span className={`eyebrow ${styles.eyebrow}`}>{eyebrow}</span>}
        {title && <h3 className={`display ${styles.title}`}>{title}</h3>}
        {children && <div className={styles.line}>{children}</div>}
      </figcaption>
    </figure>
  );
}

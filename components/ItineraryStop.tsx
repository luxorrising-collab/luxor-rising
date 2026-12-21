import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./ItineraryStop.module.css";

/**
 * One stop of a day, as a scannable block in an experience page's story: the
 * number and the time of day, the place, what it meant in one line, what you
 * do there (the tag's own text), and how long it takes with the drive and time
 * in reserve. Written in the content as a Markdoc tag:
 *
 *   {% stop step="01" when="Morning" place="Medinet Habu" href="/medinet-habu"
 *      meaning="Where the Egyptians believed the world began"
 *      duration="About 2 hours, with the drive and time in reserve" %}
 *   What you do there.
 *   {% /stop %}
 *
 * Registered in keystatic.config.ts (experiences → content → components) so
 * the editor keeps it, and rendered by ExperienceTemplate.
 */
export default function ItineraryStop({
  step,
  when,
  place,
  meaning,
  duration,
  href,
  children,
}: {
  step?: string;
  when?: string;
  place?: string;
  meaning?: string;
  duration?: string;
  href?: string;
  children?: ReactNode;
}) {
  return (
    <section className={styles.stop} aria-label={place || when || "A stop of the day"}>
      <div className={styles.mark}>
        {step && (
          <span className={styles.num} aria-hidden>
            {step}
          </span>
        )}
        {when && <span className={styles.when}>{when}</span>}
      </div>
      <div className={styles.tx}>
        {place && (
          <h3 className={styles.place}>
            {href ? (
              <Link href={href} className={styles.placeLink}>
                {place}
              </Link>
            ) : (
              place
            )}
          </h3>
        )}
        {meaning && <p className={styles.meaning}>{meaning}</p>}
        {children && <div className={styles.what}>{children}</div>}
        {duration && (
          <p className={styles.duration}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" />
            </svg>
            {duration}
          </p>
        )}
      </div>
    </section>
  );
}

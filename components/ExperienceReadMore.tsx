"use client";

import Link from "next/link";
import { useState } from "react";
import { experienceHref } from "@/lib/public-slug";
import styles from "./ExperienceReadMore.module.css";

/**
 * "Read more" under a place on a Signature day page: opens, in place, the full
 * story of that experience exactly as its own page tells it, then offers the
 * full page with its gallery. The guest never has to leave the day to know
 * more. The story is fetched only when the fold is first opened
 * (app/api/experience-story), so the page stays light and the text lives,
 * for search engines, on its own page.
 *
 * Written in an experience's story as a self-closing Markdoc tag:
 *
 *   {% more experience="karnak-at-dawn" /%}
 *
 * Registered in keystatic.config.ts and rendered by ExperienceTemplate.
 * Looks like the FAQ folds (.qa-q, .pl in globals.css).
 */
type Story = { name: string; href: string; html: string };

export default function ExperienceReadMore({ experience, label }: { experience?: string; label?: string }) {
  const [story, setStory] = useState<Story | null>(null);
  const [failed, setFailed] = useState(false);
  if (!experience) return null;

  const load = () => {
    if (story || failed) return;
    fetch(`/api/experience-story/${experience}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((s: Story) => setStory(s))
      .catch(() => setFailed(true));
  };

  return (
    <details
      className={styles.more}
      onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && load()}
      onPointerEnter={load}
      onFocus={load}
    >
      <summary className="qa-q">
        <span>{label || "Read more"}</span>
        <span className="pl" aria-hidden>
          +
        </span>
      </summary>
      <div className={styles.story} aria-live="polite">
        {story ? (
          <>
            {/* our own CMS content, rendered on our server */}
            <div dangerouslySetInnerHTML={{ __html: story.html }} />
            <Link className="btn btn-line" href={story.href}>
              View the full experience and gallery →
            </Link>
          </>
        ) : failed ? (
          <p>
            <Link href={experienceHref(experience)}>View the full experience and gallery →</Link>
          </p>
        ) : (
          <p className={styles.wait}>One moment…</p>
        )}
      </div>
    </details>
  );
}

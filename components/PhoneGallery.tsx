"use client";

import * as React from "react";
import Image from "next/image";
import styles from "./PhoneGallery.module.css";
import GalleryStories, { type StoryItem } from "./GalleryStories";

const FIRST = 15; // three blocks
const STEP = 10; // two more blocks

type Cell = { i: number; col: string; row: string };
/**
 * The Instagram Explore pattern on a 3-column grid of squares: blocks of five, one
 * tall tile (two rows) and four squares, the tall one alternating left and right, and
 * a clip taking the tall place whenever the block has one. A short last block closes
 * its rows with wider tiles, so the grid always ends flush.
 */
function explore(items: StoryItem[], count: number): Cell[] {
  const out: Cell[] = [];
  let row = 1;
  for (let g = 0, start = 0; start < count; g++, start += 5) {
    const block = Array.from({ length: Math.min(5, count - start) }, (_, k) => start + k);
    if (block.length === 5) {
      const tallAt = Math.max(0, block.findIndex((i) => items[i].video));
      const tall = block.splice(tallAt, 1)[0];
      const left = g % 2 === 0;
      out.push({ i: tall, col: left ? "1" : "3", row: `${row} / span 2` });
      const cols = left ? ["2", "3"] : ["1", "2"];
      block.forEach((i, k) => out.push({ i, col: cols[k % 2], row: String(row + Math.floor(k / 2)) }));
      row += 2;
    } else {
      // 1: one wide tile · 2: two-thirds + one third · 3: a row of three · 4: two rows of 2+1 / 1+2
      const n = block.length;
      const plan: [string, number][] =
        n === 1 ? [["1 / span 3", 0]] :
        n === 2 ? [["1 / span 2", 0], ["3", 0]] :
        n === 3 ? [["1", 0], ["2", 0], ["3", 0]] :
        [["1 / span 2", 0], ["3", 0], ["1", 1], ["2 / span 2", 1]];
      block.forEach((i, k) => out.push({ i, col: plan[k][0], row: String(row + plan[k][1]) }));
      row += n === 4 ? 2 : 1;
    }
  }
  return out;
}

/**
 * The gallery on phones, the way an Instagram profile looks: a grid of portrait
 * thumbnails edge to edge, clips marked. Tap one and the full-screen stories open
 * at that moment; close them and you are back where you were.
 */
export default function PhoneGallery({ items, label = "Moments" }: { items: StoryItem[]; label?: string }) {
  const [open, setOpen] = React.useState<number | null>(null);
  const [count, setCount] = React.useState(Math.min(items.length, FIRST));
  if (!items.length) return null;
  const cells = explore(items, count);
  return (
    <div className={styles.wrap}>
      <div className={styles.grid}>
        {cells.map(({ i, col, row }) => {
          const it = items[i];
          return (
          <button
            type="button"
            key={i}
            className={styles.cell}
            style={{ gridColumn: col, gridRow: row }}
            onClick={() => setOpen(i)}
            aria-label={it.caption ? `Open: ${it.caption}` : it.video ? "Play clip" : "Open photo"}
          >
            <Image src={it.poster ?? it.image ?? ""} alt={it.alt ?? it.caption ?? ""} fill sizes={col.includes("span") || row.includes("span") ? "67vw" : "34vw"} />
            {it.video && (
              <span className={styles.play} aria-hidden>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              </span>
            )}
          </button>
          );
        })}
      </div>
      {items.length > FIRST && (
        <div className={styles.moreWrap}>
          {count < items.length ? (
            <button type="button" className={styles.more} onClick={() => setCount((c) => Math.min(items.length, c + STEP))}>
              Show more · {items.length - count} {items.length - count === 1 ? "moment" : "moments"} left
            </button>
          ) : (
            <button type="button" className={styles.more} onClick={() => setCount(FIRST)}>
              Show less
            </button>
          )}
        </div>
      )}
      {open !== null && <GalleryStories items={items} label={label} start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

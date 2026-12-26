// A small drawn sign for each first idea, in the same picture language as the
// Consensus mosaic: the sun for one source, the lake for silence, the lamp for
// presence. Drawn in a 48-unit box, gold on dark.
import type { ReactNode } from "react";

/** the colour of each idea, matching the Consensus mosaic */
export const IDEA_TINT: Record<string, string> = {
  mind: "#8f84e8", one: "#ffd86b", order: "#3fd0c0", word: "#fff1c9", feminine: "#f6efe0", cycle: "#d8d2ff", peace: "#f4a7b9",
  empty: "#e7b8d8", eternal: "#fff3d0", unity: "#f2c14e", silence: "#5fb4f0", spirits: "#5ccf8c", within: "#ffe7a8", justice: "#f08a3c", love: "#ff6f86",
  presence: "#ffb347", surrender: "#8ec5e8", self: "#fff0b8", freedom: "#cfe9ff",
};

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const G: Record<string, ReactNode> = {
  one: <><circle cx="24" cy="24" r="8" fill="currentColor" />{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={24 + Math.cos(a) * 12} y1={24 + Math.sin(a) * 12} x2={24 + Math.cos(a) * (i % 2 ? 16 : 19)} y2={24 + Math.sin(a) * (i % 2 ? 16 : 19)} {...S} />; })}</>,
  mind: <><path d="M6 24c5-8 11-12 18-12s13 4 18 12c-5 8-11 12-18 12S11 32 6 24Z" {...S} /><circle cx="24" cy="24" r="5.5" fill="currentColor" /></>,
  within: <><circle cx="24" cy="12" r="4.5" {...S} /><path d="M12 40c1-10 6-17 12-17s11 7 12 17Z" {...S} /><circle cx="24" cy="31" r="3.2" fill="currentColor" /></>,
  spirits: <><path d="M24 42V26" {...S} /><circle cx="24" cy="18" r="10" {...S} /><circle cx="20" cy="15" r="1.6" fill="currentColor" /><circle cx="28" cy="19" r="1.6" fill="currentColor" /><circle cx="23" cy="22" r="1.6" fill="currentColor" /></>,
  order: <><ellipse cx="24" cy="24" rx="18" ry="7" {...S} /><ellipse cx="24" cy="24" rx="11" ry="4" {...S} /><circle cx="24" cy="24" r="2.6" fill="currentColor" /><circle cx="41" cy="22" r="2" fill="currentColor" /></>,
  word: <><circle cx="14" cy="24" r="3" fill="currentColor" /><path d="M21 16a11 11 0 0 1 0 16M27 11a17 17 0 0 1 0 26M33 6a23 23 0 0 1 0 36" {...S} /></>,
  love: <path d="M24 40S8 30 8 19a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 11-16 21-16 21Z" {...S} />,
  empty: <><path d="M10 30a7 7 0 0 1 6-11 9 9 0 0 1 17 1 6 6 0 0 1 3 10Z" {...S} /><path d="M14 37h10M28 37h4" {...S} /></>,
  silence: <><path d="M6 30h36" {...S} /><path d="M12 36h24M18 41h12" {...S} opacity=".6" /><circle cx="24" cy="18" r="5" {...S} /></>,
  cycle: <><circle cx="10" cy="24" r="5" {...S} /><circle cx="24" cy="24" r="5" fill="currentColor" /><circle cx="38" cy="24" r="5" {...S} /><path d="M8 14c8-6 24-6 32 0" {...S} /></>,
  eternal: <><path d="M14 42V22a10 10 0 0 1 20 0v20" {...S} /><path d="M19 42V24a5 5 0 0 1 10 0v18" fill="currentColor" opacity=".5" /></>,
  justice: <><path d="M24 8v32M14 40h20M10 16h28" {...S} /><path d="M10 16l-5 11h10ZM38 16l-5 11h10Z" {...S} /></>,
  peace: <><path d="M24 38c-6-5-8-12-6-20 4 3 6 8 6 20Zm0 0c6-5 8-12 6-20-4 3-6 8-6 20Z" {...S} /><path d="M24 38c-9-1-14-6-16-12 6 0 11 4 16 12Zm0 0c9-1 14-6 16-12-6 0-11 4-16 12Z" {...S} /></>,
  feminine: <><path d="M30 8a16 16 0 1 0 0 32 13 13 0 0 1 0-32Z" {...S} /><circle cx="34" cy="14" r="1.6" fill="currentColor" /></>,
  unity: <><path d="M24 10 6 40M24 10l18 30M24 10v30M24 10l-9 30M24 10l9 30" {...S} /><circle cx="24" cy="10" r="3" fill="currentColor" /></>,
  presence: <><path d="M14 38c3 4 17 4 20 0Z" {...S} /><path d="M24 35c-6-5-4-12 0-20 4 8 6 15 0 20Z" fill="currentColor" /></>,
  surrender: <><path d="M8 34h32l-5 6H13Z" {...S} /><path d="M23 32V10c8 6 11 14 11 22Z" {...S} /><path d="M4 44c6-3 10 3 16 0s10 3 16 0 6 2 8 1" {...S} opacity=".6" /></>,
  self: <><circle cx="24" cy="20" r="11" {...S} /><path d="M24 31v11M17 42h14" {...S} /><path d="M19 17a6 6 0 0 1 6-4" {...S} opacity=".7" /></>,
  freedom: <><path d="M6 22c5-6 10-6 14 0 4-6 9-6 14 0" {...S} /><path d="M24 34c3-4 6-4 9 0 3-4 6-4 9 0" {...S} opacity=".7" /></>,
};

export function IdeaGlyph({ k, size = 48 }: { k: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ color: IDEA_TINT[k] ?? "#F3DFA6" }}>
      {G[k] ?? <circle cx="24" cy="24" r="8" fill="currentColor" />}
    </svg>
  );
}

// Minimal line icons (24 × 24, stroke = currentColor) for the "why buy now" strip.
const P: Record<string, string> = {
  plane: "M2.5 13.5 21 7.5c.9-.3 1.4.9.6 1.4l-6.1 3.6.9 7-2.2.8-2.8-5.7-4.6 2.7.2 2.6-1.6.6-1.5-3.6L1 15.4l.6-1.4 2.6.4Z",
  people: "M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c0-3.3 2.7-6 6-6s6 2.7 6 6M16 11a3 3 0 1 0 0-6M17.5 14.2c2.3.6 4 2.8 4 5.8",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0-3.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  up: "M3 17.5 9 11.5l4 4 8-8M15 7.5h6v6",
  down: "M3 6.5l6 6 4-4 8 8M15 16.5h6v-6",
  bed: "M3 18V6m0 8h18v4M3 14V11h7v3m0-3h8a3 3 0 0 1 3 3M6.5 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  bank: "M3 9.5 12 4l9 5.5M5 10v7m4.7-7v7m4.6-7v7M19 10v7M3 20h18",
  sun: "M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2",
  temple: "M3 8.5 12 4l9 4.5H3Zm2 0V18m4-9.5V18m6-9.5V18m4-9.5V18M2.5 20.5h19M4 18h16",
  percent: "M19 5 5 19M7 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm10 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  doc: "M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Zm0 0v5h5M8.5 13h7M8.5 16.5h4",
  euro: "M17.5 6.2A7 7 0 1 0 17.5 17.8M4 10.5h9M4 13.5h9",
  tag: "M3 12.2V4.5A1.5 1.5 0 0 1 4.5 3h7.7l8.8 8.8a1.5 1.5 0 0 1 0 2.1l-7.1 7.1a1.5 1.5 0 0 1-2.1 0L3 12.2ZM8 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  key: "M14.5 9.5a5 5 0 1 1-1.4-3.5M14.5 9.5H21v3.5M18 9.5v3M9.5 14.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  wave: "M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2",
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 22, className }: { name: IconName | string; size?: number; className?: string }) {
  const d = P[name] ?? P.up;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d={d} />
    </svg>
  );
}

/** A fitting icon for a market fact, by its wording. */
export function iconFor(text: string): IconName {
  const t = text.toLowerCase();
  if (/airport|flight|passeng/.test(t)) return t.includes("vienna") ? "clock" : "plane";
  if (/target|2031/.test(t)) return "target";
  if (/tourists|visitors|visits/.test(t)) return t.includes("luxor") ? "temple" : "people";
  if (/hotel nights|hotel/.test(t)) return "bed";
  if (/non-residents|spent/.test(t)) return "bank";
  if (/sunshine|sun /.test(t)) return "sun";
  if (/sold prices|records/.test(t)) return "doc";
  if (/rental|rent/.test(t)) return "percent";
  if (/index|lost|−/.test(t)) return "down";
  if (/developer price|in euros/.test(t)) return "up";
  return "up";
}

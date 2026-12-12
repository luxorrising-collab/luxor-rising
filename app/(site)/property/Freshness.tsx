"use client";

import { useEffect, useState } from "react";
import s from "./property.module.css";

// When the listings were last refreshed, and a live countdown to the next run.
// The refresh runs at 06:00 Bratislava time on days 1, 4, 7 … 28 of each month
// (a full sweep on the 1st). The date is rendered on the server; the countdown
// only after mount, so server and browser HTML always match.
const RUN_DAYS = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
const TZ = "Europe/Bratislava";

/** Offset of Bratislava from UTC (minutes) at a given instant. */
function tzOffset(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const v = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"), v("second"));
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** 06:00 Bratislava on y-m-d, as a UTC instant. */
function sixAm(y: number, m: number, d: number): Date {
  const guess = new Date(Date.UTC(y, m, d, 6, 0, 0));
  return new Date(guess.getTime() - tzOffset(guess) * 60000);
}

/** The next scheduled refresh after `now`. */
export function nextRefresh(now: Date): Date {
  const local = new Date(now.getTime() + tzOffset(now) * 60000);
  let y = local.getUTCFullYear();
  let m = local.getUTCMonth();
  for (let i = 0; i < 3; i++) {
    for (const d of RUN_DAYS) {
      const at = sixAm(y, m, d);
      if (at.getTime() > now.getTime()) return at;
    }
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
  }
  return sixAm(y, m, 1);
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });

function left(ms: number) {
  const m = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const min = m % 60;
  return d > 0 ? `${d} d ${h} h` : h > 0 ? `${h} h ${min} min` : `${min} min`;
}

export function Freshness({ updatedAt, dark = false, className = "" }: { updatedAt: string; dark?: boolean; className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const next = now ? nextRefresh(now) : null;
  const full = next ? new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric" }).format(next) === "1" : false;
  return (
    <p className={`${s.fresh} ${dark ? s.freshDark : ""} ${className}`}>
      <span className={s.freshDot} aria-hidden />
      <span>
        Updated <time dateTime={updatedAt}>{fmtDate(updatedAt)}</time>
      </span>
      <span className={s.freshNext} title={next ? `Next refresh: ${next.toLocaleString("en-GB", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" })} (Bratislava time)${full ? ", full re-check of every listing" : ""}` : undefined}>
        {next ? <>Next update in {left(next.getTime() - (now as Date).getTime())}</> : <>Refreshed every three days</>}
      </span>
    </p>
  );
}

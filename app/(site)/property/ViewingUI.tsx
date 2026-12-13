"use client";

import { useEffect, useState } from "react";
import { onViewingAdded, tripDays, useViewing, type ViewingPick } from "@/lib/dev-property-viewing";
import { PROPERTY_BASE } from "@/lib/dev-property";
import { VIEWING_PITCH } from "@/lib/dev-property-content";
import s from "./property.module.css";
import ViewingScope from "@/components/reserve/ViewingScope";
import { DayBar, openMyDay } from "@/components/MyDay";
import my from "@/components/MyDay.module.css";
import type { DaySegment } from "@/lib/day-plan";

/** The viewing days as bar segments, like the experiences: up to four homes a
 *  day, the bar full from the third, the fifth starts a new day. Luxor is a day of its own. */
const HOMES_PER_DAY = 4;
const FULL_AT = 3;
function viewSegments(picks: ViewingPick[]): DaySegment[] {
  const luxor = picks.filter((p) => /luxor/i.test(p.area)).length;
  const out: DaySegment[] = [];
  const fill = (n: number, where: string) => {
    for (let i = 0; i < n; i += HOMES_PER_DAY) {
      const count = Math.min(HOMES_PER_DAY, n - i);
      out.push({ where, count, cap: HOMES_PER_DAY, fill: Math.min(1, count / FULL_AT) });
    }
  };
  fill(picks.length - luxor, "the coast");
  fill(luxor, "Luxor");
  return out;
}

/** "I want to see it": adds the home to the viewing list (the basket for a viewing trip). */
export function AddToViewing({ pick, size = "md" }: { pick: ViewingPick; size?: "sm" | "md" | "lg" }) {
  const v = useViewing();
  const on = v.has(pick.id);
  return (
    <button
      type="button"
      className={`${s.addView} ${s[`addView_${size}`]} ${on ? s.addViewOn : ""}`}
      onClick={() => v.toggle(pick)}
      aria-pressed={on}
      title={on ? "On your viewing list. Click to remove." : "Add to the homes you want to see in person"}
    >
      {on ? "✓ On my viewing list" : "+ I want to see it"}
    </button>
  );
}

/** One button: put the home on the viewing list and go straight to booking the viewing day. */
export function BookViewing({ pick, label = "Book a viewing day for this home →" }: { pick: ViewingPick; label?: string }) {
  const v = useViewing();
  return (
    <a
      className={`btn btn-primary ${s.bookView}`}
      href={"/concierge-day/reserve"}
      onClick={() => { if (!v.has(pick.id)) v.toggle(pick); }}
    >
      {label}
    </a>
  );
}

/** The concierge's offer under a home's map: what the viewing day takes off your hands, then one button. */
export function ConciergePitch({ pick, dark = false }: { pick: ViewingPick; dark?: boolean }) {
  return (
    <div className={`${s.bookBox} ${dark ? s.bookDark : ""}`}>
      <p className={s.bookT}>{VIEWING_PITCH.t}</p>
      <p className={s.bookLede}>{VIEWING_PITCH.lede}</p>
      <ul className={s.bookList}>
        {VIEWING_PITCH.points.map(([b, t]) => <li key={b}><b>{b}</b> {t}</li>)}
      </ul>
      <BookViewing pick={pick} />
      <p className={s.bookPrice}>{VIEWING_PITCH.price}</p>
      <ViewingScope short dark={dark} />
    </div>
  );
}

/** Sticky bar + toast: what is on the list and the way to book the trip. */
export function ViewingBar() {
  const v = useViewing();
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    let t = 0;
    const off = onViewingAdded((p) => {
      setToast(p.title);
      window.clearTimeout(t);
      t = window.setTimeout(() => setToast(null), 4200);
    });
    return () => {
      off();
      window.clearTimeout(t);
    };
  }, []);
  if (!v.picks.length) return null;
  const days = tripDays(v.picks);
  return (
    <>
      {toast && (
        <div className={`${my.toast} ${s.vToastUp}`} role="status" aria-live="polite">
          <span className={my.toastTick} aria-hidden>✓</span>
          <span className={my.toastTx}>
            <b>{toast}</b> is on your viewing trip
            <em>
              {v.picks.length} home{v.picks.length > 1 ? "s" : ""} to view · about {days} day{days > 1 ? "s" : ""}
            </em>
            <DayBar segments={viewSegments(v.picks)} picks={[]} compact />
          </span>
          <button type="button" className={my.toastView} onClick={() => { setToast(null); openMyDay(); }}>View</button>
          <a href="/concierge-day/reserve" className={my.toastGo} onClick={() => setToast(null)}>Plan my viewing trip →</a>
        </div>
      )}
      <div className={s.vBar}>
        <span className={s.vBarN}>{v.picks.length}</span>
        <span className={s.vBarT}>
          <b>{v.picks.length === 1 ? "home" : "homes"} to see in person</b>
          <small>about {days} viewing day{days > 1 ? "s" : ""} · {v.picks.slice(0, 2).map((p) => p.title).join(", ")}{v.picks.length > 2 ? ` +${v.picks.length - 2}` : ""}</small>
        </span>
        <a className={`btn btn-primary ${s.vBarGo}`} href={"/concierge-day/reserve"}>Plan <span className={s.vBarLong}>my viewing </span>trip →</a>
      </div>
    </>
  );
}

/* ---- Shortlist (the compare list on /property), shared with the cards there ---- */
const SHORT_KEY = "lr-prop-shortlist";
const readShort = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(SHORT_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

/** Heart beside the rank: puts the home on the shortlist to compare side by side. */
export function CompareHeart({ id, title }: { id: string; title: string }) {
  const [list, setList] = useState<string[]>([]);
  const [toast, setToast] = useState(false);
  useEffect(() => setList(readShort()), []);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(false), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);
  const on = list.includes(id);
  const flip = () => {
    const cur = readShort();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try {
      localStorage.setItem(SHORT_KEY, JSON.stringify(next));
    } catch {}
    setList(next);
    setToast(!cur.includes(id));
  };
  return (
    <>
      <button type="button" className={on ? s.lgHeartOn : s.lgHeart} onClick={flip} aria-pressed={on} aria-label={on ? "Remove from comparison" : "Add to comparison"} title={on ? "On your shortlist. Click to remove." : "Add to comparison"}>
        <span aria-hidden>{on ? "♥" : "♡"}</span>
        <span className={s.lgHeartT}>{on ? "In comparison" : "Compare"}</span>
      </button>
      {toast && (
        <div className={`${my.toast} ${s.vToastUp}`} role="status" aria-live="polite">
          <span className={my.toastTick} aria-hidden>♥</span>
          <span className={my.toastTx}>
            <b>{title}</b> is on your shortlist
            <em>{list.length} home{list.length > 1 ? "s" : ""} to compare side by side</em>
          </span>
          <a href={`${PROPERTY_BASE}?compare=1#results`} className={my.toastGo} onClick={() => setToast(false)}>Compare →</a>
        </div>
      )}
    </>
  );
}

export type RankNeighbour = { rank: number; title: string; href: string; img?: string; price: string } | null;

/** ‹ #28 · #30 ›: step through the ranking, with the neighbour's picture on hover; ← / → keys too. */
export function RankNav({ prev, next, children }: { prev: RankNeighbour; next: RankNeighbour; /** shown between the arrows (e.g. the compare heart) */ children?: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft" && prev) window.location.href = prev.href;
      if (e.key === "ArrowRight" && next) window.location.href = next.href;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next]);
  const side = (n: RankNeighbour, dir: "prev" | "next") =>
    n ? (
      <a className={`${s.rnBtn} ${dir === "next" ? s.rnNext : ""}`} href={n.href} rel={dir} aria-label={`${dir === "prev" ? "Previous" : "Next"} home: #${n.rank}, ${n.title}`}>
        {dir === "prev" && <span aria-hidden>‹</span>}
        <span>#{n.rank}</span>
        {dir === "next" && <span aria-hidden>›</span>}
        <span className={s.rnPeek} aria-hidden>
          {n.img && <span className={s.rnImg} style={{ backgroundImage: `url('${n.img}')` }} />}
          <span className={s.rnT}>{n.title}</span>
          <span className={s.rnP}>{n.price}</span>
        </span>
      </a>
    ) : (
      <span className={`${s.rnBtn} ${s.rnOff}`} aria-hidden>{dir === "prev" ? "‹" : "›"}</span>
    );
  return (
    <nav className={s.rankNav} aria-label="Step through the ranking">
      {side(prev, "prev")}
      {children ? <span className={s.rnMidSlot}>{children}</span> : <span className={s.rnMid}>by rank · ← →</span>}
      {side(next, "next")}
    </nav>
  );
}

/** Unknown reading: we check it on the spot, and the viewing is one click away. */
export function CheckLocally({ pick }: { pick: ViewingPick }) {
  const v = useViewing();
  return (
    <span className={s.chkLoc}>
      <a className={s.chkBtn} href="/concierge-day/reserve" onClick={() => { if (!v.has(pick.id)) v.toggle(pick); }}>Reserve a viewing →</a>
    </span>
  );
}

/** The reserve-a-viewing card: at the end of each list section and at every
 *  "show more" break, so a long list always ends in a next step. */
export function ReserveViewingCard({ place, count, compact = false, asItem = false }: { place?: string; count?: number; compact?: boolean; asItem?: boolean }) {
  const title = place ? `See every home in ${place} with a concierge day` : "See the homes worth seeing, with a concierge day";
  const line = `${count != null ? `${count.toLocaleString("en-GB")} home${count === 1 ? "" : "s"} listed here; w` : "W"}e shortlist, book, check locally and interpret every word in Arabic. One fixed price, whether you buy or not.`;
  const body = (
    <>
      <div className={s.rvText}>
        <p className={s.rvEyebrow}>Viewing day</p>
        <p className={s.rvTitle}>{title}</p>
        <p className={s.rvLine}>{line}</p>
      </div>
      <div className={s.rvActs}>
        <a className={`btn btn-primary ${s.rvBtn}`} href="/concierge-day/reserve">Reserve a viewing day →</a>
        <a className={s.rvHow} href="/concierge-day#how">How the viewing day works</a>
      </div>
    </>
  );
  const cls = `${s.rv} ${compact ? s.rvCompact : ""}`;
  return asItem ? <li className={cls}>{body}</li> : <aside className={cls} aria-label="Reserve a viewing day">{body}</aside>;
}


/* ---- Agencies and owners: a quiet "request removal", opened in place ---- */
export function RemoveListing({ listing, agency = "", label = "Request removal" }: { listing?: string; agency?: string; label?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const which = listing || get("listing");
    const name = get("agency");
    const email = get("email");
    if (!which || !name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setErr(listing ? "Please add your agency or name and a valid email." : "Please add the listing, your agency or name and a valid email.");
      return;
    }
    setErr("");
    setState("sending");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          topic: "property-removal",
          name,
          email,
          company: get("company"),
          message: [`Please remove this listing: ${which}`, `Agency or owner: ${name}`, get("note") && `Note: ${get("note")}`].filter(Boolean).join("\n"),
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };
  return (
    <details className={s.rmD} id="removal">
      <summary>{label}</summary>
      {state === "done" ? (
        <p className={s.rmDone} role="status">Thank you. We&apos;ll confirm within one working day and take it down within three working days, usually sooner.</p>
      ) : (
        <form className={s.rmForm} onSubmit={submit} noValidate>
          {!listing && <input name="listing" placeholder="Listing link or ID" aria-label="Listing link or ID" />}
          <input name="agency" defaultValue={agency} placeholder="Agency or owner" aria-label="Agency or owner" autoComplete="organization" />
          <input name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" />
          <input name="note" placeholder="Note (optional)" aria-label="Note (optional)" />
          <input name="company" tabIndex={-1} autoComplete="off" className={s.rmHp} aria-hidden="true" />
          <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button>
          {(err || state === "error") && <p className={s.rmErr} role="alert">{err || "That didn't go through. Please try again."}</p>}
        </form>
      )}
    </details>
  );
}

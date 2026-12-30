"use client";

// Upvotes and shares for the Timeline of Now: one voice per person per day for
// any life, living teacher or nomination, plus shares made from our own buttons.
// Platforms do not publish reliable share counts and those counts can be bought,
// so we only count what happens here. Off until KNOWLEDGE_NOMINATIONS_LIVE=1
// (see app/api/knowledge/nominate).
// Lamps: every life, temple and school already carries lamps before anyone lights one
// here: one for every 10,000 people who keep its light today (est., lamps.generated.json).
// A lamp lit here is one more, with its own number ("lamp no. 601 for Rumi").
// A vote is "lighting a lamp": a little burst of light, then a postcard to send
// the light on. Every postcard sent from here counts as a share.

import { useEffect, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { GREETINGS, DESIGNS, cardImage, cardPath, type CardKind } from "@/lib/knowledge/postcard-links";
import { experienceHref } from "@/lib/public-slug";
import LAMPS from "@/lib/knowledge/lamps.generated.json";
import { shareLink, trackLamp, trackPostcardOpen, trackShare, noteShareArrival } from "@/lib/share-tracking";
import "./votes.css";

/** The lamps a light already carries: one per 10,000 people who keep it today (est.). */
export const baseOf = (key: string) => (LAMPS as Record<string, number>)[key] ?? 0;
export const LAMP_PEOPLE = 10_000;

export type Counts = Record<string, { voices: number; shares: number }>;
type State = { live: boolean; counts: Counts; sample: boolean; voted: Record<string, string>; last?: { key: string; n: number } };

const today = () => new Date().toISOString().slice(0, 10);
const KEY = "lr-votes";
let state: State = { live: false, counts: {}, sample: false, voted: {} };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
let loaded = false;

function readVoted(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function saveVoted(v: Record<string, string>) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode: the server still counts once a day */ }
}

export function loadCounts() {
  if (loaded) return; loaded = true;
  state = { ...state, voted: readVoted() };
  fetch("/api/knowledge/nominate").then((r) => r.json()).then((j: { live: boolean; counts: Counts }) => {
    state = { ...state, live: !!j.live, counts: j.counts ?? {}, sample: false };
    emit();
  }).catch(() => { emit(); });
}
export const getState = () => state;
export function subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; }

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function countOf(id: string, weight = 1) {
  return state.counts[id] ?? { voices: 0, shares: 0 };
}
/** Every lamp burning for a light: those its people keep, and those lit here. */
export const lampsOf = (key: string) => baseOf(key) + countOf(key).voices;
/** What one more lamp does: for a quiet light it shows; for a wide one it joins many. */
export function lampWorth(key: string) {
  const n = lampsOf(key), pct = 100 / Math.max(1, n);
  return pct >= 1 ? `makes their light ${pct >= 10 ? Math.round(pct) : pct.toFixed(1)}% brighter` : `joins ${n.toLocaleString("en-US")} lamps already burning`;
}
const fmtPeople = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1).replace(/\.0$/, "")} billion` : n >= 1e6 ? `${Math.round(n / 1e6)} million` : n.toLocaleString("en-US"));
export const lampTitle = (key: string) => {
  const b = baseOf(key), c = countOf(key).voices;
  return b ? `${b.toLocaleString("en-US")} kept by about ${fmtPeople(b * LAMP_PEOPLE)} people today (one per 10,000, est.)${c ? ` + ${c} lit here` : ""}` : c ? `${c} lit here` : "Be the first to light one";
};
export const votedToday = (id: string) => state.voted[id] === today();
export const lampsToday = () => Object.values(state.voted).filter((d) => d === today()).length;

/* ---------- your lamps: a small private journal in this browser ---------- */
const JKEY = "lr-lamps";
type Journal = { total: number; days: string[]; postcards: number };
export function journal(): Journal {
  try { const j = JSON.parse(localStorage.getItem(JKEY) || "{}"); return { total: j.total ?? 0, days: j.days ?? [], postcards: j.postcards ?? 0 }; } catch { return { total: 0, days: [], postcards: 0 }; }
}
function saveJournal(j: Journal) { try { localStorage.setItem(JKEY, JSON.stringify(j)); } catch { /* private mode */ } }
function noteLamp(kind: "lamp" | "postcard") {
  const j = journal(), d = today();
  if (kind === "lamp") j.total += 1; else { j.postcards += 1; j.total += 3; }
  if (!j.days.includes(d)) j.days = [...j.days, d].slice(-60);
  saveJournal(j); emit();
}
export function streak(j = journal()) {
  let n = 0; const day = new Date();
  for (;;) { const k = day.toISOString().slice(0, 10); if (!j.days.includes(k)) break; n++; day.setDate(day.getDate() - 1); }
  return n;
}
export const LEVELS = [
  { at: 0, n: "Not yet lit" }, { at: 1, n: "First flame" }, { at: 5, n: "Lamplighter" }, { at: 15, n: "Keeper of the flame" },
  { at: 40, n: "Pilgrim of light" }, { at: 100, n: "Lantern on the way" }, { at: 250, n: "A house of lamps" },
];
export function levelOf(total: number) {
  let i = 0; while (i + 1 < LEVELS.length && total >= LEVELS[i + 1].at) i++;
  const next = LEVELS[i + 1];
  return { i, n: LEVELS[i].n, next: next?.n, need: next ? next.at - total : 0, pct: next ? (total - LEVELS[i].at) / (next.at - LEVELS[i].at) : 1 };
}

export async function vote(id: string) {
  if (votedToday(id)) return;
  state = { ...state, voted: { ...state.voted, [id]: today() } };
  saveVoted(state.voted);
  noteLamp("lamp");
  trackLamp({ key: id });
  const c = countOf(id);
  state = { ...state, counts: { ...state.counts, [id]: { voices: c.voices + 1, shares: c.shares } }, last: { key: id, n: baseOf(id) + c.voices + 1 } };
  emit();
  try { await fetch("/api/knowledge/nominate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nominee: id, kind: "voice" }) }); } catch { /* counted locally */ }
}

export const CHANNELS: { k: string; n: string; url: (u: string, t: string) => string }[] = [
  { k: "x", n: "X", url: (u, t) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { k: "facebook", n: "Facebook", url: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { k: "whatsapp", n: "WhatsApp", url: (u, t) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}` },
  { k: "telegram", n: "Telegram", url: (u, t) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { k: "email", n: "E-mail", url: (u, t) => `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(`${t}\n\n${u}`)}` },
];

export async function share(id: string, channel: string, rawUrl: string, text: string) {
  // mark the link (channel, share id, generation) and measure the send
  const marked = shareLink(rawUrl, channel), url = marked.url;
  const q = new URL(url).searchParams;
  trackShare({ key: id, channel, sid: marked.sid, gen: marked.gen, design: q.get("d") ?? undefined, greeting: q.get("g") ?? undefined });
  noteLamp("postcard");
  const c = countOf(id);
  state = { ...state, counts: { ...state.counts, [id]: { voices: c.voices, shares: c.shares + 1 } } };
  emit();
  fetch("/api/knowledge/nominate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nominee: id, kind: "share", channel }) }).catch(() => {});
  if (channel === "copy") { try { await navigator.clipboard.writeText(url); } catch { /* the link is still shown */ } return; }
  const ch = CHANNELS.find((x) => x.k === channel);
  if (ch?.k === "email") { location.href = ch.url(url, text); return; }
  if (ch) window.open(ch.url(url, text), "_blank", "noopener,noreferrer");
}

export function useVotes() {
  const [, set] = useState(0);
  useEffect(() => { loadCounts(); return subscribe(() => set((n) => n + 1)); }, []);
  return state;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const FLAME = '<svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d="M7 1c.6 2.6 4.6 4.6 4.6 8.6A4.6 4.6 0 0 1 7 14.2a4.6 4.6 0 0 1-4.6-4.6C2.4 7 4.3 6 5 3.9c.8 1.2 1 2.3.9 3.3C7.2 6 7.6 3.7 7 1Z" fill="currentColor"/></svg>';
const SEND = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
const Icon = ({ svg }: { svg: string }) => <i className="vpI" dangerouslySetInnerHTML={{ __html: svg }} />;

/** A burst of light from a button: twelve sparks and a ring, gone in a second. */
export function burst(el: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const b = document.createElement("span"); b.className = "vpBurst"; b.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 12; i++) { const p = document.createElement("i"); p.style.setProperty("--a", `${i * 30 + (i % 2) * 12}deg`); p.style.setProperty("--d", `${26 + (i % 3) * 10}px`); b.appendChild(p); }
  const plus = document.createElement("span"); plus.className = "vpPlus"; plus.textContent = "+1"; plus.setAttribute("aria-hidden", "true"); b.appendChild(plus);
  el.appendChild(b); setTimeout(() => b.remove(), 1100);
}

/** The counter key: lives and nominations by their id, everything else as "practice:zazen". */
export const voteKey = (kind: CardKind, id: string) => (kind === "life" || kind === "nominee" ? id : `${kind}:${id}`);

/** Light a lamp: vote, celebrate, then offer a postcard to send the light on. */
export function lightLamp(el: HTMLElement | null, id: string, name: string, kind: CardKind = "life") {
  const key = voteKey(kind, id);
  if (votedToday(key)) { openPostcard({ kind, id, name, lit: false }); return; }
  vote(key);
  if (el) { burst(el); el.classList.add("vpPop"); setTimeout(() => el.classList.remove("vpPop"), 700); }
  setTimeout(() => openPostcard({ kind, id, name, lit: true }), 650);
}

/** A comment is a lamp too: lit quietly (no postcard), with the burst on the button. */
export function lampFromComment(el: HTMLElement | null, id: string, kind: CardKind = "life") {
  const key = voteKey(kind, id);
  const fresh = !votedToday(key);
  if (fresh) vote(key);
  if (el) burst(el);
  return fresh;
}

/** The counter: light a lamp (the upvote) and send a postcard (shares count too). */
export function VotePill({ id, name, weight = 1, compact = false, dark = false, kind = "life" }: { id: string; name: string; url?: string; weight?: number; compact?: boolean; dark?: boolean; kind?: CardKind }) {
  const st = useVotes();
  const k = kind, key = voteKey(k, id);
  const c = countOf(key, weight), on = votedToday(key);
  return (
    <div className={`vp ${compact ? "vpC" : ""} ${dark ? "vpD" : ""}`}>
      <div className="vpRow">
        <button type="button" className={`vpUp ${on ? "on" : ""}`} aria-pressed={on} onClick={(e) => { e.stopPropagation(); lightLamp(e.currentTarget, id, name, k); }} title={on ? "Your lamp is lit today" : "Light a lamp: one upvote per person per day"}>
          <Icon svg={FLAME} /><b title={lampTitle(key)}>{fmt(baseOf(key) + c.voices)}</b>{compact ? null : <span>{on ? "Your lamp is lit" : "Light a lamp"}</span>}
        </button>
        <button type="button" className="vpShare" onClick={(e) => { e.stopPropagation(); openPostcard({ kind: k, id, name, lit: false }); }} title="Send as a postcard: every postcard counts">
          <Icon svg={SEND} /><b>{fmt(c.shares)}</b>{compact ? null : <span>postcards</span>}
        </button>
        <Why kind={k} />
      </div>
      {!compact && !dark ? <p className="vpLine">{lampTitle(key)}{st.live ? "" : ". Counting opens soon."}</p> : null}
    </div>
  );
}

/** Why vote, what it does, what you get: shown wherever a lamp can be lit. */
export const WHY = (kind: string) => ({
  why: kind === "life" || kind === "nominee" ? "Their light still reaches people. Every 10,000 people who keep it today keep one lamp burning (est.); yours says it reaches you too." : "Practices, places and ideas live on because people keep them. A lamp says this one speaks to you.",
  does: kind === "nominee" ? "Moves this nomination up the review queue. The published rules decide who joins the timeline." : kind === "life" ? "Your lamp gets its own number and adds to their resonance in the Impact ranking. It counts on a log scale, so a lamp for a quiet light shines brighter than one among thousands. One lamp per life per day." : "Shows which practices, places and ideas still speak to people today, and lifts them in the lists. One lamp a day.",
  get: "A postcard to keep or send, and a lamp in your own journal: lamps add up to levels, from First flame to Lantern on the way. Each postcard you send counts as three lamps.",
});
const whyHTML = (kind: string) => { const w = WHY(kind); return `<details class="vpWhy"><summary aria-label="Why light a lamp?">Why?</summary><dl><dt>Why</dt><dd>${w.why}</dd><dt>What it does</dt><dd>${w.does}</dd><dt>What you get</dt><dd>${w.get}</dd></dl></details>`; };
function Why({ kind }: { kind: string }) {
  const w = WHY(kind);
  return (
    <details className="vpWhy" onClick={(e) => e.stopPropagation()}>
      <summary aria-label="Why light a lamp?">Why?</summary>
      <dl><dt>Why</dt><dd>{w.why}</dd><dt>What it does</dt><dd>{w.does}</dd><dt>What you get</dt><dd>{w.get}</dd></dl>
    </details>
  );
}

/** The same counter as plain HTML, for the imperative timeline card. */
export function voteHTML(id: string, weight = 1) {
  const c = countOf(id, weight), on = votedToday(id);
  return `<div class="vp" data-vp="${id}" data-w="${weight}"><div class="vpRow">
    <button type="button" class="vpUp ${on ? "on" : ""}" data-vote="${id}" aria-pressed="${on}"><i class="vpI">${FLAME}</i><b data-cv title="${lampTitle(id).replace(/"/g, "&quot;")}">${fmt(baseOf(id) + c.voices)}</b><span>${on ? "Your lamp is lit" : "Light a lamp"}</span></button>
    <button type="button" class="vpShare" data-postcard="life:${id}"><i class="vpI">${SEND}</i><b data-cs>${fmt(c.shares)}</b><span>postcards</span></button>
    ${whyHTML("life")}
  </div></div>`;
}
/** Refresh every imperative counter inside an element. */
export function refreshVoteHTML(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-vp]").forEach((el) => {
    const id = el.dataset.vp!, c = countOf(id, +(el.dataset.w || 1)), on = votedToday(id);
    el.querySelector("[data-cv]")!.textContent = fmt(baseOf(id) + c.voices);
    el.querySelector("[data-cs]")!.textContent = fmt(c.shares);
    const up = el.querySelector<HTMLElement>("[data-vote]")!;
    up.classList.toggle("on", on); up.setAttribute("aria-pressed", String(on));
    up.querySelector("span")!.textContent = on ? "Your lamp is lit" : "Light a lamp";
  });
}

/* ---------------- the postcard dialog ---------------- */
type PC = { kind: CardKind; id: string; name: string; lit: boolean };
let root: Root | null = null, host: HTMLDivElement | null = null;
export function openPostcard(pc: PC) {
  trackPostcardOpen({ key: voteKey(pc.kind, pc.id), kind: pc.kind, lit: pc.lit });
  if (!host) { host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); }
  root!.render(<Postcard key={`${pc.kind}:${pc.id}:${Date.now()}`} {...pc} onClose={() => root!.render(null)} />);
}

function Postcard({ kind, id, name, lit, onClose }: PC & { onClose: () => void }) {
  useVotes();
  const [g, setG] = useState(lit ? "lamp" : "");
  const [tall, setTall] = useState(false);
  const [d, setD] = useState("");
  const [note, setNote] = useState("");
  const key = voteKey(kind, id);
  const link = new URL(cardPath(kind, id, g, d), location.origin).toString();
  const img = cardImage(kind, id, g, tall ? "tall" : undefined, d);
  const temple = DESIGNS.find((x) => x.k === d)?.temple;
  const num = lit && state.last?.key === key ? state.last.n : null;
  const text = num ? `I lit lamp no. ${num.toLocaleString("en-US")} for ${name} on the Timeline of Now` : `${GREETINGS.find((x) => x.k === g && g)?.n ? `${GREETINGS.find((x) => x.k === g)!.n}: ` : ""}${name}, from the Timeline of Now`;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const send = async (ch: string) => {
    if (ch === "native") {
      const marked = shareLink(link, "native").url;
      try { await navigator.share({ title: text, url: marked }); share(key, "native", marked, text); setNote("Sent. Thank you for passing the light on."); } catch { /* cancelled */ }
      return;
    }
    await share(key, ch, link, text);
    setNote(ch === "copy" ? "Link copied." : "Sent. Thank you for passing the light on.");
  };
  return (
    <div className="pcBack" onClick={onClose}>
      <div className="pcBox" role="dialog" aria-modal="true" aria-label={`Postcard: ${name}`} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="pcX" onClick={onClose} aria-label="Close">×</button>
        <p className="pcKick">{lit ? "Your lamp is lit" : "Send as a postcard"}</p>
        <h2 className="pcH">{lit ? <>{num ? <>Lamp no. {num.toLocaleString("en-US")} for </> : <>A lamp for </>}<em>{name}</em></> : <>{name}</>}</h2>
        {lit ? <LevelBar /> : null}
        <p className="pcLead">{lit ? `Your lamp ${lampWorth(key)}. Send the light on: every postcard you send counts as three lamps. You have lit ${lampsToday()} ${lampsToday() === 1 ? "lamp" : "lamps"} today.` : "Choose a greeting and send it. The card is the same for everyone who opens it."}</p>
        <div className={`pcImg ${tall ? "tall" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={`Postcard: ${name}`} />
        </div>
        <div className="pcDesigns" role="group" aria-label="Design">
          {DESIGNS.map((x) => (
            <button key={x.k || "own"} type="button" aria-pressed={d === x.k} onClick={() => setD(x.k)} className={`pcDz ${x.temple ? "t" : x.k || "own"}`}>
              {x.temple ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/images/cards/thumb/${x.temple.file}.jpg`} alt="" loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).src = `/images/cards/${x.temple!.file}.jpg`; }} />
              ) : <i aria-hidden="true" />}
              <span>{x.n}</span>
            </button>
          ))}
        </div>
        {temple ? <p className="pcTemple">Our own photograph, from a day we offer: {temple.place}. <a href={experienceHref(temple.slug)}>See the day</a></p> : null}
        <div className="pcChips" role="group" aria-label="Greeting">
          {GREETINGS.map((x) => <button key={x.k || "none"} type="button" aria-pressed={g === x.k} onClick={() => setG(x.k)}>{x.n}</button>)}
        </div>
        <div className="pcRow">
          <div className="pcSeg" role="group" aria-label="Shape">
            <button type="button" aria-pressed={!tall} onClick={() => setTall(false)}>Link card</button>
            <button type="button" aria-pressed={tall} onClick={() => setTall(true)}>Story card</button>
          </div>
          <a className="pcDl" href={img} download={`timeline-of-now-${id}${g ? `-${g}` : ""}${d ? `-${d}` : ""}.png`}>Save the image</a>
        </div>
        <div className="pcSend">
          {typeof navigator !== "undefined" && "share" in navigator ? <button type="button" className="pcMain" onClick={() => send("native")}>Send…</button> : null}
          <button type="button" onClick={() => send("whatsapp")}>WhatsApp</button>
          <button type="button" onClick={() => send("telegram")}>Telegram</button>
          <button type="button" onClick={() => send("facebook")}>Facebook</button>
          <button type="button" onClick={() => send("x")}>X</button>
          <button type="button" onClick={() => send("email")}>E-mail</button>
          <button type="button" onClick={() => send("copy")}>Copy link</button>
        </div>
        <p className="pcHow">Send it as a link (it opens as the card, with a lamp for them to light), save the image for a story or a message, or print the story card at 10 × 12.5 cm.</p>
        <p className="pcNote" aria-live="polite">{note}</p>
      </div>
    </div>
  );
}

/** Your progress: lamps lit, level, the way to the next one, and your streak. */
export function LevelBar({ dark = false }: { dark?: boolean }) {
  useVotes();
  const [j, setJ] = useState<Journal | null>(null);
  useEffect(() => { const f = () => setJ(journal()); queueMicrotask(f); return subscribe(f); }, []);
  if (!j) return null;
  const lv = levelOf(j.total), st = streak(j);
  return (
    <div className={`lvBar ${dark ? "lvD" : ""}`} aria-live="polite">
      <div className="lvTop"><b><Icon svg={FLAME} /> {j.total} {j.total === 1 ? "lamp" : "lamps"}</b><span>{lv.n}</span>{st > 1 ? <em>{st} days in a row</em> : null}</div>
      <div className="lvTrack" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(lv.pct * 100)}><i style={{ width: `${Math.max(4, lv.pct * 100)}%` }} /></div>
      {lv.next ? <small>{lv.need} more to {lv.next}</small> : <small>Every level reached. Thank you for keeping the lamps lit.</small>}
    </div>
  );
}

/** The lamp you carry: a small light in the corner with your count; open it to see how lamps work. */
export function LampHud() {
  useVotes();
  // every Timeline page: note a visit that came from a shared postcard (once)
  useEffect(() => { noteShareArrival(); }, []);
  const [open, setOpen] = useState(false);
  const [j, setJ] = useState<Journal | null>(null);
  useEffect(() => { const f = () => setJ(journal()); queueMicrotask(f); return subscribe(f); }, []);
  if (!j) return null;
  const lv = levelOf(j.total);
  return (
    <div className={`hud ${open ? "hudOpen" : ""}`}>
      {open ? (
        <div className="hudPanel" role="dialog" aria-label="Your lamps">
          <button type="button" className="pcX" onClick={() => setOpen(false)} aria-label="Close">×</button>
          <p className="pcKick">Your lamps</p>
          <LevelBar dark />
          <ol className="hudSteps">
            <li><b>Light a lamp</b><span>On any life, practice, temple or idea. One a day for each.</span></li>
            <li><b>Send it on</b><span>A postcard with their words. Each one you send counts as three lamps.</span></li>
            <li><b>Their light grows</b><span>Lamps lift them in the lists and show what still speaks to people today.</span></li>
          </ol>
          <p className="hudNote">Your journal stays in this browser. We count only one lamp per person per day, and we never sell or show who lit it.</p>
        </div>
      ) : null}
      <button type="button" className={`hudBtn ${j.total ? "lit" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} title="Your lamps and how they work">
        <Icon svg={FLAME} /><b>{j.total}</b><span>{lv.n}</span>
      </button>
    </div>
  );
}

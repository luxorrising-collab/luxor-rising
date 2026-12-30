// Measuring the Timeline of Now's lamps and postcards: what people do, how far a
// postcard travels from one person to the next, and how many visits it brings.
//
// Every link sent from our share buttons carries:
//   utm_source = the channel (whatsapp, facebook, x, telegram, email, copy, native)
//   utm_medium = "postcard"     utm_campaign = "timeline_of_now"
//   sid = a short id for this one share     gen = how many hands it has passed
// GA4 attributes the visits by itself from the utm_* (Reports → Acquisition →
// Traffic acquisition, "postcard"), and the events below tell the rest:
//   lamp_lit         a lamp is lit (the upvote)
//   postcard_open    the postcard dialog is opened
//   share            a postcard / link is sent (GA4's recommended event)
//   postcard_arrival someone arrives from a shared link (once per share id)
// A visitor who arrived on a share of generation n sends links of generation
// n + 1, so "shares by share_generation" shows whether the light is passed on.
//
// Consent is respected as in lib/analytics.ts: gtag only exists after opt-in,
// declined visitors push to the dataLayer only. No personal data: ids are random.
// Client-only helpers; safe to import from client components.

const MEDIUM = "postcard";
const CAMPAIGN = "timeline_of_now";
const ORIGIN_KEY = "lr-share-origin";
const SEEN_KEY = "lr-share-seen";

type Params = Record<string, string | number | undefined>;

function send(event: string, params: Params) {
  if (typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...clean });
  window.gtag?.("event", event, clean);
}

/** The share this visitor arrived on, if any (kept for the visit). */
function origin(): { sid: string; gen: number; ch: string } | null {
  try { const o = JSON.parse(sessionStorage.getItem(ORIGIN_KEY) || "null"); return o && o.sid ? o : null; } catch { return null; }
}

const newId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);

/** Mark a link we send: channel, share id and generation. A link already marked
 *  (one we decorated a moment earlier for the phone's share sheet) is kept. */
export function shareLink(url: string, channel: string): { url: string; sid: string; gen: number } {
  try {
    const u = new URL(url, typeof location !== "undefined" ? location.origin : "https://www.luxorrising.com");
    if (u.searchParams.get("utm_medium") === MEDIUM && u.searchParams.get("sid")) {
      return { url: u.toString(), sid: u.searchParams.get("sid")!, gen: Number(u.searchParams.get("gen")) || 1 };
    }
    const gen = (origin()?.gen ?? 0) + 1, sid = newId();
    u.searchParams.set("utm_source", channel);
    u.searchParams.set("utm_medium", MEDIUM);
    u.searchParams.set("utm_campaign", CAMPAIGN);
    u.searchParams.set("sid", sid);
    u.searchParams.set("gen", String(gen));
    return { url: u.toString(), sid, gen };
  } catch {
    return { url, sid: "", gen: 1 };
  }
}

/** A lamp was lit. */
export function trackLamp(p: { key: string; kind?: string }) {
  send("lamp_lit", { content_type: p.kind ?? kindOf(p.key), item_id: p.key, arrived_via: origin()?.sid });
}

/** The postcard dialog was opened (lit: straight after lighting a lamp). */
export function trackPostcardOpen(p: { key: string; kind: string; lit: boolean }) {
  send("postcard_open", { content_type: p.kind, item_id: p.key, after_lamp: p.lit ? 1 : 0 });
}

/** A postcard or link was sent on a channel. */
export function trackShare(p: { key: string; channel: string; sid: string; gen: number; design?: string; greeting?: string }) {
  const o = origin();
  send("share", {
    method: p.channel,
    content_type: kindOf(p.key),
    item_id: p.key,
    share_id: p.sid,
    share_generation: p.gen,
    parent_share: o?.sid,
    postcard_design: p.design,
    postcard_greeting: p.greeting,
  });
}

/** On every Timeline page: if the visitor came from a shared link, note it once. */
export function noteShareArrival() {
  if (typeof window === "undefined") return;
  const q = new URLSearchParams(location.search);
  if (q.get("utm_medium") !== MEDIUM) return;
  const sid = q.get("sid") || "", gen = Number(q.get("gen")) || 1, ch = q.get("utm_source") || "unknown";
  if (!sid) return;
  try { sessionStorage.setItem(ORIGIN_KEY, JSON.stringify({ sid, gen, ch })); } catch { /* private mode */ }
  // once per share id in this browser, so a reload is not a second arrival
  let seen: string[] = [];
  try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch { /* private mode */ }
  if (seen.includes(sid)) return;
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, sid].slice(-50))); } catch { /* private mode */ }
  send("postcard_arrival", { share_id: sid, share_generation: gen, method: ch, ...pageSubject() });
}

/** What a Timeline page is about, from its path: a card, a life, a practice, a temple… */
function pageSubject(): { content_type: string; item_id?: string } {
  const p = location.pathname.split("/").filter(Boolean).slice(2); // after /knowledge/timeline-of-now
  if (!p.length) return { content_type: "timeline" };
  if (p[0] === "card") return { content_type: p[1], item_id: p[2] };
  const kinds: Record<string, string> = { practice: "practice", temples: "site", consensus: "consensus", traditions: "school", ideas: "idea", texts: "text" };
  const sections = new Set(["lives", "practices", "temples", "texts", "traditions", "ideas", "consensus", "vote", "for-ai"]);
  if (p.length === 1 && sections.has(p[0])) return { content_type: p[0] };
  if (kinds[p[0]]) return { content_type: kinds[p[0]], item_id: p[1] };
  return p.length === 1 ? { content_type: "life", item_id: p[0] } : { content_type: p[0], item_id: p[1] };
}

/** "practice:zazen" → practice; a plain id is a life or a nomination. */
function kindOf(key: string) {
  return key.includes(":") ? key.split(":")[0] : "life";
}

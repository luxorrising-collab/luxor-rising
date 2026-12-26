// HTML for the Timeline of Now detail card: every kind of thing on the
// timeline (a life's impact and story, a sacred site, a school, a practice,
// a place on the map, a first idea, a tradition) opens in the same card.
// Buttons carry data-* actions that Timeline.tsx handles.

import { LANES, PLACES } from "@/lib/knowledge/sages";
import { SAGES } from "@/lib/knowledge/atlas";
import { IDEAS, ideaOf } from "@/lib/knowledge/ideas";
import { IDEA_LIVES } from "@/lib/knowledge/atlas";
import { PROFILES, TIERS, SCHOOLS, SITES, PRACTICE_INFO, PROBLEMS, LANE_INFO, MAP_POINTS, profileHref, practiceHref, alsoOf, recognisedBy, recognises, connectionsOf, connectionCount, factsOf, type Src, TIMELINE } from "@/lib/knowledge/now";
import { experienceHref } from "@/lib/public-slug";
import { LANE_LINKS } from "@/lib/knowledge/lane-links";
import { voteHTML } from "./votes";
import { textById } from "@/lib/knowledge/texts";

export const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const lane = (k: string) => LANES.find((l) => l.k === k)!;
const sage = (id: string) => SAGES.find((s) => s.id === id);
export const yearLabel = (y: number) => (y < 0 ? `${-y} BC` : `AD ${y}`);
const head = `<button class="grab" data-grab aria-label="Expand or shrink"></button><button class="x" data-x aria-label="Close">×</button>`;
const kicker = (k: string, txt: string) => `<p class="trad"><i style="background:${lane(k)?.c ?? "#c9a063"}"></i>${esc(txt)}</p>`;
const lifeChips = (ids: string[], max = 14) => {
  const L = ids.map(sage).filter(Boolean) as typeof SAGES;
  if (!L.length) return "";
  return `<div class="chips">${L.slice(0, max).map((s) => `<button data-life="${s.id}">${esc(s.n)}</button>`).join("")}${L.length > max ? `<button data-hits="${esc(ids.join(","))}">+${L.length - max} more</button>` : ""}</div>`;
};
const sources = (src: Src[] | undefined, extra = "") => {
  const list = (src ?? []).filter((x) => x?.u);
  if (!list.length && !extra) return "";
  return `<h3>Sources</h3><ul class="srcs">${list.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t || new URL(x.u).hostname)}</a></li>`).join("")}${extra}</ul>`;
};
/** A clean, text-only link to a Luxor Rising experience. */
const visitLink = (slug: string, label: string) => `<a class="go" href="${experienceHref(slug)}">${esc(label)} <span aria-hidden="true">→</span></a>`;
const tierWeight: Record<number, number> = { 5: 3, 4: 2, 3: 1.3, 2: 0.8, 1: 0.5 };
export const weightOf = (id: string) => tierWeight[PROFILES[id]?.impact?.tier ?? 2];

/** The impact block and the life story, added to a life's card. */
export function lifeExtras(id: string) {
  const pr = PROFILES[id]; let h = "";
  const im = pr?.impact;
  if (im) {
    const t = TIERS.find((x) => x.k === im.tier)!;
    h += `<h3>Estimated impact</h3><div class="impact"><button class="tier" data-view="impact" title="${esc(t.line)}"><span class="dots" aria-hidden="true">${"●".repeat(im.tier)}<i>${"●".repeat(5 - im.tier)}</i></span>${esc(t.n)}</button><p class="reach">${esc(im.reach)}</p><p class="basis">${esc(im.basis)}</p></div>`;
  }
  h += `<h3>Light a lamp</h3>${voteHTML(id, weightOf(id))}`;
  // every thread from this life: people, places, schools, practices
  const cn = connectionsOf(id), cc = connectionCount(cn);
  const allLives = [...new Set([...cn.recognisedBy.map((r) => r.by), ...cn.recognises.map((r) => r.of), ...cn.samePlace.map((x) => x.id), ...cn.kindred.map((x) => x.id), ...cn.sameTime])];
  const bits = [cc.lives && `${cc.lives} lives`, cc.sites && `${cc.sites} temples and sites`, cc.schools && `${cc.schools} ${cc.schools === 1 ? "school" : "schools"}`, cc.practices && `${cc.practices} ${cc.practices === 1 ? "practice" : "practices"}`, cc.traditions && `${cc.traditions + 1} traditions`].filter(Boolean);
  if (bits.length) {
    h += `<h3>Connections</h3><div class="conn"><p>Tied to ${bits.join(" · ")}.</p>${allLives.length ? `<button class="connGo" data-hits="${[id, ...allLives].join(",")}" data-label="Connected to ${esc(sage(id)?.n ?? "")}" data-conn="${id}">Show every connection on the timeline</button>` : ""}</div>`;
    if (cn.samePlace.length) h += `<h4 class="connH">Remembered at the same places</h4><div class="chips">${cn.samePlace.map((x) => `<button data-life="${x.id}" title="${esc(PLACES[x.place]?.n ?? "")}">${esc(sage(x.id)?.n ?? x.id)} <small>${esc(PLACES[x.place]?.n ?? "")}</small></button>`).join("")}</div>`;
    if (cn.kindred.length) h += `<h4 class="connH">Saw creation and life the same way</h4><div class="chips">${cn.kindred.map((x) => `<button data-life="${x.id}" title="${esc(x.ideas.map((i) => ideaOf(i)?.n ?? i).join(", "))}">${esc(sage(x.id)?.n ?? x.id)} <small>${x.ideas.length} ideas</small></button>`).join("")}</div>`;
    if (cn.sameTime.length) h += `<h4 class="connH">In the same tradition, at the same time</h4><div class="chips">${cn.sameTime.map((x) => `<button data-life="${x}">${esc(sage(x)?.n ?? x)}</button>`).join("")}</div>`;
    if (cn.practices.length) h += `<h4 class="connH">Practices they kept or taught</h4><div class="chips">${cn.practices.map((p) => `<button data-open="practice:${p}">${esc(PRACTICE_INFO[p]?.n ?? p)}</button>`).join("")}</div>`;
  }
  // honoured in more than one tradition: no one tradition owns them
  const al = alsoOf(id);
  if (al.length) h += `<h3>Honoured in ${al.length + 1} traditions</h3><ul class="also">${al.map((a) => `<li><button data-f="lane:${a.lane}"><i style="background:${lane(a.lane)?.c}"></i>${esc(lane(a.lane)?.n)}</button><b>${esc(a.as)}</b><span>${esc(a.role)}</span></li>`).join("")}</ul>`;
  // who on the timeline recognised them, and whom they recognised
  const rb = recognisedBy(id), rs = recognises(id);
  const rl = (r: { by: string; of: string; how: string; year?: number | null }, who: string) => { const p = sage(who); return p ? `<li><button data-life="${who}">${esc(p.n)}</button><span>${esc(r.how)}${r.year ? ` <em>${esc(yearLabel(r.year))}</em>` : ""}</span></li>` : ""; };
  if (rb.length) h += `<h3>Recognised by</h3><ul class="recog">${rb.map((r) => rl(r, r.by)).join("")}</ul>`;
  if (rs.length) h += `<h3>They recognised</h3><ul class="recog">${rs.map((r) => rl(r, r.of)).join("")}</ul>`;
  if (pr?.bio?.length) h += `<h3>Their life</h3><p class="body">${esc(pr.bio[0])}</p>${pr.bio[1] ? `<p class="body">${esc(pr.bio[1])}</p>` : ""}`;
  const q0 = factsOf(id)?.quotes[0] ?? pr?.saying;
  if (q0) h += `<blockquote class="say">“${esc(q0.t)}”<cite>${esc(q0.src)}</cite></blockquote>`;
  if (pr?.works?.length) h += `<h3>Key works</h3><ul class="works">${pr.works.map((w) => `<li><b>${esc(w.n)}</b>${w.y ? ` <span>${esc(w.y)}</span>` : ""}${w.note ? `<small>${esc(w.note)}</small>` : ""}</li>`).join("")}</ul>`;
  const sch = SCHOOLS.filter((x) => x.founders.includes(id) || x.lives.includes(id));
  if (sch.length) h += `<h3>School and movement</h3><div class="chips">${sch.map((x) => `<button data-open="school:${x.id}">${esc(x.n)}</button>`).join("")}</div>`;
  const st = connectionsOf(id).sites;
  if (st.length) h += `<h3>Temples and sacred sites</h3><div class="chips">${st.map((x) => `<button data-open="site:${x.id}">◆ ${esc(x.n)}</button>`).join("")}</div>`;
  return h;
}

export function siteCard(id: string) {
  const s = SITES.find((x) => x.id === id); if (!s) return "";
  const pl = s.place ? PLACES[s.place] : undefined;
  let h = `${head}${kicker(s.lane, `${s.kind} · ${s.country}`)}<h2>${esc(s.n)}</h2><p class="dates">${esc(s.builtLabel)}</p><p class="about">${esc(s.line)}</p>`;
  h += `<p class="rel">${s.active ? "A living place of worship and pilgrimage" : "No longer in worship; a place of memory"}${s.unesco ? " · UNESCO World Heritage" : ""}</p>`;
  if (s.lives.length) h += `<h3>Lives remembered here · ${s.lives.length}</h3>${lifeChips(s.lives)}`;
  if (pl?.exp) h += visitLink(pl.exp, `Visit ${pl.n} with Luxor Rising`);
  else if (pl?.near) h += visitLink(pl.near.exp, `Near ${pl.n}: visit ${pl.near.label} with Luxor Rising`);
  h += `<p class="more"><a href="${TIMELINE}/temples/${s.id}">Open the page: impact, lives and your words →</a></p>`;
  h += `<div class="acts"><button data-gosite="${s.id}">Show on the timeline</button><button data-mapto="${s.id}">On the map</button><button data-postcard="site:${s.id}" class="pcBtn">Send as a postcard</button></div>`;
  h += sources(s.src, s.wiki ? `<li><a href="https://en.wikipedia.org/wiki/${encodeURIComponent(s.wiki.replace(/ /g, "_"))}" target="_blank" rel="noopener">Wikipedia: ${esc(s.wiki)}</a></li>` : "");
  return h;
}

export function schoolCard(id: string) {
  const s = SCHOOLS.find((x) => x.id === id); if (!s) return "";
  let h = `${head}${kicker(s.lane, `${lane(s.lane).n} · ${s.origin}`)}<h2>${esc(s.n)}</h2><p class="dates">${esc(s.startLabel)}${s.end ? ` – ${esc(yearLabel(s.end))}` : " – today"}</p><p class="about">${esc(s.line)}</p>`;
  if (s.adherents) h += `<p class="rel">${esc(s.adherents.label)}</p>`;
  if (s.ideas.length) h += `<h3>First ideas</h3><div class="chips ideas">${s.ideas.map((d) => `<button data-f="idea:${d}">${esc(ideaOf(d)?.n ?? d)}</button>`).join("")}</div>`;
  if (s.founders.length) h += `<h3>Founded by</h3>${lifeChips(s.founders)}`;
  const others = s.lives.filter((i) => !s.founders.includes(i));
  if (others.length) h += `<h3>Lives in this school</h3>${lifeChips(others)}`;
  if (s.practices.length) h += `<h3>Practices</h3><div class="chips">${s.practices.map((p) => `<button data-open="practice:${p}">${esc(PRACTICE_INFO[p]?.n ?? p)}</button>`).join("")}</div>`;
  h += `<div class="acts"><button data-hits="${esc([...s.founders, ...s.lives].join(","))}" data-label="${esc(s.n)}">Light up its lives</button><button data-postcard="school:${s.id}" class="pcBtn">Send as a postcard</button></div>`;
  h += sources([...(s.adherents?.src ? [s.adherents.src] : []), ...s.src]);
  return h;
}

export function practiceCard(id: string) {
  const p = PRACTICE_INFO[id]; if (!p) return "";
  let h = `${head}${kicker(p.l, `Practice · ${lane(p.l).n}`)}<h2>${esc(p.n)}</h2>${p.startLabel ? `<p class="dates">${esc(p.startLabel)}</p>` : ""}<p class="about">${esc(p.aim || p.s || "")}</p>`;
  const d = p.deep;
  if (d) {
    h += `<h3>The tradition in brief</h3><p class="body">${esc(d.tradition)}</p><h3>What it is</h3><p class="body">${esc(d.what)}</p>`;
    h += `<h3>${/do-it-yourself|historical rite|only within the community|authori[sz]ed teacher|empowerment/i.test(d.steps[0] ?? "") ? "How the ceremony unfolds" : "How it is done"}</h3><ol class="steps">${d.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    h += `<h3>How it works, in the tradition's terms</h3><p class="body">${esc(d.mechanism)}</p>`;
    if (d.time) h += `<h3>Time</h3><p class="body">${esc(d.time)}</p>`;
    if (d.pitfalls.length) h += `<h3>Where people go wrong</h3><ul class="pits">${d.pitfalls.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  } else if (p.how) h += `<h3>How it is done</h3><p class="body">${esc(p.how)}</p>`;
  const probs = PROBLEMS.filter((x) => p.problems.includes(x.k));
  if (probs.length) h += `<h3>What people bring to it</h3><div class="chips">${probs.map((x) => `<button data-problem="${x.k}">${esc(x.n)}</button>`).join("")}</div>`;
  if (p.teachers.length) h += `<h3>Taught by</h3>${lifeChips(p.teachers)}`;
  if (p.living.length) h += `<h3>Living teachers</h3><p class="body">${esc(p.living.join(", "))}</p>`;
  h += `<div class="acts"><button data-postcard="practice:${id}" class="pcBtn">Send as a postcard</button></div>${d ? `<p class="go"><a href="${practiceHref(id)}">The full page on ${esc(p.n)} →</a></p>` : ""}`;
  h += `<p class="note">How the traditions describe this practice and what it is for. It is not medical or psychological treatment.</p>`;
  h += sources([...(p.deep?.src ?? []), ...p.src.filter((x) => !p.deep?.src.some((y) => y.u === x.u))]);
  return h;
}

export function placeCard(id: string) {
  const m = MAP_POINTS.find((x) => x.id === id); if (!m) return SITES.some((x) => x.id === id) ? siteCard(id) : "";
  if (m.site && !m.place) return siteCard(m.site.id);
  const pl = m.place ? PLACES[m.place] : undefined;
  let h = `${head}${kicker(m.lane ?? "fr", `${pl?.kind ?? "place"} · ${m.country}`)}<h2>${esc(m.n)}</h2>`;
  if (m.site) h += `<p class="dates">${esc(m.site.builtLabel)}</p><p class="about">${esc(m.site.line)}</p>`;
  h += `<h3>Lives remembered here · ${m.lives.length}</h3>${lifeChips(m.lives)}`;
  if (m.exp) h += visitLink(m.exp, `Visit ${m.n} with Luxor Rising`);
  else if (m.near) h += visitLink(m.near.exp, `Near ${m.n}: visit ${m.near.label} with Luxor Rising`);
  h += `<div class="acts"><button data-hits="${esc(m.lives.join(","))}" data-label="Remembered at ${esc(m.n)}">Show on the timeline</button></div>`;
  return h;
}

export function ideaCard(k: string) {
  const d = IDEAS.find((x) => x.k === k); if (!d) return "";
  const il = IDEA_LIVES.find((x) => x.idea.k === k)!;
  let h = `${head}<p class="trad">First idea · ${il.lives.length} lives · ${il.lanes.length} of ${LANES.length} traditions</p><h2>${esc(d.n)}</h2><p class="about">${esc(d.line)}</p>`;
  if (il.first) h += `<p class="rel">First on this timeline: ${esc(il.first.n)}</p>`;
  if (d.story) h += `<h3>How the idea travelled</h3><p class="body">${esc(d.story)}</p>`;
  if (d.earliest) h += `<p class="body earliest">${esc(d.earliest)}</p>`;
  h += `<div class="acts"><button data-f="idea:${k}">Show on the timeline</button><button data-postcard="idea:${k}" class="pcBtn">Send as a postcard</button></div>`;
  h += `<h3>Who saw it</h3>${lifeChips(il.lives.map((s) => s.id), 24)}`;
  return h;
}

export function laneCard(k: string) {
  const l = lane(k), info = LANE_INFO[k];
  let h = `${head}${kicker(k, "Tradition")}<h2>${esc(l.n)}</h2>${info ? `<p class="dates">${esc(info.startLabel)} · ${esc(info.origin)}</p>` : ""}<p class="about">${esc(info?.line || l.about)}</p>`;
  if (info?.adherents) h += `<p class="rel">${esc(info.adherents.label)}</p>`;
  const met = LANE_LINKS.filter((x) => x.from === k || x.to === k);
  if (met.length) h += `<h3>How it met other traditions</h3><ul class="links">${met.map((x) => { const other = x.from === k ? x.to : x.from; return `<li><button data-open="lane:${other}">${x.from === k ? "→" : "←"} ${esc(lane(other).n)}</button> <small>${esc(x.label)}${x.kind === "debated" ? " · debated" : ""}</small><br>${esc(x.line)} <a href="${x.src.u}" target="_blank" rel="noopener">${esc(x.src.t)}</a></li>`; }).join("")}</ul>`;
  const sch = SCHOOLS.filter((x) => x.lane === k);
  if (sch.length) h += `<h3>Schools and movements</h3><div class="chips">${sch.map((x) => `<button data-open="school:${x.id}">${esc(x.n)}</button>`).join("")}</div>`;
  const st = SITES.filter((x) => x.lane === k);
  if (st.length) h += `<h3>Sacred sites</h3><div class="chips">${st.map((x) => `<button data-open="site:${x.id}">◆ ${esc(x.n)}</button>`).join("")}</div>`;
  h += `<div class="acts"><button data-f="lane:${k}">Show only this tradition</button></div>`;
  h += sources(info?.adherents?.src ? [info.adherents.src] : []);
  return h;
}

export { profileHref };

/** A sacred text: when and where it took shape, what it is about, one passage from a translation free to share. */
export function textCard(id: string) {
  const t = textById(id); if (!t) return "";
  let h = `${head}${kicker(t.lane, `Sacred text · ${t.place}`)}<h2>${esc(t.n)}</h2><p class="dates">${esc(t.when)} · ${esc(t.lang)}</p><p class="about">${esc(t.line)}</p>`;
  const p = t.pd.status === "pd" || t.pd.status === "partial" ? t.passages[0] : undefined;
  if (p) h += `<blockquote class="about">“${esc(p.q)}”<br><small>${esc(p.ref)} · tr. ${esc(p.tr)}</small></blockquote>`;
  h += `<p class="more"><a href="${TIMELINE}/texts#text-${t.id}">Open the page: who it shaped, and where to read it →</a></p>`;
  h += `<div class="acts"><button data-postcard="text:${t.id}" class="pcBtn">Send as a postcard</button></div>`;
  h += sources(t.src);
  return h;
}

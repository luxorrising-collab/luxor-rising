// Pictures for a home when we show none of the agency's photos: freely
// licensed area photos (Wikimedia Commons, credited; or our own), a Google map
// with the home's pin and Google Street View (keyless embeds, not copied).
// Client-safe: no fs, no server imports.
import gallery from "./property-area-gallery.json";

export type Pos = { lat: number; lng: number; exact: boolean };
export type VPhoto = { src: string; who: string; page?: string; local?: string; /** What the photo shows, e.g. "Corniche, Luxor" (from its Commons title and description). */ place?: string };
/** Commons file path ("7/7a/Name.jpg"), author, licence. */
type GalleryPhoto = { f: string; a: string; l: string; p?: string };
type LocalPhoto = { file: string; author: string; license: string; pageUrl?: string };

/** Gated resort towns: Google rarely drives inside, so Street View gives way to another photo. */
export const GATED = new Set(["El Gouna", "Sahl Hasheesh", "Makadi Bay", "Soma Bay", "Somabay"]);

/** Our own photos per place (same set as the ad cards). */
const BG = (...f: string[]) => f.map((x) => `/dev-property/feed-bg/${x}.jpg`);
const RESORT = BG("resort", "resort-2", "resort-3");
const OWN: Record<string, string[]> = {
  Luxor: BG("luxor", "luxor-2", "luxor-3"),
  Aswan: BG("aswan"),
  Hurghada: BG("hurghada", "hurghada-2", "hurghada-3"),
  "El Gouna": RESORT,
  "Sahl Hasheesh": RESORT,
  "Makadi Bay": RESORT,
  "Soma Bay": RESORT,
  "Marsa Alam": BG("sea", "sea-2", "resort-3"),
};
const PLACES = /^(Luxor|Aswan|Marsa Alam|El Gouna|Sahl Hasheesh|Makadi Bay|Soma Bay)$/;
export const placeFor = (area: string) => (PLACES.test(area) ? area : "Hurghada");

/** FNV-1a with a final mix: a steady number per id, spread across neighbours. */
export function hashId(id: string) {
  let h = 2166136261;
  for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995) >>> 0;
  return (h ^ (h >>> 15)) >>> 0;
}

const { _local: LOCAL_PLACE = {}, ...G } = gallery as unknown as Record<string, GalleryPhoto[]> & { _local?: Record<string, string> };
const base = (f: string) => f.slice(f.lastIndexOf("/") + 1);
/** Wikimedia's own thumbnail at a standard width (hotlinked, nothing copied). */
export const commonsThumb = (f: string, w = 960) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${f}/${w}px-${base(f)}`;
const commonsPage = (f: string) => `https://commons.wikimedia.org/wiki/File:${base(f)}`;

/** Every area photo we may show for an area: our local Commons copies first, then
 *  more Commons photos (hotlinked thumbnails), then our own photos of the place. */
export function areaPool(area: string, local: LocalPhoto[] = []): VPhoto[] {
  const place = placeFor(area);
  const fallback = local[0] ? encodeURI(local[0].file) : OWN[place]?.[0] ?? OWN.Hurghada[0];
  const a = local.map((p) => ({ src: encodeURI(p.file), who: `${p.author}, ${p.license}`, page: p.pageUrl, place: LOCAL_PLACE[p.file] }));
  const b = [...(G[area] ?? []), ...(area !== place ? G[place] ?? [] : [])].map((p) => ({ src: commonsThumb(p.f), who: `${p.a}, ${p.l}`, page: commonsPage(p.f), local: fallback, place: p.p }));
  const c = (OWN[place] ?? OWN.Hurghada).map((src) => ({ src, who: "Luxor Rising" }));
  const seen = new Set<string>();
  return [...a, ...b, ...c].filter((p) => (seen.has(p.src) ? false : (seen.add(p.src), true)));
}

/** n different photos for one home, starting at a steady place in the pool. */
export function photosFor(id: string, pool: VPhoto[], n: number): VPhoto[] {
  if (!pool.length) return [];
  const start = hashId(id) % pool.length;
  const step = pool.length > 7 ? 1 + (hashId(id + "s") % 3) : 1;
  const out: VPhoto[] = [];
  for (let k = 0; out.length < Math.min(n, pool.length) && k < pool.length * 3; k++) {
    const p = pool[(start + k * step) % pool.length];
    if (!out.includes(p)) out.push(p);
  }
  return out;
}

/** Keyless Google map centred on the point (roadmap or satellite); our own pin sits on top. */
export const pinMap = (p: Pos, sat = false) =>
  `https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d${p.exact ? 700 : 2400}!2d${p.lng}!3d${p.lat}!3m2!1i1024!2i768!4f13.1!5e${sat ? 1 : 0}!3m2!1sen!2seg`;
/** Keyless Street View at a point, camera turned to `heading` (degrees from north). */
export const streetEmbed = (lat: number, lng: number, heading = 0) =>
  `https://maps.google.com/maps?layer=c&cbll=${lat},${lng}&cbp=11,${heading},0,0,5&hl=en&output=svembed`;

const rad = (d: number) => (d * Math.PI) / 180;
export function metres(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const x = rad(b.lng - a.lng) * Math.cos(rad((a.lat + b.lat) / 2));
  const y = rad(b.lat - a.lat);
  return Math.sqrt(x * x + y * y) * 6371000;
}
export function bearing(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  const y = Math.sin(rad(to.lng - from.lng)) * Math.cos(rad(to.lat));
  const x = Math.cos(rad(from.lat)) * Math.sin(rad(to.lat)) - Math.sin(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.cos(rad(to.lng - from.lng));
  return Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
}

/** Street View only where Google's imagery reliably shows the street: Hurghada's
 *  own districts. Gated resorts, Luxor, Aswan and Marsa Alam get another photo
 *  (no coverage, or a stranger's indoor panorama). */
export const streetOk = (area: string) => placeFor(area) === "Hurghada" && !GATED.has(area);

/* Street View without interiors. Keyless embeds open the nearest panorama of
 * any kind, and Hurghada has almost no Google-car imagery: what is there are
 * visitors' 360° photos, often inside flats, hotels and shops. So Street View
 * shows only where we have looked and seen a street (checked 13 Dec 2026);
 * everywhere else the slot shows the satellite view. With a Google Maps key
 * (GOOGLE_MAPS_API_KEY, server side) the refresh can look up an outdoor
 * panorama per home instead (Street View metadata, source=outdoor, free) and
 * embed it by its pano id: see streetEmbedPano. */
export const svKey = (lat: number, lng: number) => `${lat.toFixed(4)},${lng.toFixed(4)}`;
/** Points whose nearest panorama is an outdoor street (area centres used for homes without an address). */
const SV_STREET = new Set([
  "27.2420,33.8400", // Mubarak / Arabia: shop street with parked cars
  "27.2235,33.8420", // Sekalla: by Hurghada Marina
  "27.3050,33.7250", // Al Ahyaa: open street
]);
/** Homes whose Street View should start at the nearby shop street (checked: outdoor there, a flat's interior at the home itself). */
export const SV_FROM_SHOP = new Set(["ih-20569"]);
export const svStreetAt = (p: { lat: number; lng: number }) => SV_STREET.has(svKey(p.lat, p.lng));
/** Street View by pano id (from the metadata lookup), camera turned to `heading`. */
export const streetEmbedPano = (pano: string, lat: number, lng: number, heading = 0) =>
  `https://www.google.com/maps/embed?pb=!4v0!6m8!1m7!1s${encodeURIComponent(pano)}!2m2!1d${lat}!2d${lng}!3f${heading}!4f0!5f0.78`;

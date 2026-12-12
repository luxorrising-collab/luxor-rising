import "server-only";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { applyMedia, enrich, livingOf, locationOf, setPois, type Poi, type AreaPack, type Listing, type Media, type Nearby, type RawListing, type Rates } from "./dev-property";

// Loader for the property search: listings + dossiers, enriched
// once per process (the files only change when the collectors run again).
type All = { listings: Listing[]; media: Record<string, Media>; areas: Record<string, AreaPack>; nearby: Record<string, Nearby>; fx: { EGP: number; USD: number; asOf: string | null }; updatedAt: string };
let cache: { at: number; data: All } | null = null;

const load = async <T,>(file: string, empty: T): Promise<T> => {
  try {
    return JSON.parse(await readFile(path.join(process.cwd(), "lib", file), "utf8")) as T;
  } catch {
    return empty;
  }
};

async function getRates(): Promise<{ rates: Rates; asOf: string | null }> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/EUR", { next: { revalidate: 21600 }, signal: AbortSignal.timeout(4000) });
    const j = (await res.json()) as { result?: string; rates?: Rates; time_last_update_utc?: string };
    if (j.result === "success" && j.rates) return { rates: j.rates, asOf: j.time_last_update_utc ?? null };
  } catch {}
  return { rates: { EUR: 1, USD: 1.16, GBP: 0.87, EGP: 62.5, CZK: 25, PLN: 4.25, RUB: 100, UAH: 48 }, asOf: null };
}

export async function loadAll(): Promise<All> {
  if (cache && Date.now() - cache.at < 10 * 60 * 1000) return cache.data;
  const raw: RawListing[] = [];
  // Once the refresh (tools/property-refresh) has published, read its one file;
  // until then Hurghada (two collections), then Marsa Alam, Luxor and Aswan (collected 11 Dec 2026).
  const live = await load<RawListing[] | null>("dev-property-listings-live.json", null);
  const files = Array.isArray(live) && live.length ? ["dev-property-listings-live.json"] : ["dev-property-listings.json", "dev-property-listings-agencies.json", "dev-property-listings-south.json"];
  for (const file of files) {
    const rows = await load<RawListing[]>(file, []);
    // Leave out sources whose robots.txt asks AI agents not to crawl them.
    if (Array.isArray(rows)) raw.push(...rows.filter((r) => !r.sources?.every((x) => /nehnutelnosti|immowelt/i.test(x.name))));
  }
  // Listings an agency or owner asked us to take down (lib/dev-property-removed.json):
  // dropped here, so lists, ranks, the feed and the area pages all leave them out.
  const removed = new Set((await load<string[]>("dev-property-removed.json", [])).map(String));
  if (removed.size) for (let i = raw.length - 1; i >= 0; i--) if (removed.has(String(raw[i].id))) raw.splice(i, 1);
  const [media, areas, nearby] = await Promise.all([
    load<Record<string, Media>>("dev-property-media.json", {}),
    load<Record<string, AreaPack>>("dev-property-areas.json", {}),
    load<Record<string, Nearby>>("dev-property-nearby.json", {}),
  ]);
  const { rates, asOf } = await getRates();
  setPois(await load<Poi[]>("dev-property-pois.json", []));
  const listings = enrich(applyMedia(raw, media), rates).map((l) => ({ ...l, loc: locationOf(l, nearby[l.id]), liv: livingOf(l, nearby[l.id]) }));
  // When the data was last refreshed: the published refresh file's time if the
  // refresh has run, else the newest collection date in the files we read.
  let updatedAt = raw.reduce((m, r) => ((r as { collectedAt?: string }).collectedAt ?? "") > m ? ((r as { collectedAt?: string }).collectedAt as string) : m, "");
  if (files[0] === "dev-property-listings-live.json") {
    try {
      updatedAt = (await stat(path.join(process.cwd(), "lib", files[0]))).mtime.toISOString();
    } catch {
      /* keep the collection date */
    }
  }
  const data = { listings, media, areas, nearby, fx: { EGP: rates.EGP, USD: rates.USD, asOf }, updatedAt: updatedAt || new Date().toISOString() };
  cache = { at: Date.now(), data };
  return data;
}

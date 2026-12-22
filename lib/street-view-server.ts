import "server-only";
// Outdoor Street View for a point, when a Google Maps key is set. The metadata
// request is free and returns the nearest OUTDOOR panorama (no flats, hotels or
// shops inside). Meant for the regular (10-day) refresh: look each home up once and keep
// the pano id with the listing; nothing runs without GOOGLE_MAPS_API_KEY.
export type OutdoorPano = { pano: string; lat: number; lng: number };

const cache = new Map<string, OutdoorPano | null>();

export async function outdoorPano(lat: number, lng: number, radius = 150): Promise<OutdoorPano | null> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return null;
  const k = `${lat.toFixed(5)},${lng.toFixed(5)},${radius}`;
  if (cache.has(k)) return cache.get(k)!;
  const url = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lng}&radius=${radius}&source=outdoor&key=${key}`;
  try {
    const r = await fetch(url, { cache: "no-store" });
    const j = (await r.json()) as { status?: string; pano_id?: string; location?: { lat: number; lng: number } };
    const out = j.status === "OK" && j.pano_id && j.location ? { pano: j.pano_id, lat: j.location.lat, lng: j.location.lng } : null;
    cache.set(k, out);
    return out;
  } catch {
    return null;
  }
}

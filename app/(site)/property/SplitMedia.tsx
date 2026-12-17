"use client";
// Pictures for a home without any agency photo: an area photo, the map with the
// home's pin and Street View (Google embeds, not copied). The embeds mount
// only when the card comes into view, so a list of 100 homes stays light.
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { pinMap, streetEmbed, type Pos, type VPhoto } from "@/lib/property-visuals";
import v from "./split.module.css";

/** One plain <img> (not the image optimiser), falling back to a local copy if the remote one fails. */
export function AreaImg({ p, alt = "", eager = false }: { p: VPhoto; alt?: string; eager?: boolean }) {
  const [src, setSrc] = useState(p.src);
  // Above the fold (the detail page's hero) load at once and first; elsewhere lazily.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={v.img} src={src} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" referrerPolicy="no-referrer" onError={() => p.local && src !== p.local && setSrc(p.local)} />
  );
}

/** Mounts children once the element is near the viewport. */
export function useNear<T extends Element>(margin = "300px") {
  const ref = useRef<T | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setNear(true), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [near, margin]);
  return [ref, near] as const;
}

/** Map with our gold pin (or the area ring when the address is not known), thin gold corners. */
export function MapTile({ pos, show, label = true, still = true, sat = false, className = "", children }: { pos: Pos; show: boolean; label?: boolean | string; still?: boolean; sat?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={`${v.tile} ${v.map} ${still ? v.still : ""} ${className}`}>
      {show && <iframe title={sat ? "Satellite view of the home's area" : "Map with the home's location"} src={pinMap(pos, sat)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
      {pos.exact ? (
        <span className={v.pin} aria-hidden="true"><i /></span>
      ) : (
        <span className={v.halo} aria-hidden="true" />
      )}
      <span className={v.corners} aria-hidden="true" />
      {label && <span className={v.lab}>{typeof label === "string" ? label : pos.exact ? "Map · the home" : "Map · approx. area"}</span>}
      {children}
    </div>
  );
}

export function StreetTile({ lat, lng, heading = 0, show, label = "Street View · the street", still = true }: { lat: number; lng: number; heading?: number; show: boolean; label?: string | false; still?: boolean }) {
  return (
    <div className={`${v.tile} ${v.street} ${still ? v.still : ""}`}>
      {show && <iframe title="Street View near the home" src={streetEmbed(lat, lng, heading)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
      {label && <span className={v.lab}>{label}</span>}
    </div>
  );
}

export function PhotoTile({ p, label = "Area", alt, eager = false }: { p?: VPhoto; label?: string | false; alt?: string; eager?: boolean }) {
  // "Area · Corniche, Luxor": say what the photo shows when we know it.
  const text = label === "Area" && p?.place ? `Area · ${p.place}` : label;
  return (
    <div className={v.tile}>
      {p && <AreaImg p={p} eager={eager} alt={p.place ? `${p.place}${alt ? `: ${alt}` : ""}` : alt} />}
      {text && <span className={v.lab}>{text}</span>}
    </div>
  );
}

/** Card layout: the map-hero split (roadmap) by default; ?media=photo / ?media=sat show the photo-hero or satellite versions. */
const noSub = () => () => {};
export function useMediaParam(): "photo" | "map" | "sat" {
  return useSyncExternalStore(
    noSub,
    () => { const m = new URLSearchParams(window.location.search).get("media"); return m === "photo" || m === "sat" ? m : "map"; },
    () => "map",
  );
}

/** The card's picture: editorial split. Area photo (2/3), map pin and Street View
 *  stacked beside it. street: true = Street View; "sat" = the satellite view
 *  (Street View checked and not a street here); false = another area photo
 *  (no Street View in this place at all). */
export default function SplitMedia({ photos, pos, street, title, layout = "photo" }: { photos: VPhoto[]; pos: Pos | null; street: boolean | "sat"; title: string; layout?: "photo" | "map" | "sat" }) {
  const [ref, near] = useNear<HTMLDivElement>();
  const [main, p2, p3] = photos;
  if ((layout === "map" || layout === "sat") && pos) {
    // Map hero: the map with the pin (2/3), two area photos stacked beside it; no Street View.
    const credit = `Area photos: ${[...new Set([main, p2].filter(Boolean).map((p) => (p!.place ? `${p!.place} (${p!.who})` : p!.who)))].join(" · ")} · Map: Google, ${pos.exact ? "the home's position" : "the area, no address given"}`;
    return (
      <div ref={ref} className={v.wrap}>
      <div className={v.split}>
        <MapTile pos={pos} show={near} label={false} className={v.main} sat={layout === "sat"}>
          <span className={v.credit}><b>{layout === "sat" ? "Satellite · Area" : "Map · Area"}</b>{layout === "sat" ? credit.replace("· Map: Google", "· Satellite: Google") : credit}</span>
        </MapTile>
        <PhotoTile p={main} label={false} alt={`Area around ${title}, not the home itself`} />
        <PhotoTile p={p2} label={false} alt={`Area around ${title}, not the home itself`} />
      </div>
      </div>
    );
  }
  const sv = !!pos && street === true;
  const sat = !!pos && street === "sat";
  const kinds = ["Area", pos ? "Map" : "", sv ? "Street View" : sat ? "Satellite" : ""].filter(Boolean).join(" · ");
  const credit = `Area photo${photos.length > 1 && (!pos || (!sv && !sat)) ? "s" : ""}: ${[...new Set([main, !pos ? p2 : null, !sv && !sat ? (pos ? p2 : p3) : null].filter(Boolean).map((p) => (p!.place ? `${p!.place} (${p!.who})` : p!.who)))].join(" · ")}${pos ? ` · Map${sv ? " & Street View" : sat ? " & satellite" : ""}: Google, ${pos.exact ? (sv ? "the street, not this home" : "the home's position") : "the area"}` : ""}`;
  return (
    <div ref={ref} className={v.wrap}>
    <div className={v.split}>
      <div className={`${v.tile} ${v.main}`}>
        {main && <AreaImg p={main} alt={`Area around ${title}, not the home itself`} />}
        <span className={v.credit}><b>{kinds}</b>{credit}</span>
      </div>
      {pos ? <MapTile pos={pos} show={near} label={false} /> : <PhotoTile p={p2} label={false} />}
      {sv ? <StreetTile lat={pos!.lat} lng={pos!.lng} show={near} label={false} /> : sat ? <MapTile pos={pos!} show={near} label={false} sat /> : <PhotoTile p={pos ? p2 : p3} label={false} />}
    </div>
    </div>
  );
}

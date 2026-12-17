"use client";
// Listing gallery without agency photos: the map with the home's pin as the
// hero, Street View and an area photo beside it, more area photos below.
// "Show more" opens further area photos, experiences nearby and, last, a link
// to the home's own photos on the agency's or portal's page.
import { useState } from "react";
import type { Pos, VPhoto } from "@/lib/property-visuals";
import { MapTile, PhotoTile, StreetTile, AreaImg } from "./SplitMedia";
import v from "./split.module.css";

export type Exp = { slug: string; name: string; img: string };
export type StreetPick = { lat: number; lng: number; heading: number; facing: boolean } | null;

export default function MapHero({ pos, street, photos, exps, agency, area }: { pos: Pos | null; street: StreetPick; photos: VPhoto[]; exps: Exp[]; agency: { name: string; url: string } | null; area: string; title?: string }) {
  const [open, setOpen] = useState(false);
  // Fill the slots in order: map and Street View when we have them, area photos for the rest.
  const q = [...photos];
  const next = () => q.shift();
  const hero = pos ? null : next();
  // No Street View: the same spot from above (satellite) rather than another photo.
  const side1 = pos ? null : next();
  const side2 = next();
  const strip = [next(), next(), next()];
  const more = q.slice(0, 8);
  const shown = [hero, side1, side2, ...strip, ...(open ? more : [])].filter(Boolean) as VPhoto[];
  const credits = [...new Set(shown.map((p) => p.who))].join(" · ");
  return (
    <div>
      <div className={v.hero}>
        {pos ? <MapTile pos={pos} show still={false} /> : <PhotoTile p={hero ?? undefined} alt={`${area} area`} eager />}
        {pos && street ? (
          <StreetTile lat={street.lat} lng={street.lng} heading={street.heading} show still={false} label={street.facing ? "Street View · facing the home" : "Street View · the street"} />
        ) : pos ? (
          <MapTile pos={pos} show still={false} sat label={pos.exact ? "Satellite · the compound" : "Satellite · the area"} />
        ) : (
          <PhotoTile p={side1 ?? undefined} alt={`${area} area`} eager />
        )}
        <PhotoTile p={side2} alt={`${area} area`} eager />
      </div>
      <div className={v.strip}>
        {strip.map((p, i) => <PhotoTile key={i} p={p} alt={`${area} area`} />)}
      </div>
      {open && (
        <div className={v.more}>
          {more.length > 0 && (
            <>
              <p className={v.moreHead}>More of {area}</p>
              <div className={v.moreGrid}>
                {more.map((p) => <PhotoTile key={p.src} p={p} alt={`${area} area`} />)}
              </div>
            </>
          )}
          {exps.length > 0 && (
            <>
              <p className={v.moreHead}>Experiences nearby</p>
              <div className={v.moreGrid}>
                {exps.map((x) => (
                  <a key={x.slug} className={v.exp} href={`/experiences/${x.slug}`}>
                    <AreaImg p={{ src: x.img, who: "Luxor Rising" }} alt={x.name} />
                    <span><small>Experience</small>{x.name}</span>
                  </a>
                ))}
              </div>
            </>
          )}
          {agency && (
            <>
              <p className={v.moreHead}>Photos of this home</p>
              <div className={v.moreGrid}>
                <a className={v.agency} href={agency.url} target="_blank" rel="noopener noreferrer nofollow">
                  <b>See this home&apos;s photos at {agency.name}</b>
                  <small>The listing&apos;s own photos stay on its page; we don&apos;t copy them.</small>
                  <i>Open the listing ↗</i>
                </a>
              </div>
            </>
          )}
        </div>
      )}
      <button type="button" className={v.moreBtn} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? "Show less" : `Show more${agency ? " · the home's photos" : ""}`}
      </button>
      <p className={v.note}>
        No photos of this home are shown here. Area photos: {credits}, Wikimedia Commons or Luxor Rising, not this home.
        {pos ? ` Map${street ? " and Street View" : " and satellite view"}: Google, ${pos.exact ? (street?.facing ? "Street View starts on the nearest shop street and faces the home (approx.)" : "the home's position") : "the area, no address given"}.` : ""}
      </p>
    </div>
  );
}

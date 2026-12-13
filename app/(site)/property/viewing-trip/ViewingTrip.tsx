"use client";

import { useEffect, useState } from "react";
import { dayTotal, lightTotal, type GroupSupplementTier, type VolumeDiscountTier } from "@/lib/pricing-math";
import { tripDays, useViewing } from "@/lib/dev-property-viewing";
import { PROPERTY_BASE } from "@/lib/dev-property";
import { PROJECT, SHORTLIST_NOTE, TRIP_PROMISE, TRIP_TIERS } from "@/lib/dev-property-content";
import { PROJECT_PICK } from "../ProjectShow";
import s from "../property.module.css";
import ViewingScope from "@/components/reserve/ViewingScope";

// The viewing trip: the homes from the viewing list, how many days they need,
// and the three depths we already sell (Adventure, Original, Signature),
// priced on the same rules as a concierge day. Local prototype: the enquiry
// is composed here but not sent anywhere.
const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;

export default function ViewingTrip({ volumeDiscount, groupSupplement }: { volumeDiscount: VolumeDiscountTier[]; groupSupplement: GroupSupplementTier[] }) {
  const v = useViewing();
  const [days, setDays] = useState(1);
  const [guests, setGuests] = useState(2);
  const [tier, setTier] = useState<string>("original");
  const [sent, setSent] = useState(false);
  const suggested = tripDays(v.picks);
  useEffect(() => setDays(suggested), [suggested]);

  const price = (id: string, rate: number) => (id === "adventure" ? lightTotal(days, guests, rate, volumeDiscount) : dayTotal(days, guests, rate, volumeDiscount, groupSupplement));
  const chosen = TRIP_TIERS.find((t) => t.id === tier)!;

  return (
    <div className={s.page}>
      <section className={s.vtHero}>
        <div className={s.vtHeroIn}>
          <p className={s.eyebrow}>Property viewing trip · Hurghada &amp; Luxor, Egypt</p>
          <h1 className={s.vtH1}>See your homes in person, with someone on your side</h1>
          <p className={s.secLede}>{TRIP_PROMISE}</p>
        </div>
      </section>

      <section className={s.vtMain}>
        <div className={s.vtCol}>
          <div className={s.panel}>
            <h2 className={s.panelT}>1 · Homes to see ({v.picks.length})</h2>
            {v.picks.length === 0 ? (
              <p className={s.note}>Your viewing list is empty. <a className={s.textLink} href={`${PROPERTY_BASE}#selection`}>Pick homes from the Selection</a> or tap &ldquo;I want to see it&rdquo; on any home.</p>
            ) : (
              <ul className={s.vtList}>
                {v.picks.map((p) => (
                  <li key={p.id}>
                    <span className={s.vtImg} style={p.img ? { backgroundImage: `url('${p.img}')` } : undefined} />
                    <span className={s.vtName}><a href={p.href}>{p.title}</a><small>{p.area}{p.priceEur ? ` · ${eur(p.priceEur)}` : " · price on enquiry"}</small></span>
                    <button className={s.linkBtn} onClick={() => v.remove(p.id)}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
            {!v.has(PROJECT_PICK.id) && (
              <p className={s.vtAddProject}>
                Add our project in Luxor? <button className={s.linkBtn} onClick={() => v.add(PROJECT_PICK)}>+ {PROJECT.name}</button>
              </p>
            )}
          </div>

          <div className={s.panel}>
            <h2 className={s.panelT}>2 · Days and guests</h2>
            <div className={s.vtRow}>
              <label>Viewing days
                <span className={s.vtStep}>
                  <button onClick={() => setDays((d) => Math.max(1, d - 1))} aria-label="One day less">−</button>
                  <b>{days}</b>
                  <button onClick={() => setDays((d) => Math.min(7, d + 1))} aria-label="One day more">+</button>
                </span>
              </label>
              <label>Guests
                <span className={s.vtStep}>
                  <button onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label="One guest less">−</button>
                  <b>{guests}</b>
                  <button onClick={() => setGuests((g) => Math.min(6, g + 1))} aria-label="One guest more">+</button>
                </span>
              </label>
            </div>
            <p className={s.note}>About five viewings fit in a day on the coast; Luxor is a day of its own. We suggest {suggested} day{suggested > 1 ? "s" : ""} for your list. Each extra day costs less.</p>
          </div>

          <div className={s.panel}>
            <h2 className={s.panelT}>3 · How much help</h2>
            <div className={s.vtTiers}>
              {TRIP_TIERS.map((t) => (
                <button key={t.id} className={`${s.vtTier} ${tier === t.id ? s.vtTierOn : ""}`} onClick={() => setTier(t.id)} aria-pressed={tier === t.id}>
                  <span className={s.vtTierName}>{t.name}<small>{t.sub}</small></span>
                  <span className={s.vtTierPrice}>{eur(price(t.id, t.rate))}<small>{days} day{days > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""}</small></span>
                  <ul>{t.points.map((x) => <li key={x}>{x}</li>)}</ul>
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className={s.vtSide}>
          <div className={s.panel}>
            <h2 className={s.panelT}>Your viewing trip</h2>
            <p className={s.vtSum}>{chosen.name} · {days} day{days > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""}</p>
            <p className={s.vtTotal}>{eur(price(chosen.id, chosen.rate))}</p>
            <p className={s.note}>For the trip, not the homes. Flights and the purchase are yours; if you buy in our Luxor project, the trip price comes off.</p>
            {sent ? (
              <p className={s.vtSent}>Thank you. In the live site this would reach us now; in this local preview nothing is sent.</p>
            ) : (
              <form className={s.vtForm} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                <input required placeholder="Your name" aria-label="Your name" />
                <input required type="email" placeholder="Email" aria-label="Email" />
                <input placeholder="When would you like to come?" aria-label="Dates" />
                <textarea rows={3} placeholder="Anything we should know: budget, must-haves, questions" aria-label="Notes" />
                <button className="btn btn-primary" type="submit" disabled={!v.picks.length}>Ask for this viewing trip</button>
              </form>
            )}
            <ul className={s.vtWhy}>
              <li>A fixed price for the day, the same whether you buy or not</li>
              <li>We tell you when not to buy</li>
              <li>Free cancellation up to 48 hours before</li>
            </ul>
          </div>
          <ViewingScope />
          <p className={s.note}>{SHORTLIST_NOTE} We are not currently a registered estate agent or broker, nor lawyers; for title checks we introduce independent licensed lawyers you instruct.</p>
        </aside>
      </section>
    </div>
  );
}

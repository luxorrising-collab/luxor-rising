"use client";

import Image from "next/image";
import Link from "next/link";
import { iconFor } from "@/components/DayConfigurator";
import type { DepthKey, ReserveDepth } from "@/lib/reserve-depths";
import styles from "./DepthChooser.module.css";
import PromoBadge from "@/components/PromoBadge";
import { isPromoActive } from "@/lib/promo";
import TrustLine from "@/components/TrustLine";

// "How deep should your day go?" — the three depths of the day as cards: the
// photograph in its own frame at the top, then the name, the depth in one
// sentence, what it holds (with the live picker's icons, hence a client
// component), the price for two, and one square button
// straight into the reservation (/concierge-day/reserve).
export default function DepthChooser({
  depths,
  forTwo,
  socialProof,
  depositPercent = 20,
}: {
  depths: ReserveDepth[];
  /** The 1-day price for two guests, per depth — what most guests book. */
  forTwo: Record<DepthKey, number>;
  socialProof: string;
  depositPercent?: number;
}) {
  // Christmas 1+1 (lib/promo.ts): one or two guests pay the same
  const promo = isPromoActive();
  const eur = (n: number) => `€${n.toLocaleString("en-GB")}`;
  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className="eyebrow">Design your day</span>
        <h2 className="display">How deep should your day go?</h2>
        <p className="lead">
          Three depths of the same private day, door to door from Luxor or the coast. Choose yours; the rest takes a
          minute, one step at a time.
        </p>
      </div>
      <div className={styles.cards}>
        {depths.map((d) => {
          const sig = d.key === "signature";
          const price = forTwo[d.key];
          return (
            <Link
              key={d.key}
              href={`/concierge-day/reserve?depth=${d.key}`}
              className={`${styles.card} ${sig ? styles.sig : ""}`}
              aria-label={`Reserve ${d.title}, from ${eur(price)} for two`}
            >
              <span className={styles.media}>
                <Image src={d.img} alt="" fill sizes="(max-width: 860px) 100vw, 400px" className={styles.img} />
                <span className={styles.shade} aria-hidden />
                <span className={styles.top}>
                  <span className={styles.badge}>{d.tier}</span>
                </span>
              </span>
              <span className={styles.body}>
                <span className={styles.kicker}>{d.kicker}</span>
                <span className={styles.title}>{d.title}</span>
                <span className={styles.essence}>{d.essence}</span>
                <span className={styles.sells}>
                  <span className={styles.plus}>{d.plus}</span>
                  {d.sells.map((x) => (
                    <span key={x} className={styles.sell}>
                      <span className={styles.ico} aria-hidden>
                        {iconFor(x)}
                      </span>
                      <span>{x}</span>
                    </span>
                  ))}
                </span>
                <span className={styles.foot}>
                  <PromoBadge dark className={styles.promo} />
                  <span className={styles.price}>
                    <b>{eur(price)}</b>
                    <span>
                      {promo ? "for one or two" : "for two"}, the whole day
                      <br />
                      {eur(Math.round(price / 2))} per person{promo ? " for two" : ""}
                    </span>
                  </span>
                  <span className={styles.cta}>Reserve {d.title}</span>
                  <span className={styles.micro}>
                    {eur(Math.round((price * depositPercent) / 100))} today · Free cancellation
                  </span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
      <ul className={styles.trust}>
        <li>
          <TrustLine text={socialProof} />
        </li>
        <li>Free cancellation until 48 hours before</li>
        <li>{depositPercent}% reserves your day</li>
        <li>Confirmed within 24 hours</li>
      </ul>
      <p className={styles.alt}>
        Only one experience in mind? <Link href="#experiences">Book a single experience →</Link>
      </p>
    </div>
  );
}

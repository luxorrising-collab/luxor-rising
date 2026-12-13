import Link from "next/link";
import { VIEWING_DAY } from "@/lib/dev-property-content";
import v from "./ViewingScope.module.css";

/** The viewing day's scope: the product line, then an "i" that opens what we
 *  offer, what we don't do and the disclaimer. A <details>, so it opens by tap
 *  on a phone as well as by click. Same words as the Terms (section 23). */
export default function ViewingScope({ short = false, dark = false }: { short?: boolean; dark?: boolean }) {
  return (
    <div className={`${v.scope} ${dark ? v.dark : ""}`}>
      <p className={v.product}>{short ? VIEWING_DAY.short : VIEWING_DAY.product}</p>
      <details className={v.more}>
        <summary>
          <span className={v.i} aria-hidden>
            i
          </span>
          What we offer, and what we don&apos;t do
        </summary>
        <div className={v.box}>
          <div className={v.cols}>
            <div>
              <b>What we offer</b>
              <ul>
                {VIEWING_DAY.offer.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <b>What we don&apos;t do</b>
              <ul className={v.dont}>
                {VIEWING_DAY.dont.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className={v.disc}>{VIEWING_DAY.disclaimer}</p>
          <Link href={VIEWING_DAY.terms} className={v.link}>
            Full terms for viewing days →
          </Link>
        </div>
      </details>
    </div>
  );
}

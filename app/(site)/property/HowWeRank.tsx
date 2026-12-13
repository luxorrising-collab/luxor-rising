import Link from "next/link";
import s from "./property.module.css";

// "How we rank homes": the main ranking parameters and their relative weight,
// reachable straight from the results (UCPD Art. 7(4a), Slovak Act 108/2024
// §11(6)(b), Commission Guidance 2021 §4.2). The shares mirror STAT_WEIGHTS in
// lib/dev-property.ts; change both together.
const READINGS: [string, string, string][] = [
  ["Fair price", "24 %", "Price per m² against comparable homes in the same area (flats with flats, villas with villas)"],
  ["Beach (the Nile in Luxor and Aswan)", "12 %", "Distance to the nearest beach or Nile bank"],
  ["Rent income", "12 %", "Our estimate of net holiday-let income after costs"],
  ["Info quality", "12 %", "How much real data we have: comparables (up to 60 points), the listing's own photos (20) and an exact map pin (20)"],
  ["Location", "10 %", "Closeness to a town centre (60 %) and things to do within 1.5 km (40 %)"],
  ["Ready", "8 %", "Built 100, under construction 45, off-plan 25"],
  ["Livability", "7 %", "Supermarket, pharmacy, doctor, places to eat and schools nearby"],
  ["Standard", "6 %", "Security, pool, furnishing, lift, parking, gym, named developer, registered contract, outdoor space, as the listing states them"],
  ["Modern", "5 %", "How new the building is"],
  ["Airport", "4 %", "Distance to the region's international airport"],
];

export default function HowWeRank({ total, sources, onClose }: { total: number; sources: number; onClose?: () => void }) {
  return (
    <section className={s.rankBox} id="how-we-rank" aria-labelledby="how-we-rank-h">
      <div className={s.rankHead}>
        <h2 id="how-we-rank-h" className={s.rankT}>How we rank homes</h2>
        {onClose && (
          <button type="button" className={s.rankClose} onClick={onClose} aria-label="Close How we rank homes">
            ×
          </button>
        )}
      </div>
      <p>
        We read homes for sale in Egypt that agencies, developers and property portals publish openly, about every three days. Today we show{" "}
        <strong>{total.toLocaleString("en-GB")}</strong> homes from {`${sources} sources`}. That isn&apos;t every home for sale, and some may already be sold.
        We leave out listings under €10,000 or €300 a m², which are almost always a deposit or an instalment shown as the price, and we merge duplicates.
      </p>
      <p>
        <strong>Highest Value Score (the default).</strong> Each home gets one score from 0 to 100 that we work out ourselves from ten readings. Each reading runs from 0 to 100 and counts for this share of the score:
      </p>
      <div className={s.rankTableWrap}>
        <table className={s.rankTable}>
          <thead>
            <tr>
              <th scope="col">Reading</th>
              <th scope="col">Share</th>
              <th scope="col">In short</th>
            </tr>
          </thead>
          <tbody>
            {READINGS.map(([k, w, d]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{w}</td>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        A reading we can&apos;t work out counts as <strong>40</strong>, because missing information is a risk. We then stretch the mix onto 0–100 across the whole coast, so the 10th-best home reads about 90 and the 100th about 80; above 90 the scale tightens. Bands: Superb 90+, Very good 80–89, Good 70–79, Fair 60–69, Weak or unclear under 60. When two homes score the same, the cheaper one comes first.
      </p>
      <p>
        <strong>Our Top 100</strong> is the first 100 homes by Value Score. <strong>The ten we would see first</strong> are the best of the Top 100 with at least three photos and sound data, one per compound.
        <strong> Other sorts</strong> use only the value you pick: price, euros per m², estimated holiday-let return, or the date the listing was first published.
        &ldquo;Investment&rdquo; and &ldquo;Return a year over 10 years&rdquo; are separate estimates shown beside the score, not in it.
      </p>
      <p>
        <strong>The same for every home.</strong> The score is calculated the same way for every home, from the data shown, and we don&apos;t adjust scores by hand. Our own projects aren&apos;t scored or ranked and are marked as ours.
      </p>
      <p className={s.rankNote}>
        It&apos;s our yardstick, not a valuation: the readings rest on asking prices and listing details we haven&apos;t verified, and Egypt publishes no sold prices. Spotted a wrong figure? Email <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a> and we&apos;ll check and correct it. <Link href="/legal/terms#ranking">Terms, section 18</Link>
      </p>
    </section>
  );
}

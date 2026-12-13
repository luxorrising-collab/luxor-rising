import Link from "next/link";
import s from "./property.module.css";

// Plain-language disclaimer for every chart, scenario and area analysis. It
// names what we sell (viewing days and experiences), so the "not advice" line
// doesn't hide a commercial interest (UCPD Arts. 6, 7(2)).
export const DISCLAIMER =
  "We are not currently a registered estate agent or broker, and we are not financial advisers. These figures are our own research and estimates, from listing data and public sources we haven't verified, and they can be incomplete or out of date. Scenarios are arithmetic, not forecasts. Prices and rents can fall as well as rise, past price changes are no guide to the future, and the Egyptian pound can move against your currency. The search costs you nothing. We sell viewing days and experiences. Nothing here is investment, legal or tax advice: check the sources and take independent advice before you buy.";

export const DISCLAIMER_SHORT =
  "Our own estimates from unverified listing data. Prices can fall as well as rise; past prices are no guide to the future.";

export default function Disclaimer({ short = false }: { short?: boolean }) {
  return (
    <p className={short ? s.discShort : s.disc} role="note">
      <b>{short ? "Not advice." : "Please read: not advice."}</b> {short ? DISCLAIMER_SHORT : DISCLAIMER}{" "}
      <Link href="/legal/terms#property">Terms</Link>
    </p>
  );
}

import s from "./property.module.css";

// Plain-language disclaimer for every chart, scenario and area analysis.
export const DISCLAIMER =
  "We are not analysts, brokers or financial advisers. This is our own research, gathered for our own use and shared at no cost to you. Figures can be incomplete or out of date, scenarios are arithmetic rather than forecasts, and nothing here is investment, legal or tax advice. Check the sources and take independent advice before you buy.";

export default function Disclaimer({ short = false }: { short?: boolean }) {
  return (
    <p className={short ? s.discShort : s.disc} role="note">
      <b>{short ? "Not advice." : "Please read: not advice."}</b>{" "}
      {short ? "We are not analysts or advisers: this is our own research for our own use, shared at no cost to you. Past prices do not predict future ones." : DISCLAIMER}
    </p>
  );
}

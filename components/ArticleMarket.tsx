import Link from "next/link";
import { loadAll } from "@/lib/dev-property-load";
import { REGIONS, REGION_ORDER, regionOf, type Listing, type RegionKey } from "@/lib/dev-property";
import { Freshness } from "@/app/(site)/property/Freshness";
import s from "./ArticleMarket.module.css";

// The live market box on property-buying articles: the same listings, the same
// refresh (about every ten days) and the same "Updated · next update in" line as
// /property, so the numbers in an article never go stale.

const eur = (v: number) => `€${Math.round(v).toLocaleString("en-GB")}`;
const median = (xs: number[]) => {
  const v = xs.filter((x) => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

type Row = { name: string; href: string | null; n: number; price: number | null; m2: number | null };

function rowOf(name: string, href: string | null, ls: Listing[]): Row {
  return {
    name,
    href,
    n: ls.length,
    price: median(ls.map((l) => l.priceEur)),
    m2: median(ls.map((l) => l.eurM2 ?? 0)),
  };
}

export default async function ArticleMarket({ region }: { region: string }) {
  const all = await loadAll();
  const slugOf = (area: string) => (all.areas[area] ? `/property/area/${all.areas[area].slug}` : null);
  const key = region as RegionKey;
  const scope = region === "all" ? all.listings : all.listings.filter((l) => regionOf(l.area).key === key);
  if (!scope.length) return null;
  const head = rowOf(region === "all" ? "Egypt" : REGIONS[key]?.name ?? region, null, scope);

  let rows: Row[];
  if (region === "all") {
    rows = REGION_ORDER.map((k) => rowOf(REGIONS[k].name, slugOf(REGIONS[k].name), all.listings.filter((l) => regionOf(l.area).key === k)));
  } else {
    const by = new Map<string, Listing[]>();
    for (const l of scope) by.set(l.area, [...(by.get(l.area) ?? []), l]);
    rows = [...by.entries()]
      .filter(([, ls]) => ls.length >= 8)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 7)
      .map(([name, ls]) => rowOf(name.startsWith("Hurghada (") ? "Hurghada town" : name, slugOf(name), ls));
  }
  const size = median(scope.map((l) => l.sizeM2 ?? 0));
  const where = region === "all" ? "in Egypt" : `in ${head.name}`;

  return (
    <aside className={s.box} aria-label={`The property market ${where} right now`}>
      <div className={s.top}>
        <span className={s.kicker}>The market right now · live</span>
        <h2 className={s.title}>Homes for sale {where}, from our search</h2>
      </div>
      <dl className={s.stats}>
        <div>
          <dt>Homes for sale</dt>
          <dd>{head.n.toLocaleString("en-GB")}</dd>
        </div>
        <div>
          <dt>Median asking price</dt>
          <dd>{head.price ? eur(head.price) : "–"}</dd>
        </div>
        <div>
          <dt>Median asking €/m²</dt>
          <dd>{head.m2 ? eur(head.m2) : "–"}</dd>
        </div>
        <div>
          <dt>Median size</dt>
          <dd>{size ? `${Math.round(size)} m²` : "–"}</dd>
        </div>
      </dl>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">{region === "all" ? "Region" : "Area"}</th>
              <th scope="col">Homes</th>
              <th scope="col">Median price</th>
              <th scope="col">Median €/m²</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">{r.href ? <Link href={r.href}>{r.name}</Link> : r.name}</th>
                <td>{r.n.toLocaleString("en-GB")}</td>
                <td>{r.price ? eur(r.price) : "–"}</td>
                <td>{r.m2 ? eur(r.m2) : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={s.note}>
        Asking prices from public listings, converted to euros at today&apos;s rate. Asking is not selling: final prices are often
        lower. Not investment advice.{" "}
        <Link href={region === "all" ? "/property" : slugOf(REGIONS[key]?.name ?? "") ?? "/property"}>See every home →</Link>
      </p>
      <Freshness updatedAt={all.updatedAt} className={s.fresh} />
    </aside>
  );
}

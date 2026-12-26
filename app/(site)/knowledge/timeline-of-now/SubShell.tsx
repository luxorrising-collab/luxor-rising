import Link from "next/link";
import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { TIMELINE } from "@/lib/knowledge/now";
import Closing from "./Closing";
import k from "../knowledge.module.css";
import sn from "./subnav.module.css";
import SubNavScroll from "./SubNavScroll";

// The frame shared by the Timeline of Now's section pages: a short hero, the
// section tabs, and the footer. Each section is its own page so the main page
// stays short and every section can be found and cited on its own.

export const SITE = "https://www.luxorrising.com";
export const SECTIONS = [
  { k: "lives", n: "Lives", href: `${TIMELINE}/lives` },
  { k: "traditions", n: "Traditions and schools", href: `${TIMELINE}/traditions` },
  { k: "temples", n: "Temples and sites", href: `${TIMELINE}/temples` },
  { k: "practices", n: "Practices", href: `${TIMELINE}/practices` },
  { k: "ideas", n: "First ideas", href: `${TIMELINE}/ideas` },
  { k: "texts", n: "Sacred texts", href: `${TIMELINE}/texts` },
  { k: "consensus", n: "Consensus", href: `${TIMELINE}/consensus` },
  { k: "vote", n: "Impact and vote", href: `${TIMELINE}/vote` },
  { k: "for-ai", n: "For AI", href: `${TIMELINE}/for-ai` },
] as const;
export type SectionKey = (typeof SECTIONS)[number]["k"];

export function SectionNav({ active }: { active?: SectionKey }) {
  return (
    <nav className={`${k.subNav} ${sn.strip}`} aria-label="Timeline of Now sections">
      <SubNavScroll className={`wrap ${sn.track}`}>
        <Link href={TIMELINE} className={!active ? k.subOn : undefined} aria-current={!active ? "page" : undefined}>The timeline</Link>
        {SECTIONS.map((s) => <Link key={s.k} href={s.href} className={active === s.k ? k.subOn : undefined} aria-current={active === s.k ? "page" : undefined}>{s.n}</Link>)}
      </SubNavScroll>
    </nav>
  );
}

/** Home > Knowledge & research > Timeline of Now > [section] > [entity] */
export function crumbs(name: string, path: string, parent?: { name: string; path: string }) {
  const trail = [
    { name: "Home", item: `${SITE}/` },
    { name: "Knowledge & research", item: `${SITE}/knowledge` },
    { name: "Timeline of Now", item: `${SITE}${TIMELINE}` },
    ...(parent ? [{ name: parent.name, item: `${SITE}${parent.path}` }] : []),
    { name, item: `${SITE}${path}` },
  ];
  return { "@type": "BreadcrumbList", itemListElement: trail.map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })) };
}

export default function SubShell({ active, kicker, title, lead, jsonLd, children, index }: {
  active: SectionKey; kicker: string; title: ReactNode; lead: ReactNode; jsonLd: object; children: ReactNode;
  /** quick jump chips under the hero */
  index?: { href: string; n: string; c?: string; count?: number }[];
}) {
  const name = SECTIONS.find((s) => s.k === active)!.n;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />
      <header className={`${k.nightHero} ${k.subHero} ${sn.hero}`}>
        <div className="wrap">
          <nav className={k.crumbsL} aria-label="Breadcrumb">
            <Link href="/knowledge">Knowledge &amp; research</Link> <span aria-hidden="true">/</span> <Link href={TIMELINE}>Timeline of Now</Link> <span aria-hidden="true">/</span> <span>{name}</span>
          </nav>
          <p className={k.kicker}>{kicker}</p>
          <h1>{title}</h1>
          <p className={k.leadL}>{lead}</p>
        </div>
      </header>
      <SectionNav active={active} />
      {index?.length ? (
        <nav className={`${k.chipIndex} ${sn.chips}`} aria-label="On this page">
          <div className="wrap">{index.map((x) => <a key={x.href} href={x.href}>{x.c ? <i style={{ background: x.c }} /> : null}{x.n}{x.count != null ? <small>{x.count}</small> : null}</a>)}</div>
        </nav>
      ) : null}
      <main className={k.subMain}>{children}<Closing /></main>
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { LANES, LIVES, PLACES, UPDATED, livesAt } from "@/lib/knowledge/sages";
import { SITES, PRACTICE_INFO } from "@/lib/knowledge/now";
import { TEXTS } from "@/lib/knowledge/texts";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import k from "./knowledge.module.css";
import sn from "./timeline-of-now/subnav.module.css";

const SITE = "https://www.luxorrising.com";
const DESCRIPTION =
  "Interactive research by Luxor Rising: the saints, sages and mystics of five thousand years, the temples that keep their memory and the practices they taught, all connected in one atlas.";

export const metadata: Metadata = knowledgeMeta({
  title: "Knowledge & research: sages, temples and texts",
  description: "Research by Luxor Rising: saints, sages and teachers of five thousand years, the temples that keep their memory, their practices and sacred texts, in one atlas.",
  path: "/knowledge",
  ogTitle: "Knowledge & research",
});

export default function KnowledgePage() {
  const places = Object.keys(PLACES).filter((id) => livesAt(id).length).length;
  const practices = Object.keys(PRACTICE_INFO).length;
  const temples = SITES.length;

  // one integrated app; each entry opens it on a different view
  const APPS: { href: string; status: string; title: string; live: boolean; text: string; go?: string }[] = [
    { href: "/knowledge/timeline-of-now", status: "Open now", title: "Timeline of Now", live: true,
      text: `A timeline of ${LIVES.length} saints, sages and mystics across ${LANES.length} traditions, with their temples, schools and practices, from the first temples to today.` },
    { href: "/knowledge/timeline-of-now/temples", status: "In the timeline", title: "Temples and sacred sites", live: true,
      text: `Sacred buildings in the order they were built, from Saqqara and Karnak onwards, each linked to the lives that prayed there. ${temples} places are mapped.` },
    { href: "/knowledge/timeline-of-now/practices", status: "In the timeline", title: "What do you want to resolve?", live: true,
      text: `Meditation and prayer by the problem you come with: how the traditions work with a restless mind, grief or fear, and ${practices} practices with their teachers. Not treatment.` },
    { href: "/knowledge/timeline-of-now#map", status: "In the timeline", title: "Map of the sacred world", live: true,
      text: `${places} places that keep a life's memory, on one world map, and the ones in Egypt you can visit with us.` },
    { href: "/knowledge/timeline-of-now/texts", status: "In the timeline", title: "Sacred texts", live: true, go: "Read the texts →",
      text: `${TEXTS.length} writings, from the Pyramid Texts onwards: where each took shape, who it shaped, and passages from translations free to share.` },
    { href: "/insiders-guide", status: "Guides", title: "Insider's Guide", live: true, go: "Read the guides →",
      text: "Practical guides to Luxor written by the people who live here: the temples, the timing, and how to plan your days." },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Knowledge & research", item: `${SITE}/knowledge` },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE}/knowledge#page`,
        name: "Knowledge & research",
        description: DESCRIPTION,
        url: `${SITE}/knowledge`,
        inLanguage: "en",
        dateModified: UPDATED,
        isPartOf: { "@id": `${SITE}/#website` },
        publisher: { "@id": `${SITE}/#org` },
        hasPart: [
          { "@type": "CollectionPage", name: "Timeline of Now", url: `${SITE}/knowledge/timeline-of-now` },
          { "@type": "CollectionPage", name: "Sacred texts", url: `${SITE}/knowledge/timeline-of-now/texts` },
          { "@type": "CollectionPage", name: "Insider's Guide", url: `${SITE}/insiders-guide` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />

      <header className={`${k.nightHero} ${k.subHero} ${sn.hero}`}>
        <div className="wrap">
          <p className={k.kicker}>Knowledge &amp; research</p>
          <h1>The people, temples and practices <em>behind sacred places</em></h1>
          <p className={k.leadL}>
            Interactive studies by Luxor Rising, open to everyone. They start with the saints and sages of five thousand years, and connect each life to the temples that keep its memory and the practices it taught.
          </p>
        </div>
      </header>

      <main>
        <section className={k.appsSec}>
          <div className="wrap">
            <div className={k.apps}>
              {APPS.map((a) =>
                a.live ? (
                  <Link key={a.title} href={a.href} className={`${k.app} ${k.appLive}`}>
                    <span className={k.appArt} aria-hidden="true">
                      {LANES.map((l, i) => (
                        <i key={l.k} style={{ background: l.c, top: `${10 + i * 6}%`, left: `${(i * 37) % 60}%`, width: `${18 + ((i * 23) % 30)}%` }} />
                      ))}
                      <b />
                    </span>
                    <span className={k.appBody}>
                      <span className={k.status}>{a.status}</span>
                      <h2 className="display">{a.title}</h2>
                      <p>{a.text}</p>
                      <span className={k.appGo}>{a.go ?? "Open the timeline →"}</span>
                    </span>
                  </Link>
                ) : (
                  <Link key={a.title} href={a.href} className={k.app}>
                    <span className={k.appBody}>
                      <span className={`${k.status} ${k.soon}`}>{a.status}</span>
                      <h2 className="display">{a.title}</h2>
                      <p>{a.text}</p>
                      <span className={k.appGo}>See what is mapped so far →</span>
                    </span>
                  </Link>
                )
              )}
            </div>
          </div>
        </section>

        <section className={k.connect}>
          <div className="wrap">
            <span className="eyebrow">One connected atlas</span>
            <h2 className="display">Every app reads the <em>same map</em></h2>
            <p className={k.sectionLead}>
              A life belongs to a tradition, is remembered at places and temples, and taught practices. Open any one of them and the others follow: tap Karnak and you see who served there; tap the Jesus Prayer and it leads back to the Egyptian desert.
            </p>
            <ul className={k.nodes}>
              <li><b>{LIVES.length}</b><span>lives</span></li>
              <li><b>{LANES.length}</b><span>traditions</span></li>
              <li><b>{places}</b><span>places and temples</span></li>
              <li><b>{practices}</b><span>practices</span></li>
            </ul>
          </div>
        </section>

        <section className={k.sources}>
          <div className="wrap-narrow">
            <h2 className="display">From the Nile outwards</h2>
            <p>
              We live and work in Luxor, among temples that were places of learning for thousands of years. This research grows from the questions our guests ask on those days: who prayed here, what did they believe, and how does it connect to the rest of the world. For practical guidance on Luxor itself, read <Link href="/insiders-guide">the Insider&apos;s Guide</Link>; to walk the temples with us, <Link href="/concierge-day">design your day</Link>.
            </p>
            <p className={k.updated}>Updated <time dateTime={UPDATED}>24 December 2026</time></p>
          </div>
        </section>
      </main>

      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

import type { Metadata } from "next";
import { knowledgeMeta } from "@/lib/knowledge/seo";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import Faq from "@/components/Faq";
import { experienceHref } from "@/lib/public-slug";
import { LANES, PLACES, UPDATED, lifeDates, wikiUrl } from "@/lib/knowledge/sages";
import { SAGES, COUNTRIES, SHARED, byBirth } from "@/lib/knowledge/atlas";
import { IDEAS } from "@/lib/knowledge/ideas";
import { NOMINEES } from "@/lib/knowledge/nominations";
import { SITES, SCHOOLS, PRACTICE_INFO, TIMELINE, profileHref } from "@/lib/knowledge/now";
import { TEXTS } from "@/lib/knowledge/texts";
import Timeline from "./Timeline";
import { SectionNav } from "./SubShell";
import sn from "./subnav.module.css";
import Closing from "./Closing";
import k from "../knowledge.module.css";
import nh from "./now-hero.module.css";

const SITE = "https://www.luxorrising.com";
const PATH = TIMELINE;

const TITLE = "Timeline of Now: saints, sages and teachers, from the first temples to today";
const DESCRIPTION = `One interactive timeline of ${SAGES.length} saints, sages, prophets and mystics across ${LANES.length} traditions, with their temples, schools and practices: how each saw creation and life, their estimated impact, a world map, and a practice finder by what you want to resolve.`;

export const metadata: Metadata = knowledgeMeta({
  title: "Timeline of Now: saints, sages and teachers",
  description: `${SAGES.length} saints, sages and teachers across ${LANES.length} traditions on one interactive timeline, with their temples, schools, practices and sacred texts.`,
  path: PATH, ogTitle: TITLE,
});

const EGYPT_THREAD = ["imhotep", "amenhotep-son-of-hapu", "akhenaten", "moses", "virgin-mary", "jesus-of-nazareth", "mark-the-evangelist", "plotinus", "anthony-the-great", "pachomius", "hypatia", "dhul-nun-al-misri", "maimonides"];
const women = SAGES.filter((l) => l.f).length;

const FAQ = [
  { q: "What is the Timeline of Now?", a: "A timeline of saints, sages, prophets and teachers as their own traditions remember them, gathered around the life of Christ and reaching to the present, with the temples, schools and practices they left. Its interactive part, the Timeline of Christ, is dated in the common calendar, BC and AD, to scale. It is called the Timeline of Now because the same questions about creation and life are lived today." },
  { q: "Who is included?", a: "People a living tradition remembers as holy, awakened or wise: a saint, a prophet, a buddha, a sage. Their place here follows that memory; it is not our judgement between traditions. Each life is read through what it saw about creation and about life rather than through the names it gave to God." },
  { q: "How is impact estimated?", a: "Each life carries an estimated reach today, such as the number of people who belong to the faith, order or movement they began, labelled est. with its year and source. Five levels run from world-shaping to quiet light. Upvotes never change an estimate; they only show who moves people now." },
  { q: "What are the first ideas?", a: `${IDEAS.length} plain-language ideas about creation and life, such as one source, consciousness first, the divine within, a living ensouled world, love as the way, stillness and silence, and presence here and now. ${SHARED[0] ? `${SHARED[0].idea.n} appears in ${SHARED[0].lanes.length} of ${LANES.length} traditions.` : ""}` },
  { q: "Can the practices help with anxiety, grief or sleep?", a: "The practice finder shows how the contemplative traditions describe their practices and what they are for. It is not medical or psychological treatment; if you are struggling, speak to a doctor or therapist as well." },
  { q: "How do lamps, postcards and nominations work?", a: "Lighting a lamp is a vote for a life's impact today: one per person per life per day. Sending a life as a postcard from our buttons counts as three lamps, once a day. Anyone can nominate a new name; the names written most often glow brightest, and the published rules decide who joins. Platforms do not publish reliable share counts and those numbers can be bought, so we only count what happens here." },
  { q: "Who is included, and who is missing?", a: `${SAGES.length} lives, including the Virgin Mary and the apostles, ${women} women saints and sages, and healers and prophets of the Indigenous Americas. For every name here, countless others lived in silence and were never written down; the faint threads on the timeline are for them.` },
  { q: "Which of these lives passed through Egypt, and can I visit their places?", a: "Imhotep at Saqqara, Amenhotep son of Hapu at Thebes (today's Luxor), Akhenaten, the Holy Family, Mark in Alexandria, the Desert Fathers and Mothers, Pachomius near Dendera, Plotinus, Hypatia, Dhul-Nun of Akhmim and Maimonides in Cairo. Karnak, Deir el-Bahari and Medinet Habu can be part of a private day with us in Luxor." },
];

export default function TimelineOfNowPage() {
  const thread = EGYPT_THREAD.map((id) => SAGES.find((l) => l.id === id)).filter(Boolean) as typeof SAGES;
  const egyptVisits = Object.entries(PLACES).filter(([, p]) => p.country === "Egypt" && (p.exp || p.near));
  const practices = Object.entries(PRACTICE_INFO).sort((a, b) => (a[1].start ?? 9999) - (b[1].start ?? 9999));
  const temples = SITES.length || Object.values(PLACES).filter((p) => ["temple", "monastery", "shrine"].includes(p.kind)).length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Knowledge & research", item: `${SITE}/knowledge` },
          { "@type": "ListItem", position: 3, name: "Timeline of Now", item: `${SITE}${PATH}` },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE}${PATH}#page`,
        name: "Timeline of Now",
        alternateName: ["Timeline of saints and sages", "Timeline of Christ"],
        headline: TITLE,
        description: DESCRIPTION,
        url: `${SITE}${PATH}`,
        inLanguage: "en",
        dateModified: UPDATED,
        isPartOf: { "@id": `${SITE}/#website` },
        publisher: { "@id": `${SITE}/#org` },
        about: [
          { "@type": "Thing", name: "Mysticism", sameAs: wikiUrl("Mysticism") },
          { "@type": "Thing", name: "Spirituality", sameAs: wikiUrl("Spirituality") },
          { "@type": "Thing", name: "Meditation", sameAs: wikiUrl("Meditation") },
          { "@type": "Person", name: "Jesus", sameAs: wikiUrl("Jesus") },
        ],
        keywords: IDEAS.map((i) => i.n).join(", "),
        mainEntity: {
          "@type": "ItemList",
          name: "Saints, sages and mystics by year of birth",
          numberOfItems: SAGES.length,
          itemListOrder: "https://schema.org/ItemListOrderAscending",
          itemListElement: byBirth.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${profileHref(l.id)}`, name: l.n })),
        },
      },
      { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />

      <header className={`${k.nightHero} ${k.heroTight} ${sn.hero} ${nh.nowHero}`}>
        <div className="wrap">
          <nav className={k.crumbsL} aria-label="Breadcrumb">
            <Link href="/knowledge">Knowledge &amp; research</Link>
          </nav>
          <p className={k.kicker}>Saints, sages and teachers · 3000 BC to today</p>
          <h1>Timeline of <em>Now</em></h1>
          <p className={k.leadL}>
            Five thousand years of saints, sages and mystics, with their temples, schools and practices, on one timeline that reaches to today. Read them by what they saw about creation and about life, not by the names they gave it.
          </p>
          <ul className={k.factsL}>
            <li><Link href={`${PATH}/lives`}><b>{SAGES.length}</b> lives</Link></li>
            <li><Link href={`${PATH}/traditions`}><b>{LANES.length}</b> traditions</Link></li>
            <li><Link href={`${PATH}/temples`}><b>{temples}</b> temples and sites</Link></li>
            {SCHOOLS.length ? <li><Link href={`${PATH}/traditions`}><b>{SCHOOLS.length}</b> schools</Link></li> : null}
            <li><Link href={`${PATH}/practices`}><b>{practices.length}</b> practices</Link></li>
            <li><Link href={`${PATH}/texts`}><b>{TEXTS.length}</b> sacred texts</Link></li>
            <li><Link href={`${PATH}#map`}><b>{COUNTRIES.length}</b> countries</Link></li>
          </ul>
        </div>
      </header>

      <section className={k.timelineBand} aria-label="The timeline, interactive">
        <Timeline />
      </section>

      <SectionNav />
      <main>
        {/* explore: every section has its own page, so this page stays short */}
        <section className={k.exploreSec} aria-labelledby="explore-h">
          <div className="wrap">
            <span className="eyebrow">Explore</span>
            <h2 id="explore-h" className="display">Everything on the timeline, <em>one door at a time</em></h2>
            <div className={k.exploreGrid}>
              {[
                { href: `${PATH}/lives`, n: "Lives", count: SAGES.length, line: `Saints, prophets, sages and mystics by tradition, ${women} of them women. Each has a page on their story, outlook and impact.`, peek: ["jesus-of-nazareth", "siddhartha-gautama-the-buddha", "rumi", "teresa-of-avila"] },
                { href: `${PATH}/traditions`, n: "Traditions and schools", count: SCHOOLS.length, line: `${LANES.length} traditions and their schools, in the order they appear, with founders and followers today (est.).`, peek: [] },
                { href: `${PATH}/temples`, n: "Temples and sites", count: temples, line: "Where they prayed and are remembered: when each place was built, and whether it is still in worship.", peek: [] },
                { href: `${PATH}/practices`, n: "Practices", count: practices.length, line: "Meditation, prayer and contemplation, found by what you carry, each with how it is done and how it works.", peek: [] },
                { href: `${PATH}/consensus`, n: "Consensus", count: IDEAS.length, line: "What they agreed on: a playful picture of reality, ranked by how many teachers and traditions share each idea.", peek: [] },
                { href: `${PATH}/ideas`, n: "First ideas", count: IDEAS.length, line: "What they saw about creation and life, in plain words, and how many traditions share each idea.", peek: [] },
                { href: `${PATH}/vote`, n: "Impact and vote", count: NOMINEES.length, line: "Light a lamp for the lives that move you, send postcards, and nominate who else belongs here.", peek: [] },
              ].map((c) => (
                <Link key={c.href} href={c.href} className={k.exploreCard}>
                  <b>{c.count}</b>
                  <h3>{c.n}</h3>
                  <p>{c.line}</p>
                  {c.peek.length ? <small>{c.peek.map((id) => SAGES.find((x) => x.id === id)?.n).filter(Boolean).join(" · ")} …</small> : null}
                  <span>Open →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={k.silence} aria-labelledby="silence-h">
          <div className="wrap-narrow">
            <div className={k.silentLines} aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 96}%`, top: `${(i * 53) % 90}%`, width: `${8 + ((i * 17) % 22)}%` }} />)}</div>
            <h2 id="silence-h">For every name here, <em>countless lived in silence</em></h2>
            <p>
              Mothers, farmers, hermits, healers, prisoners and children: people whose clarity and kindness were never written down and never heard of beyond a village or a single room. No timeline can hold them. The faint threads on the timeline are for them.
            </p>
            <p className={k.quiet}>
              To stand where some of these lives stood: <Link href={experienceHref("reset-your-age")}>Reset Your Age</Link>, a private day among the temples of Luxor, or <Link href="/concierge-day">design your own day</Link>.
            </p>
          </div>
        </section>

        {/* the thread through Egypt, text only */}
        <section className={k.compactSec}>
          <div className="wrap">
            <span className="eyebrow">The thread through Egypt</span>
            <h2 className="display">Many of these lives passed through the <em>Nile valley</em></h2>
            <ol className={k.thread}>
              {thread.map((l) => (<li key={l.id}><Link href={profileHref(l.id)}><b>{l.n}</b><span>{lifeDates(l)}</span></Link></li>))}
            </ol>
            <p className={k.quiet}>
              Visit their places with us: {egyptVisits.map(([id, p], i) => (
                <span key={id}>{i ? " · " : ""}<Link href={experienceHref(p.exp ?? p.near!.exp)}>{p.exp ? p.n : `${p.near!.label} (near ${p.n})`}</Link></span>
              ))}
            </p>
          </div>
        </section>

        <section className={k.faqSec}>
          <div className="wrap-narrow">
            <span className="eyebrow">Questions</span>
            <h2 className="display">About the <em>Timeline of Now</em></h2>
            <Faq items={FAQ} />
          </div>
        </section>

        <section className={k.sources}>
          <div className="wrap-narrow">
            <h2 className="display">Method and sources</h2>
            <p>
              Dates and summaries follow standard reference works; where scholars disagree, dates are shown as uncertain and the text says so. Outlooks are paraphrased in plain words. Impact estimates and adherent numbers are labelled est., with their year and source on each profile (for faiths, mainly the{" "}
              <a href="https://www.pewresearch.org/religion/" target="_blank" rel="noopener">Pew Research Center</a>). Ideas are checked against the{" "}
              <a href="https://plato.stanford.edu/" target="_blank" rel="noopener">Stanford Encyclopedia of Philosophy</a> and{" "}
              <a href="https://www.britannica.com/" target="_blank" rel="noopener">Encyclopaedia Britannica</a>. Portraits come from <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons</a> under free licences, credited on each life; the map uses <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.
            </p>
            <p className={k.updated}>Updated <time dateTime={UPDATED}>24 December 2026</time> · Part of <Link href="/knowledge">Knowledge &amp; research</Link>, beside the <Link href="/insiders-guide">Insider&apos;s Guide</Link></p>
          </div>
        </section>
        <Closing />
      </main>

      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

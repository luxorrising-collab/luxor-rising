import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { PROPERTY_BASE } from "@/lib/dev-property";
import { PLACES, PROJECT, SHORTLIST_NOTE } from "@/lib/dev-property-content";
import ProjectShow, { PROJECT_PICK } from "../ProjectShow";
import { AddToViewing, ViewingBar } from "../ViewingUI";
import Disclaimer from "../Disclaimer";
import s from "../property.module.css";

// Our own project, one page. Concept visualisations are labelled
// as AI everywhere; plans and terms are placeholders until the project is real.
const SITE = "https://www.luxorrising.com";
const url = `${PROPERTY_BASE}/${PROJECT.slug}`;

export const metadata: Metadata = {
  title: `${PROJECT.name}: New Homes by the Nile in Luxor`,
  description: `New homes with roof terraces by the Nile in Luxor, Egypt. Locally owned and built, terms open to talk. Concept visualisations; project in planning.`,
  alternates: { canonical: url },
  robots: { index: false, follow: false },
};

const FAQ: [string, string][] = [
  ["Where is it?", "By the Nile in Luxor, Egypt, among palm groves with a view of the Theban hills. We share the exact plot with people who enquire."],
  ["Can a foreigner buy a home here?", "Yes. Foreigners may own up to two homes in Egypt, on land that is not farmland. You pay in euros from abroad through a licensed bank, and an independent lawyer you choose checks the land type, title and building permit before you pay anything."],
  ["Can I sell it later?", "Yes, but Luxor follows Egypt's general rules: a foreign owner may not resell within five years unless the authorities grant an exemption (the Red Sea tourist areas are exempt from this; Luxor is not). Resale in Luxor also takes longer than on the coast, because fewer foreigners buy here."],
  ["Is this an investment?", "We see it as a home to use and let, not a quick profit. Luxor has no reliable price series, holiday lets fill about a third of nights, and we are not analysts or advisers. If you want to rent it out, plan income cautiously."],
  ["How much does a home cost?", "Price is on enquiry and open to talk, together with the payment plan, finishes and hand-over date. Tell us your budget and what matters to you, and we will shape an offer around it."],
  ["Can I rent it out when I am away?", "Yes, if you want to. Our Luxor team can let and look after the home. Measured data for Luxor holiday homes shows about 31 % of nights booked (AirROI, 12 months to Oct 2026), so we plan income cautiously."],
  ["Are these photos?", "No. The pictures are concept visualisations made with AI to show the idea. The project is in planning; design, sizes and terms will change."],
  ["How do I see it?", "Add it to your viewing list and book a viewing trip. If you buy, the price of the trip comes off the purchase."],
];

export default function ProjectPage() {
  const luxor = PLACES.find((p) => p.id === "luxor")!;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ApartmentComplex",
        "@id": SITE + url,
        name: PROJECT.name,
        description: PROJECT.line,
        url: SITE + url,
        image: PROJECT.shots.map((x) => SITE + x.file),
        address: { "@type": "PostalAddress", addressLocality: "Luxor", addressRegion: "Luxor Governorate", addressCountry: "EG" },
        numberOfAccommodationUnits: 12,
        amenityFeature: ["Shared pool", "Private roof terraces", "Garden"].map((n) => ({ "@type": "LocationFeatureSpecification", name: n, value: true })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Property for sale in Hurghada & Luxor", item: SITE + PROPERTY_BASE },
          { "@type": "ListItem", position: 2, name: PROJECT.name, item: SITE + url },
        ],
      },
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };

  return (
    <>
      <JsonLd data={ld} />
      <Nav ctaHref={`${PROPERTY_BASE}/viewing-trip`} ctaLabel="Plan a viewing trip" />
      <div className={s.page}>
        <section className={s.pjHero} style={{ backgroundImage: `linear-gradient(0deg, rgba(18,13,8,.88), rgba(18,13,8,.55) 55%, rgba(18,13,8,.3)), url('${PROJECT.shots[0].file}')` }}>
          <div className={s.pjHeroIn}>
            <nav className={s.crumbs} aria-label="Breadcrumb"><Link href={PROPERTY_BASE}>Property for sale in Hurghada &amp; Luxor</Link> <span>›</span> <span aria-current="page">{PROJECT.name}</span></nav>
            <p className="eyebrow">{PROJECT.tag}</p>
            <h1 className="display">{PROJECT.name}: new homes for sale by the Nile in Luxor, Egypt</h1>
            <p className={s.pjHeroLine}>{PROJECT.line} {PROJECT.status}; terms open to talk.</p>
            <p className={s.pjNameNote}>{PROJECT.nameNote}</p>
            <div className={s.pjCta}>
              <AddToViewing pick={PROJECT_PICK} size="lg" />
              <a className={s.heroTextLink} href="#deal">What we offer ↓</a>
            </div>
            <span className={s.pjAi}>Concept visualisation · AI</span>
          </div>
        </section>

        <section className={s.fs}>
          <ProjectShow compact />
        </section>

        <section className={s.why} id="deal">
          <div className={s.secHead}>
            <p className={s.eyebrow}>The deal</p>
            <h2 className={s.h2}>Owned locally, shaped around you</h2>
            <p className={s.secLede}>Send us an enquiry with what you need. Price, payment plan, finishes and timing are all open to talk.</p>
          </div>
          <div className={s.pjPerkGrid}>
            {PROJECT.perks.map((p) => (
              <div key={p.t} className={s.panel}><h3 className={s.whyT}>{p.t}</h3><p>{p.d}</p></div>
            ))}
          </div>
        </section>

        <section className={s.inv}>
          <div className={s.invGrid}>
            <div className={s.panel}>
              <h2 className={s.panelT}>How it would be built</h2>
              <div className={s.pjBuildPic} style={{ backgroundImage: "url('/dev-property/project/construction.jpg')" }}><span className={s.pjAi}>Concept visualisation · AI</span></div>
              <ol className={s.pjStages}>
                {PROJECT.stages.map((x, i) => (
                  <li key={x.t}><b>{String(i + 1).padStart(2, "0")} · {x.t}</b><span>{x.d}</span></li>
                ))}
              </ol>
            </div>
            <div className={s.panel}>
              <h2 className={s.panelT}>A 2-bed apartment</h2>
              <div className={s.pjBuildPic} style={{ backgroundImage: "url('/dev-property/project/plan.jpg')" }}><span className={s.pjAi}>Concept visualisation · AI</span></div>
              <p>Two bedrooms and two bathrooms, a vaulted living room, a balcony and a private roof terrace. Garden villas add a third bedroom and a plunge pool.</p>
              <h2 className={`${s.panelT} ${s.mtS}`}>Why Luxor</h2>
              <p>{luxor.story}</p>
              <ul className={s.whyNums}>
                {luxor.numbers.map((n) => <li key={n.text}><b>{n.big}</b><a href={n.url} target="_blank" rel="noopener noreferrer nofollow">{n.text} ↗</a></li>)}
              </ul>
              <p className={s.whyWatch}><b>Worth knowing:</b> {luxor.watch}</p>
            </div>
          </div>
        </section>

        <div className={s.discWrap}><Disclaimer /></div>
        <section className={s.faqSec}>
          <div className={s.secHead}>
            <p className={s.eyebrow}>Straight answers</p>
            <h2 className={s.h2}>Buying a home in Luxor, Egypt</h2>
          </div>
          <div className={`${s.faq} ${s.faqWide}`}>
            {FAQ.map(([q, a]) => (
              <details key={q} open><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
          <p className={`${s.note} ${s.pjFoot}`}>{PROJECT.label} {SHORTLIST_NOTE}</p>
        </section>
        <ViewingBar />
      </div>
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

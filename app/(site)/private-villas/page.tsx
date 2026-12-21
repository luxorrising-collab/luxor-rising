import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import Reveal from "@/components/Reveal";
import EnquiryForm from "@/components/EnquiryForm";
import GalleryMosaic from "@/components/GalleryMosaic";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import PhotoCredits from "@/components/PhotoCredits";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { mixIn, REAL } from "@/lib/real-clips";
import styles from "./VillasPage.module.css";

// Our own Luxor roof-terrace clips (REAL_VILLAS opens with a coast rooftop; this page is Luxor and Aswan).
const CLIPS = [REAL.terraceSunrise, REAL.nightTerrace, REAL.rooftopSunset, REAL.dawnBalloons];

// Premium Villa Selection: a stay arranged by your concierge, on request. Not
// part of any day's price or tier: the guest confirms and pays the host
// directly. The copy lives here (not in the old `privateVillasPage` Keystatic
// singleton) because the page was rewritten.
//
// Photos: the owner's own (terraces, pools, rooms, the Luxor night) and a few
// open-licence Wikimedia Commons photos of Luxor and Aswan, prefixed `place-`
// and captioned only as places — credits in docs/image-credits/private-villas.md.
// The new photos are pre-sized (≤1600 px) and served `unoptimized` so they add
// no /_next/image transformations (see the Vercel image quota note).

const DESIGN_HREF = "/concierge-day#design";
const HERO = "/images/villas/place-luxor-nile-sunset.jpg";

const TITLE = "Premium Villa Selection — Private Villas & Apartments in Luxor, Arranged by Your Concierge";
const DESCRIPTION =
  "A private villa or a European-standard apartment in Luxor, arranged by your concierge from our trusted local partners, chosen by guest reviews and by what is available for your dates. You confirm and pay the host directly, at our partner rate.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/private-villas" },
  openGraph: {
    type: "website",
    siteName: "Luxor Rising",
    title: "Premium Villa Selection — Luxor Rising",
    description: DESCRIPTION,
    images: [{ url: HERO, width: 1600, height: 1067, alt: "The Nile at Luxor at sunset" }],
  },
};

const TRUST = [
  "Arranged by your concierge",
  "Private villa or European-standard apartment",
  "Chosen by guest reviews and availability",
  "At our partner rate, confirmed directly",
];

/** How we choose — the scannable grid. */
const CRITERIA = [
  {
    icon: "✦",
    title: "Atmosphere",
    text: "How it feels to walk in, sit down and stay. Light, calm, the sound of the place.",
  },
  {
    icon: "◆",
    title: "High standard",
    text: "Clean, modern, well kept. Good beds, real showers, air-conditioning that works.",
  },
  {
    icon: "❖",
    title: "Service",
    text: "A host who answers, knows the house and sorts things the same day.",
  },
  {
    icon: "◴",
    title: "The view",
    text: "The river, the fields, the Theban hills. Something worth waking up for.",
  },
  {
    icon: "⌖",
    title: "Location",
    text: "Close to where your day begins, safe to walk, quiet at night.",
  },
  {
    icon: "▢",
    title: "Space",
    text: "Room to breathe: a terrace, a garden or a roof that becomes your living room.",
  },
  {
    icon: "☼",
    title: "The feel of the place",
    text: "Character you remember — local craft, colour and a sense of where you are.",
  },
];

const KINDS = [
  {
    eyebrow: "A private villa",
    title: "Your own garden, your own pool, your own pace.",
    text: "A house for you alone — a terrace or a garden, sometimes a pool, and nobody else's footsteps. Kept by a host we know by name.",
    image: "/images/private-villa-pool.jpg",
    alt: "A private villa pool with painted walls, Luxor",
    caption: "A villa pool, painted in the old way",
    points: ["Private terrace, garden or pool", "A host nearby who answers", "Room for a family or a few friends"],
  },
  {
    eyebrow: "A private apartment",
    title: "European standard, in the middle of real Luxor.",
    text: "Bright, modern rooms, a proper kitchen and a terrace with a view — familiar comfort, a short walk from the river and the everyday life of the town.",
    image: "/images/villas/luxor-nile-terrace.jpg",
    alt: "A private terrace with loungers over palm fields and the Nile, Luxor",
    caption: "A terrace over the fields and the Nile",
    points: ["Modern interiors, proper kitchen", "Air-conditioning and Wi-Fi", "Walk to cafés, the souq and the river"],
  },
];

/** What the concierge takes care of around the stay. */
const CARE = [
  {
    title: "Hand-picked for your dates",
    text: "Two or three places from our trusted partners, chosen by guest reviews and by what is available for your dates. Never a random listing.",
  },
  {
    title: "Our partner rate",
    text: "You confirm and pay the host directly, at the rate we've agreed with them as their partners.",
  },
  {
    title: "An introduction to your host",
    text: "Our friends, our contacts. We introduce you to your host, so you arrive somewhere you're expected.",
  },
  {
    title: "Your concierge, a message away",
    text: "From your arrival to your last evening: help with transfers, a drive or a walk through town, anything you need — so you always feel at ease.",
  },
];

const STEPS = [
  {
    title: "Tell us your dates",
    text: "When you're coming, who's with you and how you like to stay — a sentence is enough.",
  },
  {
    title: "We propose 2–3 places",
    text: "Hand-picked for atmosphere, standard, service, view, location, space and the feel of the place — with real photos and honest notes.",
  },
  {
    title: "You confirm with the host",
    text: "Choose the one that feels right, then confirm and pay the host directly at our partner rate.",
  },
  {
    title: "We look after you there",
    text: "Your concierge takes care of your arrival, transfers and anything you need until your last evening.",
  },
];

const GALLERY = [
  { image: "/images/villas/place-aswan-felucca-last-light.jpg", caption: "Aswan, a felucca at last light" },
  { image: "/images/villas/nile-fields-sunset.jpg", caption: "Luxor, the fields and the Nile at dusk" },
  { image: "/images/villas/place-aswan-nubian-domes.jpg", caption: "Aswan, the Nubian village" },
  { image: "/images/villas/pool-aerial.jpg", caption: "A pool to yourselves" },
  { image: "/images/villas/place-aswan-nile-cataract.jpg", caption: "Aswan, the Nile at the cataract" },
  { image: "/images/villas/terrace-fruit.jpg", caption: "Breakfast on the terrace" },
  { image: "/images/villas/place-aswan-nubian-blue-window.jpg", caption: "Nubian blue, near Aswan" },
  { image: "/images/villas/bedroom.jpg", caption: "Rooms made for sleeping in" },
  { image: "/images/villas/place-aswan-mosque-feluccas.jpg", caption: "Aswan, feluccas at sunset" },
  { image: "/images/villas/poolside-breakfast.jpg", caption: "Poolside, first thing" },
  { image: "/images/villas/place-aswan-elephantine-palms.jpg", caption: "Aswan, palms on Elephantine" },
  { image: "/images/villas/living-room.jpg", caption: "A living room, not a hotel room" },
  { image: "/images/villas/luxor-night-rooftop.jpg", caption: "Luxor after dark, from the roof" },
];

const FAQ_ITEMS = [
  {
    q: "How does the Premium Villa Selection work?",
    a: "Tell us your dates and how you like to stay. Your concierge proposes two or three places from our trusted local partners, chosen by guest reviews and by what is available for your dates. You confirm and pay the host directly at our partner rate, and your concierge is a message away from your arrival to your last evening.",
  },
  {
    q: "Do you sell the stay?",
    a: "No. The stay is booked and paid directly with the host, at our partner rate, and the host is responsible for it. What we add is the choosing and the arranging. It is never part of the price of a day with us.",
  },
  {
    q: "Which villa or apartment will I stay in?",
    a: "We don't promise a specific place in advance. For your dates we propose places from our partners, chosen by guest reviews and by what is available for your dates, with real photos, and you choose before anything is fixed.",
  },
  {
    q: "How do you choose the places?",
    a: "Not by photos alone. We look at the atmosphere, the standard, the service, the view, the location, the space and the feel of the place. Every place should have its genius loci — its own spirit — and our partners are people we know personally.",
  },
  {
    q: "Do I need to book a day with you?",
    a: "No. Send us your dates and we'll propose places. If you also book a day with us, your concierge collects you from wherever you stay.",
  },
  {
    q: "Can I walk around on my own?",
    a: "Of course. Luxor is a town to explore on foot. Your concierge is always a message away to drive you, show you around and make sure you feel safe.",
  },
  {
    q: "Can I stay longer?",
    a: "Yes. Tell us your dates and we'll ask the host about extra nights, or propose another place we'd stay in ourselves.",
  },
];

export default function PrivateVillasPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <Nav scrollAware={false} ctaHref={DESIGN_HREF} ctaLabel="Design your day" />

      {/* HERO */}
      <header className={styles.hero}>
        <div className={styles.heroBg}>
          <Image src={HERO} alt="" fill priority unoptimized sizes="100vw" />
        </div>
        <div className={styles.heroScrim} />
        <Reveal className={`wrap ${styles.heroIn}`}>
          <span className="eyebrow">Premium Villa Selection</span>
          <h1 className="display">
            Where you stay
            <br />
            is part of the day.
          </h1>
          <p className={`lead ${styles.heroLead}`}>
            A private villa or a European-standard apartment, arranged by your concierge from our trusted local
            partners, chosen by guest reviews and by what is available for your dates. You confirm and pay the host directly, at our partner rate.
          </p>
          <div className={styles.rule} />
          <div className={styles.ctaRow}>
            <Link href="#request" className="btn btn-primary btn-lg">
              Find my stay →
            </Link>
            <Link href={DESIGN_HREF} className="btn btn-ghost btn-lg">
              Design your day
            </Link>
          </div>
        </Reveal>
        <span className={styles.heroCaption}>Luxor, the Nile at sunset</span>
      </header>

      {/* TRUST */}
      <div className={styles.trust}>
        <ul className={`wrap ${styles.trustIn}`}>
          {TRUST.map((item) => (
            <li className={styles.trustItem} key={item}>
              <span className={styles.tdot} aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* NOT JUST A FEEL — how we choose */}
      <section className={styles.intro}>
        <div className="wrap">
          <div className={`center ${styles.introHead}`}>
            <span className="eyebrow">How we choose</span>
            <h2 className="display">A detailed selection, not just a feel.</h2>
            <p className="lead">
              Anyone can choose a place from its photos. We choose the way we would for our own family — we look at
              the atmosphere and the standard, the service and the view, where it sits and how much room it gives
              you. And every place should have its genius loci: a spirit of its own you feel the moment you arrive.
            </p>
          </div>
          <Reveal className={styles.criteria}>
            {CRITERIA.map((c) => (
              <div className={styles.criterion} key={c.title}>
                <div className={styles.critIcon} aria-hidden>
                  {c.icon}
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            ))}
            <div className={`${styles.criterion} ${styles.critQuote}`}>
              <span className={styles.quoteMark} aria-hidden>
                “
              </span>
              <p>Every place should have its genius loci.</p>
              <span className={styles.quoteSub}>Then it&apos;s on our list.</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* VILLA OR APARTMENT */}
      <section>
        <div className="wrap">
          <div className={`center ${styles.sectionHead}`}>
            <span className="eyebrow">Two ways to stay</span>
            <h2 className="display">A private villa, or a private apartment.</h2>
          </div>
          {KINDS.map((k, i) => (
            <Reveal className={`${styles.place} ${i % 2 === 1 ? styles.rev : ""}`} key={k.title}>
              <figure className={styles.placeMedia}>
                <Image src={k.image} alt={k.alt} fill unoptimized sizes="(max-width: 900px) 100vw, 50vw" />
                <figcaption className={styles.mediaCaption}>{k.caption}</figcaption>
              </figure>
              <div className={styles.placeBody}>
                <span className="eyebrow">{k.eyebrow}</span>
                <h3>{k.title}</h3>
                <p>{k.text}</p>
                <ul className={styles.placePoints}>
                  {k.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
          <p className={styles.kindNote}>
            Which one depends on your dates, your group, guest reviews and what is available when you travel. We
            never promise a specific house in advance — your concierge proposes, you choose.
          </p>
        </div>
      </section>

      {/* GENIUS LOCI BAND */}
      <section className={styles.retreat}>
        <Image src="/images/villas/luxor-night-hills.jpg" alt="" fill unoptimized sizes="100vw" />
        <div className={styles.retreatScrim} />
        <Reveal className={`wrap ${styles.retreatIn}`}>
          <span className="eyebrow">Genius loci</span>
          <h2 className="display">The spirit of a place is what you take home.</h2>
          <p>
            The Theban hills lit above the palms at night. The call to prayer drifting over the roofs at dusk. Tea on
            the terrace while the river turns gold. We choose places you&apos;ll remember for how they felt — not only
            for what they had.
          </p>
        </Reveal>
        <span className={styles.heroCaption}>Luxor after dark, from a roof terrace</span>
      </section>

      {/* ARRANGED BY YOUR CONCIERGE */}
      <section className={styles.included}>
        <div className="wrap">
          <div className={`center ${styles.sectionHead}`}>
            <span className="eyebrow">Arranged by your concierge</span>
            <h2 className="display">Your stay, arranged by your concierge.</h2>
            <p className={styles.keyLine}>
              A private villa or a European-standard apartment from our trusted local partners, chosen by guest reviews and by what is available for your dates. You
              confirm and pay it directly with the host, at our partner rate; we do the choosing and the arranging.
            </p>
          </div>
          <Reveal className={styles.incGrid}>
            {CARE.map((x, i) => (
              <div className={styles.incItem} key={x.title}>
                <span className={styles.incNum}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ background: "var(--color-paper)" }}>
        <Reveal className="wrap center">
          <span className="eyebrow">How it works</span>
          <h2 className="display">Four steps, one concierge.</h2>
          <div className={styles.steps4}>
            {STEPS.map((s, i) => (
              <div className="s3" key={s.title}>
                <div className="num">{String(i + 1).padStart(2, "0")}</div>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* GALLERY */}
      <section>
        <div className={`wrap center ${styles.sectionHead}`}>
          <span className="eyebrow">Luxor and Aswan</span>
          <h2 className="display">The feel of the places we choose from.</h2>
          <p className={styles.galleryNote}>
            Terraces, pools and rooms from our partners&apos; places, and the river towns around them.
          </p>
        </div>
        <div className="wrap">
          <GalleryMosaic items={mixIn(GALLERY, CLIPS)} initial={8} />
        </div>
      </section>

      {/* FAQ */}
      <section style={{ background: "var(--color-paper)", borderTop: "1px solid var(--color-cream-deep)" }}>
        <div className="wrap">
          <div className="center">
            <span className="eyebrow">Questions</span>
            <h2 className="display">About your stay</h2>
          </div>
          <Faq items={FAQ_ITEMS} />
        </div>
      </section>

      {/* REQUEST FORM — step one: dates and how you like to stay */}
      <section id="request">
        <Reveal className={`wrap ${styles.split}`}>
          <div>
            <span className="eyebrow">Step one</span>
            <h2 className="display" style={{ margin: ".3rem 0 1rem" }}>
              Tell us your dates and how you like to stay.
            </h2>
            <p style={{ color: "var(--color-muted)" }}>
              When you&apos;re coming, who&apos;s with you, villa or apartment, a pool or a view of the river. Your
              concierge comes back with two or three hand-picked places, real photos and honest notes — you confirm
              and pay the host directly at our partner rate.
            </p>
          </div>
          <EnquiryForm
            note="We reply within 24 hours. No spam, no selling your details. By sending you agree to our privacy policy."
            topic="private-villas"
          />
        </Reveal>
      </section>

      {/* CLOSER */}
      <section className={styles.closer}>
        <Reveal className="wrap-narrow">
          <span className="eyebrow">Our hospitality</span>
          <h2 className="display">Come for the day. Stay somewhere that feels like Luxor.</h2>
          <p className="lead" style={{ marginTop: ".8rem" }}>
            Tell us your dates, and your concierge arranges the place to stay — with the host&apos;s name attached.
          </p>
          <div className={styles.ctaRow} style={{ marginTop: "1.8rem" }}>
            <Link href="#request" className="btn btn-primary btn-lg">
              Find my stay →
            </Link>
            <Link href={DESIGN_HREF} className="btn btn-line btn-lg">
              Design your day
            </Link>
          </div>
        </Reveal>
      </section>

      <div className="wrap">
        <PhotoCredits slug="private-villas" />
      </div>

      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

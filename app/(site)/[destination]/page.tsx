import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import JsonLd from "@/components/JsonLd";
import DestinationTemplate from "@/components/DestinationTemplate";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { reader } from "@/lib/keystatic-reader";
import { getSocialProof } from "@/lib/social-proof";
import { DESTINATION_GUIDE } from "@/lib/destination-guide";

const SITE = "https://www.luxorrising.com";

async function getEntry(slug: string) {
  const entry = await reader.collections.destinations.read(slug, { resolveLinkedFiles: true });
  if (!entry || !entry.isActive) return null;
  return entry;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ destination: string }>;
}): Promise<Metadata> {
  const { destination } = await params;
  const entry = await getEntry(destination);
  if (!entry) return {};
  const title = entry.metaTitle || entry.heroTitle;
  const description = entry.metaDescription || entry.heroSubtitle;
  return {
    title,
    description,
    alternates: { canonical: `/${destination}` },
    openGraph: {
      type: "website",
      siteName: "Luxor Rising",
      title,
      description,
      images: entry.heroImage ? [entry.heroImage] : undefined,
      url: `/${destination}`,
    },
  };
}

export default async function DestinationPage({
  params,
}: {
  params: Promise<{ destination: string }>;
}) {
  const { destination } = await params;
  const [entry, socialProof] = await Promise.all([getEntry(destination), getSocialProof()]);
  if (!entry) notFound();

  const data = {
    heroEyebrow: entry.heroEyebrow,
    heroTitle: entry.heroTitle,
    heroSubtitle: entry.heroSubtitle,
    heroImage: entry.heroImage ?? "",
    heroTrustLine: socialProof,
    primaryCtaLabel: entry.primaryCtaLabel,
    primaryCtaHref: entry.primaryCtaHref,
    secondaryCtaLabel: entry.secondaryCtaLabel,
    secondaryCtaHref: entry.secondaryCtaHref,
    trustItems: [...entry.trustItems],
    showFeature: entry.showFeature,
    featureEyebrow: entry.featureEyebrow,
    featureTitle: entry.featureTitle,
    featureBody: entry.featureBody,
    featureImage: entry.featureImage ?? "",
    featurePriceValue: entry.featurePriceValue,
    featurePriceNote: entry.featurePriceNote,
    featureCtaLabel: entry.featureCtaLabel,
    featureCtaHref: entry.featureCtaHref,
    experiencesEyebrow: entry.experiencesEyebrow,
    experiencesTitle: entry.experiencesTitle,
    experiencesLead: entry.experiencesLead,
    experiences: entry.experiences.map((e) => ({
      image: e.image ?? "",
      meta: e.meta,
      title: e.title,
      hook: e.hook,
      badge: e.badge,
      priceLabel: e.priceLabel,
      priceValue: e.priceValue,
      priceNote: e.priceNote,
      ctaLabel: e.ctaLabel,
      href: e.href,
    })),
    guideEyebrow: entry.guideEyebrow,
    guideTitle: entry.guideTitle,
    guideIntro: entry.guideIntro,
    guideSections: entry.guideSections.map((s) => ({ heading: s.heading, body: s.body })),
    guideLinkLabel: entry.guideLinkLabel,
    guideLinkHref: entry.guideLinkHref,
    faqTitle: entry.faqTitle,
    faq: entry.faq.map((f) => ({ question: f.question, answer: f.answer })),
    closerEyebrow: entry.closerEyebrow,
    closerTitle: entry.closerTitle,
    closerText: entry.closerText,
    closerCtaLabel: entry.closerCtaLabel,
    closerCtaHref: entry.closerCtaHref,
    closerSecondaryLabel: entry.closerSecondaryLabel,
    closerSecondaryHref: entry.closerSecondaryHref,
  };

  const guide = DESTINATION_GUIDE[destination];
  const url = `${SITE}/${destination}`;
  const placeName = guide?.name ?? entry.heroTitle;
  // The FAQ on the page (Keystatic answers first, then the area guide) is
  // what the FAQPage describes, word for word.
  const faq = [...data.faq, ...(guide?.faq ?? [])];
  const JSON_LD = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["TouristDestination", "City"],
        "@id": `${url}#place`,
        name: placeName,
        description: guide?.summary ?? entry.heroSubtitle,
        url,
        image: entry.heroImage ? `${SITE}${entry.heroImage}` : undefined,
        ...(guide
          ? {
              geo: { "@type": "GeoCoordinates", latitude: guide.geo.lat, longitude: guide.geo.lng },
              containedInPlace: {
                "@type": "AdministrativeArea",
                name: guide.region,
                containedInPlace: { "@type": "Country", name: "Egypt" },
              },
              includesAttraction: guide.attractions.map((name) => ({ "@type": "TouristAttraction", name })),
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: placeName, item: url },
        ],
      },
      ...(faq.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faq.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={JSON_LD} />
      <Nav scrollAware ctaHref={entry.primaryCtaHref} ctaLabel="Design your day" />
      <DestinationTemplate data={data} guide={guide} />
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

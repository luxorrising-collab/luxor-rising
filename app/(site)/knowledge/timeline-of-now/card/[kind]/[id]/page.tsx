import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { cardText, cardImage, greetingOf, CARD_KINDS } from "@/lib/knowledge/postcard";
import { TIMELINE } from "@/lib/knowledge/now";
import type { CardKind } from "@/lib/knowledge/postcard-links";
import { VotePill } from "../../../votes";
import k from "../../../../knowledge.module.css";

// The page a shared postcard opens: the card, a greeting if one was chosen,
// a lamp to light, and the way into the person's story. Not indexed: the
// story pages are the ones search engines should cite.

type P = { params: Promise<{ kind: string; id: string }>; searchParams: Promise<{ g?: string; d?: string }> };

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { kind, id } = await params, { g, d } = await searchParams;
  const c = cardText(kind, id);
  if (!c) return {};
  const greeting = greetingOf(g);
  const title = `${greeting ? `${greeting}: ` : ""}${c.title} · a postcard from the Timeline of Now`;
  return {
    title,
    description: c.wisdom,
    robots: { index: false, follow: true },
    alternates: { canonical: c.href },
    openGraph: { type: "website", siteName: "Luxor Rising", title, description: c.wisdom, images: [{ url: cardImage(kind, id, g, undefined, d), width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: c.wisdom, images: [cardImage(kind, id, g, undefined, d)] },
  };
}

export default async function PostcardPage({ params, searchParams }: P) {
  const { kind, id } = await params, { g, d } = await searchParams;
  if (!CARD_KINDS.includes(kind as never)) notFound();
  const c = cardText(kind, id);
  if (!c) notFound();
  const greeting = greetingOf(g);
  const votable = true; // a lamp can be lit for anything on the timeline: a life, a place, a practice, an idea
  return (
    <>
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />
      <main className={k.postcardPage}>
        <div className="wrap-narrow">
          <p className={k.kicker}>{greeting ? `${greeting} · ` : ""}A postcard from the Timeline of Now</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={k.postcardImg} src={cardImage(kind, id, g, undefined, d)} alt={`${c.title}: ${c.wisdom}`} width={1200} height={630} />
          <div className={k.postcardActs}>
            {votable ? <VotePill id={id} name={c.title} url={`${TIMELINE}/card/${kind}/${id}`} dark kind={kind as CardKind} /> : null}
            <Link className={k.postcardLink} href={c.href}>{kind === "life" ? `Read the story of ${c.title}` : `Open ${c.title}`} →</Link>
            <Link className={k.postcardLink} href={TIMELINE}>Explore the Timeline of Now →</Link>
          </div>
        </div>
      </main>
      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

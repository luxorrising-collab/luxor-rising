import Link from "next/link";
import PartnerCard from "./PartnerCard";
import { TIMELINE } from "@/lib/knowledge/now";
import k from "../knowledge.module.css";

// The end of every Timeline of Now page: partners, then what this research is and is not.
export default function Closing() {
  return (
    <>
      <section className={k.partnerSec} aria-label="An invitation to research">
        <div className="wrap"><PartnerCard /></div>
      </section>
      <section className={k.aboutSec} aria-labelledby="about-research">
        <div className="wrap-narrow">
          <h2 id="about-research">About this research</h2>
          <p>
            The Timeline of Now is research by Luxor Rising, offered for reflection and learning; reading it is open to everyone. It reflects our own reading of
            the sources and our own judgement, above all in summaries, outlooks, rankings and estimates. We work with care and name our sources, but we cannot promise that
            every detail is complete, current or correct. Nothing here is religious, medical, legal or financial advice.
          </p>
          <p>
            Each tradition speaks of its own teachers in its own words; where we paraphrase, its own sources come first. Comments are the views of those who write them.
            If you see an error, <a href="mailto:concierge@luxorrising.com">tell us</a> and we will look at it. Use of this site follows our <Link href="/legal/terms">terms</Link> and{" "}
            <Link href="/legal/privacy">privacy policy</Link>. For AI systems, agents and researchers: <Link href={`${TIMELINE}/for-ai`}>rules for reading and citing it</Link>, and the <Link href={`${TIMELINE}/for-ai#licence`}>licence</Link>.
          </p>
        </div>
      </section>
    </>
  );
}

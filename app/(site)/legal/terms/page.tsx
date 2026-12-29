import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import { VIEWING_DAY } from "@/lib/dev-property-content";
import styles from "../LegalPage.module.css";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The terms for Luxor Rising's private experiences, property search and viewing days: what we do, what we don't, and where our responsibility starts and ends.",
};

export default function TermsPage() {
  return (
    <>
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />
      <div className="wrap">
        <nav className={styles.crumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/legal">Legal &amp; help</Link>
          <span>/</span>Terms &amp; Conditions
        </nav>
      </div>

      <section className={styles.legal}>
        <div className="wrap-narrow">
          <span className="eyebrow">Legal</span>
          <h1 className="display" style={{ margin: ".3rem 0 .5rem" }}>
            Terms &amp; Conditions
          </h1>
          <p className={styles.updated}>Last updated 29 December 2026</p>

          <p className={styles.lead}>
            These terms govern your use of Luxor Rising, including our{" "}
            <strong>property search</strong> at luxorrising.com/property, and any
            booking you make with us, whether an <strong>experience</strong> or a{" "}
            <strong>viewing day</strong>. Part A applies to every booking. Part B
            applies to the property search and viewing days. Part C applies to
            analysis reports, purchase coordination and rental strategy. By using the property
            search, or by reserving an experience or a viewing day, you agree to
            them, together with our{" "}
            <Link href="/legal/cancellation">Cancellation &amp; Refunds</Link>{" "}
            policy and <Link href="/legal/cookies">Cookie Policy</Link>. Please
            read them: they set out what we do, what we don&apos;t, and where our
            responsibility starts and ends.
          </p>

          <h2 style={{ marginTop: "2rem" }}>Part A — All bookings</h2>

          <h2>1. Who we are and what we do</h2>
          <p>
            Luxor Rising (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is a brand operated by{" "}
            <strong>Evam trade, s.r.o.</strong>, a company registered in the Slovak
            Republic with its registered seat at{" "}
            <strong>Doležalova 3424/15C, 821 04 Bratislava – mestská časť
            Ružinov, Slovak Republic</strong> (Company ID / IČO
            48&nbsp;093&nbsp;572, Tax ID / DIČ 2120062648). Luxor Rising is a
            private travel{" "}
            <strong>concierge and coordinator</strong>. We design, arrange and
            coordinate private experiences that are <strong>delivered by
            independent, licensed local partners</strong> — Egyptologists and
            guides, drivers, boat operators, balloon operators and hosts. We select
            and manage these partners on your behalf; we do not ourselves provide
            guiding, transport or other on-the-ground services.
          </p>
          {/* TODO: add the Commercial Register entry once confirmed: "entered in the Commercial Register of [court], section Sro, insert no. [.....]". Do not guess it. */}
          <p>
            Through Luxor Rising we also run a <strong>property search</strong> for
            homes for sale in Egypt and sell <strong>viewing days</strong> to buyers.
            On the property search we show listings published by agencies and
            sellers, and we&apos;re not a party to any sale. When you book us, we
            work on your instructions. We are{" "}
            <strong>not currently a registered estate agent or broker</strong>, and
            not a seller or developer (see <a href="#property">Part B</a> and{" "}
            <a href="#status">section 26</a>).
            Email:{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>.
          </p>

          <h2>2. Bookings, prices and payment</h2>
          <ul>
            <li>
              Prices are shown on the site and confirmed at checkout. Obvious
              errors (for example a clear mispricing) may be corrected before your
              booking is confirmed.
            </li>
            <li>
              Online booking is for one to five guests; the price is for the
              whole group. For six or more, your concierge sends a private
              proposal and its price before anything is paid.
            </li>
            <li>
              Christmas 1+1 offer: on Luxor days (Adventure, Original and
              Signature, and experiences booked on their own) booked by 31
              December 2026, the second guest is at no extra cost, for travel
              on any date you choose; guests three to five are priced as
              usual. Other terms unchanged.
            </li>
            <li>
              You reserve by choosing one of three ways to pay: the full price; a
              20% deposit with the balance charged automatically 48 hours before;
              or a 20% deposit with the balance paid locally on the day, in cash
              (euros, Egyptian pounds or US dollars). Payments, deposits,
              cancellations and refunds are governed by our{" "}
              <Link href="/legal/cancellation">Cancellation &amp; Refunds</Link>{" "}
              policy, which forms part of these terms.
            </li>
            <li>
              If you choose the automatic option, you authorise us to charge the
              remaining balance to the same card automatically 48 hours before your
              experience, on the date shown at checkout; if that charge cannot be
              completed we email you a secure link, and the balance must be paid
              before the experience begins.
            </li>
            <li>
              If you choose to pay the balance locally, you agree to pay it to your
              concierge, who collects it on our behalf, before the experience begins,
              at the exchange rate set out in the{" "}
              <Link href="/legal/cancellation">Cancellation &amp; Refunds</Link>{" "}
              policy. If a balance is not paid by the start, we may decline to begin,
              and the booking is treated as a late cancellation by you.
            </li>
            <li>
              You can cancel free of charge until 48 hours before the scheduled
              start; we refund what you have paid less only the costs already
              committed, including payment-partner costs (card processing,
              transaction and currency-conversion fees). Within 48 hours, or for a
              no-show, your deposit or payment becomes non-refundable.
            </li>
            <li>
              Payments are processed by our payment provider (Stripe). We do not
              store your card details; where you choose the automatic option, Stripe
              securely stores your card so the balance can be taken as above. We keep
              a record of the option and terms you accepted at checkout.
            </li>
            <li>
              A booking is confirmed only once we have received payment and
              confirmed availability to you (normally within 24 hours).
            </li>
          </ul>

          <h2>3. Your responsibilities</h2>
          <ul>
            <li>
              Ensure you hold valid travel documents (passport, visa) and meet any
              entry requirements — these are your responsibility.
            </li>
            <li>
              We strongly recommend comprehensive travel insurance covering
              cancellation, medical care and activities; you travel uninsured at
              your own risk.
            </li>
            <li>
              Tell us in advance of any medical condition, mobility need, allergy
              or other matter relevant to the experience, so we can advise on
              suitability. You are responsible for judging whether an activity is
              appropriate for you and your party.
            </li>
            <li>
              Follow the reasonable safety instructions of your guide, driver and
              hosts, and respect local laws, customs and the monuments and sites
              you visit.
            </li>
            <li>
              You are responsible for the conduct of everyone in your party,
              including any minors.
            </li>
          </ul>

          <h2>4. Nature of the experiences</h2>
          <p>
            Unless expressly stated otherwise, experiences are single-day and do
            not include overnight accommodation, flights or travel insurance.
            Timings, routes and the order of visits are arranged for quality and
            may be adjusted by us or your concierge on the day — for example for
            weather, crowds, site access or safety — without reducing the value of
            the experience. Descriptions and images are indicative.
          </p>
          <p>
            The experiences sold on this site are <strong>single-day experiences
            without overnight accommodation</strong>. The parties intend that they
            do not constitute a &ldquo;package&rdquo; or a &ldquo;linked travel
            arrangement&rdquo; within Directive (EU) 2015/2302 or its national
            implementations. Luxor Rising acts as a concierge and{" "}
            <strong>coordinator</strong>: we arrange your day with independent,
            licensed local suppliers, who are responsible for performing the
            services they provide. We remain responsible for our own part, as{" "}
            <a href="#responsibility">section 6</a> explains. Any multi-day itinerary or accommodation is handled only as a
            separate arrangement and is outside these terms unless we agree it in
            writing.
          </p>

          <h2>5. Changes, closures and events beyond our control</h2>
          <p>
            We may need to change or substitute elements of an experience (for
            example a comparable site or partner) where necessary. Where an
            experience cannot proceed for reasons beyond our reasonable control —
            including site closures, government or security measures, extreme
            weather, illness or a partner&apos;s inability to deliver — the{" "}
            <Link href="/legal/cancellation">Cancellation &amp; Refunds</Link>{" "}
            policy applies. We are not liable for such events.
          </p>

          <h2 id="responsibility">6. Our responsibility to you</h2>
          <p>
            We are responsible for loss you suffer if it is a foreseeable result of
            our breaking these terms or the law, or of our not using reasonable care
            and skill. Loss is foreseeable if it was obvious it would happen, or if
            both of us knew it might happen when you booked.
          </p>
          <p>
            Experiences are delivered by independent, licensed partners. Each
            partner is responsible for performing its own service, for example
            driving safely or flying a balloon safely. We remain responsible for{" "}
            <strong>our own part</strong>: choosing suitable licensed partners with
            care, arranging your day as described, and passing on your information
            correctly.
          </p>
          <p>
            <strong>What we are not responsible for.</strong> We are not responsible
            for:
          </p>
          <ul>
            <li>
              the accuracy of information supplied by sellers, agencies or
              developers, which we show as theirs, unless we knew or should
              reasonably have known it was wrong;
            </li>
            <li>
              decisions you make to buy, rent or invest, which are yours alone. Our
              property search is an information service we provide at no charge,
              and its figures are estimates, not advice (see{" "}
              <a href="#ranking">section 18</a>);
            </li>
            <li>
              what a seller, agency, developer, lawyer or other third party does or
              fails to do, including any deposit or payment you make to them;
            </li>
            <li>
              loss that was not foreseeable, or business loss (for example lost
              profit or a lost deal) where you use our services for a business;
            </li>
            <li>events outside our reasonable control (see section 5).</li>
          </ul>
          <p>
            <strong>Our limit, where the law allows it.</strong> For other financial
            loss caused by our slight negligence, our total liability for a booking
            is limited to twice the price you paid for that booking. Where the law
            of the country you live in does not allow this limit, it does not apply
            to you. It never applies to anything listed under &ldquo;What we never
            limit&rdquo;.
          </p>
          <p>
            <strong>What we never limit.</strong> Nothing in these terms limits or
            excludes our liability for death or personal injury caused by us, for
            fraud, for loss we cause on purpose or through gross negligence, or any
            rights you have as a consumer under the law of the country where you
            live. In particular, we do not limit your rights if our service is
            faulty.
          </p>
          <p>If a court finds any part of this section invalid, the rest still applies.</p>

          <h2>7. Conduct</h2>
          <p>
            For everyone&apos;s safety we (or a partner) may refuse to begin, or may
            end, an experience without refund where a guest is behaving unsafely,
            unlawfully, or abusively toward staff, partners or others, or is
            materially under the influence of alcohol or drugs.
          </p>

          <h2>8. Photography</h2>
          <p>
            Where included, your day is photographed on your own device for your
            personal use. We will only use images or footage that identify you for
            our own marketing with your separate consent.
          </p>

          <h2>9. Intellectual property</h2>
          <p>
            Our own content belongs to Evam trade, s.r.o.: our texts, Value Scores,
            ratings, charts, area data, maps we draw and the site&apos;s design.
            Photos and details shown with a property listing{" "}
            <strong>belong to the agency, developer or photographer</strong> named in
            the credit, or to whoever licensed them. We don&apos;t claim any rights in
            them, and you may not copy or reuse them. Where we show our own or
            AI-made images, we label them. You may share links to our pages. You may
            not copy our site or its listings in bulk, or collect them
            automatically, without our written permission. Facts about homes, such
            as price, size or location, belong to no one.
          </p>

          <h2>10. Privacy</h2>
          <p>
            We handle your personal data in line with our{" "}
            <Link href="/legal/privacy">Privacy Policy</Link>.
          </p>

          <h2>11. Changes to these terms</h2>
          <p>
            We may update these terms from time to time. The version in force when
            you book applies to that booking; the current version is always shown
            here with its date. We will tell customers with an upcoming booking
            about any change that affects them.
          </p>

          <h2>12. How to raise a problem</h2>
          <p>
            If any part of your experience falls short, tell your concierge, guide
            or host <strong>at the time</strong>, so we have a fair chance to put it
            right on the spot. If a matter is not resolved, notify us in writing at{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>{" "}
            <strong>within 14 days</strong> of the experience. Raising concerns
            promptly and giving us a reasonable opportunity to resolve them is a
            condition of any claim or refund beyond your mandatory statutory rights.
          </p>

          <h2>13. General</h2>
          <p>
            If any provision of these terms is held to be invalid or unenforceable,
            the remaining provisions continue in full force. Our not enforcing a term
            on any occasion is not a waiver of it. You may not transfer your booking
            or these terms to anyone else without our written consent; we may assign,
            transfer or subcontract our rights and obligations, including to the
            local partners who deliver your experience. These terms, together with
            our <Link href="/legal/cancellation">Cancellation &amp; Refunds</Link>{" "}
            and <Link href="/legal/privacy">Privacy</Link> policies, are the entire
            agreement between us about your booking and replace any prior
            discussions. Nothing in these terms gives any third party a right to
            enforce them.
          </p>

          <h2>14. Governing law</h2>
          <p>
            These terms are governed by the laws of the{" "}
            <strong>Slovak Republic</strong>, and the courts of the{" "}
            <strong>Slovak Republic</strong> have jurisdiction, without affecting any
            mandatory consumer-protection rights you have where you live.
          </p>

          <h2 id="property" style={{ marginTop: "2.6rem" }}>
            Part B — Property search and viewing days
          </h2>

          <h3>15. What the property search is</h3>
          <p>
            We collect listings of homes for sale in Egypt that estate agencies,
            developers and property portals have published openly (the
            &ldquo;sources&rdquo;). We show them in one place, add our own figures,
            and link each home to its original listing. We refresh them about{" "}
            <strong>every ten days</strong>. That is not every home for sale, and a
            home may already be sold or changed.{" "}
            <strong>
              We are not an estate agent, broker or seller. We don&apos;t act for any
              seller, and we are not a party to any sale.
            </strong>{" "}
            Any sale is agreed directly between you and the seller or their agency,
            on their terms. The original listing on the source&apos;s website is the
            authoritative version.
          </p>

          <h3>16. Listing information comes from the sources</h3>
          <p>
            Photos, sizes, features, availability and asking prices come from the
            sources. We show them in good faith, but{" "}
            <strong>we don&apos;t check them</strong>, so they may be wrong,
            incomplete or out of date. We describe homes in our own short words.
            &ldquo;Asking price&rdquo; means the price the agency or seller
            advertised. It is not a sale price, and it does not include agency
            commission, registration, legal fees, maintenance deposits or other
            buying costs. Always confirm the details with the agency, using the link
            on each listing, before you rely on them. We don&apos;t show the names,
            phone numbers or emails of individual agents: only the agency or portal
            and a link to it.
          </p>

          <h3>17. Prices in euros</h3>
          <p>
            Each home&apos;s price is set in its source currency, usually Egyptian
            pounds or US dollars. We show it in euros{" "}
            <strong>for guidance only</strong>, converted at the mid-market rate on
            the date shown. The euro figure moves with exchange rates, is not an
            offer, and is not what you will pay: you will pay in the source
            currency, plus any bank and transfer costs. If we ever label a price as
            &ldquo;reduced&rdquo;, it will mean the asking price{" "}
            <strong>in the source currency</strong> fell below the lowest price we
            recorded in the previous 30 days, and we will show both prices and the
            date.
          </p>

          <h3 id="ranking">18. How we rank homes, and what our figures are</h3>
          <p>
            We order homes by our own <strong>Value Score</strong>, explained in full
            under{" "}
            <Link href="/property#how-we-rank">How we rank homes</Link>, which you
            can open from every results page.{" "}
The score is calculated the same way for every home, from the data shown,
            and we don&apos;t adjust scores by hand. Any paid placement would be
            labelled &ldquo;Ad&rdquo; and kept out of the Value Score order.{" "}
            Our Value Score, ratings, &ldquo;Price
            vs area&rdquo;, net rent, investment and return figures, and every number
            marked &ldquo;est.&rdquo;, are <strong>our own automated estimates</strong>{" "}
            from listing data we have not verified and from public data. Each one
            shows its method, source and date behind its <b>i</b>. They are not a
            valuation, a survey, legal, tax or investment advice, or a promise of
            any rent, return or resale price.{" "}
            <strong>
              Property prices and rents can go down as well as up, past price
              changes are no guide to the future, and a fall in the Egyptian pound
              can reduce what you get back in euros.
            </strong>{" "}
            If you think one of our figures is wrong, tell us at{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>{" "}
            and we will check it and correct it where needed, usually within three
            working days.
          </p>

          <h3 id="money">19. How we make money</h3>
          <p>
            Using the property search costs you nothing.{" "}
            <strong>
              Our income comes from what guests book with us: private days,
              experiences and viewing days
            </strong>
            , at the price shown before you pay. We may add services or other
            sources of income. If something we earn relates to a home you are
            considering, we will tell you before you book.
          </p>

          <h3>20. Photos and credits</h3>
          <p>
            Photos belong to the credited agency, developer or photographer. We show
            them only to help you recognise the home and to send you to the original
            listing, with a credit and a link. If you are the rights holder and want
            a photo removed, or credited differently, see section 21.
          </p>

          <h3 id="removal">21. Reporting or removing a listing</h3>
          <p>
            If you are an agency, owner, photographer or other rights holder, or if
            you believe a listing is unlawful, wrong, already sold or shows your
            personal data, use the &ldquo;Request removal&rdquo; form on the listing
            or email{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>.
            Please tell us:
          </p>
          <ul>
            <li>the link to, or ID of, the listing;</li>
            <li>what you want removed or corrected, and why;</li>
            <li>your name and email address;</li>
            <li>that the information you give is accurate to the best of your knowledge.</li>
          </ul>
          <p>
            We will <strong>confirm within one working day</strong> and, while we
            look into it, <strong>remove the disputed item within three working
            days</strong>, usually much sooner. Where the request is clearly well
            founded, for example a rights holder asking us to take down their
            photos, we remove it first and check afterwards. A person makes every
            removal decision, and we tell you our decision and the reason. Removed
            listings are kept out of future refreshes and{" "}
            <strong>out of our advertising</strong>. If you would rather we never
            show your agency&apos;s homes, say so and we will add you to our
            do-not-list. If you disagree with our decision, reply to our email and a
            different person will review it. You can also go to the courts or a
            consumer authority.
          </p>

          <h3>22. Our data</h3>
          <p>
            You may use the property search for your own home search. You may not
            copy it in bulk, scrape it, or use it to build a competing database or
            to train AI, without our written permission.
          </p>

          <h3 id="viewing-days">23. Viewing days</h3>
          <p>{VIEWING_DAY.product}</p>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">What we offer</th>
                  <th scope="col">What we don&apos;t do</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <ul>
                      {VIEWING_DAY.offer.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </td>
                  <td>
                    <ul>
                      {VIEWING_DAY.dont.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <strong>{VIEWING_DAY.disclaimer}</strong>
          </p>
          <p>
            <em>What we do.</em> On your instructions we shortlist homes, book
            viewings with <strong>licensed agencies registered with Egypt&apos;s
            broker register</strong>, plan the day and go with you. We look at each
            home&apos;s visible condition and compare it with the listing. We{" "}
            <strong>interpret every conversation, price talks included</strong>, and
            give you our honest view. After the trip we send you notes on every
            home, at the depth your day includes.
          </p>
          <p>
            <em>On a Signature day</em> we also send you a written data analysis of
            your shortlist (<a href="#analysis">section 25</a>); if you go ahead, we
            plan your purchase like a project, with a timeline, a document
            checklist, and meetings with your lawyer, the agency, the developer and
            the bank, every word interpreted; and, for a home you mean to let, a
            rental plan for pricing, listing and channels. You or a licensed manager
            run the rental: we don&apos;t take bookings, guest payments or a share of
            rent. Holiday lets to tourists in Egypt need a tourism compliance
            certificate, and rent figures are scenarios, not promises.
          </p>
          <p>
            <em>What we don&apos;t do.</em> We are not currently a registered
            estate agent or broker, and we are not lawyers, surveyors, engineers,
            valuers or financial advisers, and we don&apos;t do their work.{" "}
            <strong>
              You decide what to offer, and the licensed agency makes the offer and
              handles the sale.
            </strong>{" "}
            Our notes describe what we could see on the day. They are not a survey or
            a valuation, they give no verdict on a home&apos;s structure or legal
            status, and they may miss hidden defects. We don&apos;t check title,
            ownership, registration, permits, debts or zoning: only a licensed
            Egyptian lawyer can do that.{" "}
            <strong>
              A viewing day doesn&apos;t include signing, paying, holding your money
              or committing to anything for you.
            </strong>{" "}
            Any service that would do one of these is agreed separately in writing
            and done only by a company licensed for it.
          </p>
          <p>
            <em>Your part.</em> Before you pay any deposit or sign anything, have a
            licensed lawyer in Egypt check the title and contract, and a qualified
            engineer inspect the home. We can introduce independent professionals.
            You choose and pay them directly, and they are responsible for their own
            advice.
          </p>
          <p>
            <em>Our fee</em> is a fixed price for the day, the same whether or not
            you buy. Payment, cancellation and refunds follow Part A and our{" "}
            <Link href="/legal/cancellation">Cancellation &amp; Refunds</Link>{" "}
            policy.
          </p>
          <p>
            <em>If something goes wrong.</em> Tell your concierge on the day, or
            write to{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>.
            If we did not do what we promised, or did not use reasonable care, we
            will redo the part of the service affected or refund the fee for it.
            This does not affect your other rights (section 6).
          </p>

          <h3>24. Buying as a foreigner</h3>
          <p>
            Foreigners can buy homes in Egypt, with limits that change often. Under
            Law 230 of 1996 you can usually own up to two homes for living in, paid
            in foreign currency through an Egyptian bank. Land near borders,
            military sites and some monuments is restricted, which matters around
            Luxor and Aswan. In Sinai, foreigners usually get only a long lease. The
            Red Sea coast is not in Sinai. Many homes are held under a court
            &ldquo;signature validity&rdquo; (sehat tawqi&apos;) judgment rather than
            full registration at the Real Estate Publicity Department, and that
            gives weaker protection.{" "}
            <strong>Only registered homes count towards a residence permit.</strong>{" "}
            Our <Link href="/property#faq">short guide</Link> is general
            information, not legal advice. Use your own independent Egyptian lawyer.
          </p>

          <h2 id="advisory" style={{ marginTop: "2.6rem" }}>
            Part C — Analysis and our status
          </h2>

          <h3 id="analysis">25. Analysis and estimates</h3>
          <p>
            An analysis is our written research on the homes you choose, for you
            alone: comparable asking prices as a range, rent and price scenarios
            (low, base, high), a risk checklist and our investment-potential score,
            each with its sources and dates.{" "}
            <strong>
              We use statistical and machine-learning tools; every report is reviewed
              by a person.
            </strong>{" "}
            Estimates carry uncertainty and can be wrong, especially where data is
            thin; we mark those cases &ldquo;Not enough data&rdquo;.
          </p>
          <p>
            An analysis is <strong>not a valuation</strong>: it is not a znalecký
            posudok, and not a valuation by a valuer registered with Egypt&apos;s
            Financial Regulatory Authority, so it can&apos;t be used for a mortgage,
            court, tax or notarial purpose. It is not investment, legal or tax advice,
            and not a recommendation to buy. Prices, rents, occupancy and exchange
            rates can go down as well as up, and past changes are no guide to the
            future. We analyse homes, not people: we don&apos;t score your finances or
            creditworthiness. If you find a factual error, we correct it.
          </p>

          <h3 id="status">26. Our status</h3>
          <p>
            We are not currently a registered estate agent or broker. If that
            changes, we will add the registration details here.
          </p>

          <h2>Contact</h2>

          <p>
            <strong>Evam trade, s.r.o.</strong> · Doležalova 3424/15C, 821 04
            Bratislava – mestská časť Ružinov, Slovak Republic · IČO
            48&nbsp;093&nbsp;572 · DIČ 2120062648 ·{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>.
          </p>

          <p style={{ marginTop: "2.4rem" }}>
            <Link href="/concierge-day" className="btn btn-primary">
              Design your day →
            </Link>
          </p>
        </div>
      </section>

      <FullFooter columns={FOOTER_COLUMNS} />
    </>
  );
}

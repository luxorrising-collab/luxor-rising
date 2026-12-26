import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SiteFooter as FullFooter } from "@/components/FooterServer";
import { FOOTER_COLUMNS } from "@/components/mainNav";
import styles from "../LegalPage.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What personal data Luxor Rising collects, why, who it is shared with, and your rights under GDPR.",
};

export default function PrivacyPage() {
  return (
    <>
      <Nav scrollAware={false} ctaHref="/concierge-day" ctaLabel="Design your day" />
      <div className="wrap">
        <nav className={styles.crumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/legal">Legal &amp; help</Link>
          <span>/</span>Privacy
        </nav>
      </div>

      <section className={styles.legal}>
        <div className="wrap-narrow">
          <span className="eyebrow">Legal</span>
          <h1 className="display" style={{ margin: ".3rem 0 .5rem" }}>
            Privacy Policy
          </h1>
          <p className={styles.updated}>Last updated 26 December 2026</p>

          <p className={styles.lead}>
            We collect only what we need to arrange your trip and run the site, we
            never sell your data, and you stay in control of it. This policy
            explains what we hold and your rights. Cookies and tracking are covered
            in our <Link href="/legal/cookies">Cookie Policy</Link>.
          </p>

          <h2>Who is responsible for your data</h2>
          <p>
            The data controller is <strong>Evam trade, s.r.o.</strong>, a company
            registered in the Slovak Republic (IČO 48&nbsp;093&nbsp;572, DIČ
            2120062648) with its registered seat at{" "}
            <strong>Doležalova 3424/15C, 821 04 Bratislava – mestská časť
            Ružinov, Slovak Republic</strong>. For any privacy question or
            request, contact{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>.
          </p>

          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>Booking &amp; enquiry details</strong> — your name, email,
              phone/WhatsApp, trip dates, group size, and anything you tell us about
              your preferences or needs.
            </li>
            <li>
              <strong>Payment information</strong> — handled by our payment provider
              (Stripe). We receive confirmation and limited details (such as the
              amount, the payment option you chose, the card brand, last four digits
              and country), but <strong>we never see or store your full card
              number</strong>. If you choose to pay 20% today with the rest charged
              automatically, <strong>Stripe stores your card</strong> so the balance
              can be charged 48 hours before your experience, as you authorised at
              checkout; it is used only for that balance (or, if it fails, replaced by
              a secure payment link). If you use Link, Apple Pay or Google Pay, that
              provider handles your details under its own terms.
            </li>
            <li>
              <strong>Balance paid locally</strong> — if you pay the balance on the
              day, we record the amount, currency, exchange rate and receipt, so your
              payment and any refund are accounted for correctly.
            </li>
            <li>
              <strong>Messages</strong> — correspondence you send us by form, email
              or WhatsApp.
            </li>
            <li>
              <strong>A saved day</strong> — if you ask us to email you your day, we
              use your email address and the experiences you picked to send it, and
              one reminder two days later unless you&apos;ve booked. We add you to the
              Insider&apos;s letter only if you tick that box, and you can unsubscribe
              at any time.
            </li>
            <li>
              <strong>Property enquiries and removal requests</strong> — your name,
              email, the homes you ask about or want removed, and your message.
            </li>
            <li>
              <strong>Information from public sources</strong> — our property pages
              show listing information that estate agencies, developers and property
              portals published openly: the home&apos;s details, photos, the
              agency&apos;s name and a link to the original listing.
            </li>
            <li>
              <strong>Usage &amp; marketing data</strong> — only if you consent:
              analytics and advertising identifiers, as described in the{" "}
              <Link href="/legal/cookies">Cookie Policy</Link>.
            </li>
          </ul>

          <h2>Why we use it, and our legal basis</h2>
          <ul>
            <li>
              <strong>To arrange and deliver your booking</strong> — performance of
              our contract with you.
            </li>
            <li>
              <strong>To answer enquiries and arrange the viewing days or
              experiences you ask about</strong> — steps you ask us to take before a
              contract, and then performance of that contract (Art. 6(1)(b) GDPR);
              for general questions and support, our legitimate interest in
              responding to you.
            </li>
            <li>
              <strong>To take payment, charge an authorised balance and prevent
              fraud</strong> — performance of our contract with you (including the
              authorisation you give at checkout) and our (and Stripe&apos;s)
              legitimate interest in preventing fraud and resolving payment disputes.
            </li>
            <li>
              <strong>To keep records</strong> for tax, accounting and legal
              purposes — our legal obligations.
            </li>
            <li>
              <strong>Analytics and marketing</strong> — your consent, which you can
              withdraw at any time.
            </li>
          </ul>

          <h2 id="knowledge">Knowledge &amp; research: lamps, comments and messages</h2>
          <p>
            In our <Link href="/knowledge">Knowledge &amp; research</Link> section you can light a lamp for a
            person, place, practice or text, suggest a name, leave a comment, or write to us. A lamp or a
            suggestion stores only what you chose (for example which person you lit a lamp for) with a{" "}
            <strong>keyed, one-way hash of your IP address and browser type</strong>, so each visitor is counted
            once and spam is limited. We never store the IP address itself, and we only show totals. A comment
            stores the name you choose to show and your text; comments may be checked before they appear. If
            you write to us through the form, we store your name, email, organisation, website and message so
            we can reply. The legal basis is our legitimate interest in counting fairly and preventing abuse
            (Art. 6(1)(f) GDPR) and, for comments and messages, your request to us (Art. 6(1)(b) GDPR). This
            data is kept in our storage provider (Supabase). Ask us at{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a> to remove a comment or
            a message, and we will delete it.
          </p>

          <h2>Property listings and agency details</h2>
          <p>
            Our property search shows the name of the agency that published each
            home and a link to its original listing.{" "}
            <strong>We don&apos;t show or keep individual agents&apos; names, personal
            phone numbers or email addresses</strong>; if any appear by mistake, we
            delete them as soon as we notice. We collect only from sources whose
            robots.txt allows it. We use this information because we have a
            legitimate interest in giving buyers a clear, comparable view of the
            market (Art. 6(1)(f) GDPR). Because we don&apos;t collect it from you, we
            give you this notice publicly (Art. 14(5)(b) GDPR).{" "}
            <strong>You can object at any time</strong>, or ask us to remove your
            data, through the &ldquo;Request removal&rdquo; link on any listing or at{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>.
            We do so within three working days and add you to a do-not-list so it
            isn&apos;t added again.
          </p>

          <h2>Removal requests</h2>
          <p>
            When you ask us to remove a listing, a photo or your data, we use your
            name, email and request to handle it, to reply, and to keep a record that
            we did so (Art. 6(1)(c) and (f) GDPR). We keep that record, and the
            do-not-list entry that stops a listing coming back, for{" "}
            <strong>3 years</strong>.
          </p>

          <h2>Who we share it with</h2>
          <p>
            We share the minimum necessary with:
          </p>
          <ul>
            <li>
              <strong>Local partners</strong> who deliver your experience (your
              guide, driver, boat or balloon operator, host) — so they can prepare
              for your day. If you pay the balance locally, your concierge also
              receives the amount to collect.
            </li>
            <li>
              <strong>Stripe</strong> — to process payments, store your card where you
              choose the automatic balance, and prevent fraud; card networks and your
              bank receive what is needed to complete a payment. In a payment dispute
              we may share your booking details and the terms you accepted with Stripe
              and your card issuer.
            </li>
            <li>
              <strong>Our hosting, email and messaging providers</strong> — to run
              the site and communicate with you.
            </li>
            <li>
              <strong>Google and Meta</strong> — only if you consent to analytics or
              marketing cookies.
            </li>
            <li>
              Authorities or advisers where required by law, or to establish or
              defend legal claims.
            </li>
          </ul>
          <p>We never sell your personal data.</p>

          <h2>International transfers</h2>
          <p>
            Because we operate in Egypt and use international providers, your data
            may be processed outside the EEA/UK — including in Egypt (our partners)
            and the United States (Stripe, and Google/Meta if you consent). Where we
            transfer data internationally we rely on appropriate safeguards such as
            the EU–US Data Privacy Framework and/or Standard Contractual Clauses.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep booking and enquiry data for as long as needed to provide the
            service and handle any follow-up, and then only as long as required for
            legal, tax and accounting purposes (up to{" "}
            <strong>10</strong> years for financial records, as required by Slovak
            accounting and tax law), after which it is
            deleted or anonymised. A card stored by Stripe for an automatic balance is
            no longer used by us once that balance is settled or the booking ends.
            Marketing data is kept until you withdraw consent or it expires.
            Property enquiries that don&apos;t lead to a booking are kept for{" "}
            <strong>24 months</strong> after our last contact; removal-request
            records for 3 years, as above.
          </p>

          <h2>Your rights</h2>
          <p>
            Subject to applicable law, you can ask us to give you access to your
            data, correct it, delete it, restrict or object to its use, or provide
            it in a portable form; and you can withdraw consent at any time
            (including via <Link href="/legal/cookies">cookie settings</Link>). To
            exercise any of these, email{" "}
            <a href="mailto:luxor.rising.com@gmail.com">luxor.rising.com@gmail.com</a>.
            You also have the right to complain to your local data-protection
            authority, or to our supervisory authority, the Office for Personal
            Data Protection of the Slovak Republic (Úrad na ochranu osobných
            údajov Slovenskej republiky).
          </p>

          <h2>Security</h2>
          <p>
            We use appropriate technical and organisational measures to protect your
            data. No method of transmission or storage is completely secure, but we
            work to keep your information safe and to limit access to those who need
            it.
          </p>

          <h2>Children</h2>
          <p>
            Our site and bookings are intended for adults. Where minors travel, an
            accompanying adult provides their details and is responsible for them.
          </p>

          <h2>Changes</h2>
          <p>
            We may update this policy; the current version and its date are always
            shown here.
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

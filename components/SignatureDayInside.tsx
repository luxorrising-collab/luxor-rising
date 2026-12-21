import Reveal from "./Reveal";
import { SigGroup, SignatureSections, type SigLine, type SignatureTier, type SignatureFlowStep } from "./SignatureIncluded";
import FoldOnMobile from "./FoldOnMobile";
import styles from "./SignatureDayInside.module.css";

export type SignatureStop = {
  slug: string;
  name: string;
  note: string;
  href: string;
  /** "With more time": shown as an extension, not part of the day. */
  further?: boolean;
};

type Line = SigLine;
export type SignatureCard = SignatureTier;
export type { SignatureFlowStep };

/**
 * The one booking block of a featured Signature day's page. The Signature day
 * described as in the live picker, applied to this day: its own moments first,
 * then everything a Signature day includes, what more days add, and the day
 * from start to finish — the selling points open, the rest folded, every line
 * with the picker's icon. Beside it, the price and the buttons (`aside`).
 */
export default function SignatureDayInside({
  name,
  special = [],
  card = {},
  flow = [],
  flowNotes = [],
  aside,
}: {
  name: string;
  /** The day's own selling points (its "what we take care of"), first. */
  special?: Line[];
  card?: SignatureCard;
  flow?: SignatureFlowStep[];
  flowNotes?: { h: string; p?: string }[];
  aside: React.ReactNode;
}) {
  return (
    <div className={styles.band}>
      <Reveal className={`wrap ${styles.inner}`}>
        <div className={styles.head}>
          <span className="eyebrow">Reserve {name} · a whole private day</span>
          <h2 className="display">One whole day, shaped around you</h2>
          <p className="lead">
            Door to door, your concierge beside you from the first minute, shaping it around you: the places, the hours and the light. Below, the day fully hosted; when you reserve, you choose how deep it goes.
          </p>
        </div>

        <div className={styles.split}>
          {/* on a phone the booking panel comes first and the list below it is
              folded (CSS order + FoldOnMobile) */}
          <div className={styles.incl} data-fold-mobile>
            <h3 className={styles.inclTitle}>Inside your Signature day</h3>
            {card.lead && (
              <p className={styles.inclLead}>
                <b>{name} at Signature, fully hosted.</b> {card.lead}
              </p>
            )}
            <SigGroup name="Only on this day" lines={special} open />
            <SignatureSections card={card} flow={flow} flowNotes={flowNotes} openIncluded />
            {card.note && <p className={styles.inclFoot}>{card.note}</p>}
          </div>
          {aside}
        </div>
        <FoldOnMobile />
      </Reveal>
    </div>
  );
}

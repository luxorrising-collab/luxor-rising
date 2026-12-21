import Link from "next/link";
import { COMPARE_ROWS, STAY_COPY, STAY_TITLE } from "@/lib/compare-rows";
import { iconFor } from "@/lib/brochure-icons";
import styles from "./SignatureDayInside.module.css";

/**
 * The sections of a Signature day, as the checkout and the product page show
 * them: everything included, what more days add, the day start to finish. No
 * hooks and no "use client", so both a server page and a client card use it.
 */
export type SigLine = { label: string; note?: string };
/** The Signature card of the live Design Your Day picker (CMS `cards.signature`). */
export type SignatureTier = {
  lead?: string;
  included?: string[];
  caveatsLabel?: string;
  caveats?: string[];
  note?: string;
};
export type SignatureFlowStep = { time: string; subtitle?: string; label?: string };
export type SignatureFlowNote = { h: string; p?: string };

/** How many lines a long section shows before "Show all", as in the picker. */
const FIRST = 8;

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** "Title — the detail" → bold title, quiet detail (the picker's own wording). */
export const splitLine = (t: string): SigLine => {
  const i = t.indexOf(" — ");
  return i < 0 ? { label: t } : { label: t.slice(0, i), note: cap(t.slice(i + 3)) };
};
/** A comparison row, Signature column: the label, and what it is at Signature. */
const row = (label: string): SigLine | null => {
  const r = COMPARE_ROWS.find((x) => !("group" in x) && x[0] === label) as [string, string, string, string] | undefined;
  if (!r || r[3] === "–") return null;
  const v = r[3] === "✓" ? "" : r[3].replace(/^✓\s*/, "");
  return { label: r[0], note: v ? cap(v) : undefined };
};

/**
 * Everything a Signature day holds, in one list: the heart of the day (as the
 * checkout compares it), then every line of the live picker's Signature
 * brochure, then the few promises only the comparison names. Nothing is said
 * twice: the comparison's other lines are already in the brochure's words.
 */
export function includedLines(card: SignatureTier): SigLine[] {
  let g = "";
  const heart: SigLine[] = [];
  for (const r of COMPARE_ROWS) {
    if ("group" in r) g = r.group;
    else if (g === "The heart of each day") {
      const l = row(r[0]);
      if (l) heart.push(l);
    }
  }
  const extra = [
    "Signature-only experiences",
    "Made for the occasion — a honeymoon, a birthday, a milestone",
    "A flexible schedule — stay longer when a place speaks to you",
    "Flexible rescheduling — we do our best to move your day",
  ]
    .map(row)
    .filter((l): l is SigLine => !!l)
    .map((l) => ({ ...splitLine(l.label), ...(l.note ? { note: l.note } : {}) }));
  return [...heart, ...(card.included ?? []).map(splitLine), ...extra];
}

function Lines({ lines }: { lines: SigLine[] }) {
  return (
    <ul className={styles.inclList}>
      {lines.map((l) => (
        <li key={l.label} className={styles.inclItem}>
          <span className={styles.ico}>{iconFor(`${l.label} ${l.note ?? ""}`)}</span>
          <span>
            <b>{l.label}</b>
            {l.note && <span className={styles.inclNote}>{l.note}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** A section of the list: open or folded, and past FIRST lines, "Show all". */
export function SigGroup({ name, lines, open }: { name: string; lines: SigLine[]; open?: boolean }) {
  if (lines.length === 0) return null;
  const first = lines.slice(0, FIRST);
  const rest = lines.slice(FIRST);
  return (
    <details className={styles.grp} open={open}>
      <summary className={styles.grpSum}>
        <span>{name}</span>
        <span className={styles.fold} data-n={lines.length} aria-hidden />
      </summary>
      <Lines lines={first} />
      {rest.length > 0 && (
        <details className={styles.more}>
          <summary className={styles.moreSum} data-n={lines.length} />
          <Lines lines={rest} />
        </details>
      )}
    </details>
  );
}

/** "Your day, start to finish": numbered steps, each opening to its detail. */
export function SigFlow({ flow, notes = [] }: { flow: SignatureFlowStep[]; notes?: SignatureFlowNote[] }) {
  if (flow.length === 0) return null;
  return (
    <details className={styles.grp}>
      <summary className={styles.grpSum}>
        <span>Your day, start to finish</span>
        <span className={styles.fold} data-n={flow.length} aria-hidden />
      </summary>
      <ol className={styles.flow}>
        {flow.map((f, i) => (
          <li key={f.time}>
            <details className={styles.step}>
              <summary>
                <span className={styles.stepNum} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={styles.stepTx}>
                  <b>{f.time}</b>
                  {f.subtitle && <span>{f.subtitle}</span>}
                </span>
                {f.label && <span className={styles.chev} aria-hidden />}
              </summary>
              {f.label && <p className={styles.stepMore}>{f.label}</p>}
            </details>
          </li>
        ))}
      </ol>
      {notes.length > 0 && (
        <ul className={styles.flowNotes}>
          {notes.map((n) => (
            <li key={n.h}>
              <b>{n.h}</b> {n.p}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

/** Everything after the day's own moments: included, more days, start to finish. */
export function SignatureSections({
  card = {},
  flow = [],
  flowNotes = [],
  openIncluded,
}: {
  card?: SignatureTier;
  flow?: SignatureFlowStep[];
  flowNotes?: SignatureFlowNote[];
  openIncluded?: boolean;
}) {
  return (
    <>
      <SigGroup name="Included in Signature" lines={includedLines(card)} open={openIncluded} />
      <SigGroup name={card.caveatsLabel || "As you add days"} lines={(card.caveats ?? []).map(splitLine)} />
      <SigFlow flow={flow} notes={flowNotes} />
      <StayNote />
    </>
  );
}

/** The stay: part of the concierge experience, never part of the price (it is
 *  confirmed and paid by the guest directly with our partner), so it sits apart
 *  from "Included in Signature". */
export function StayNote() {
  return (
    <p className={styles.inclFoot}>
      <b>{STAY_TITLE}.</b> {STAY_COPY}{" "}
      <Link href="/private-villas">The Premium Villa Selection →</Link>
    </p>
  );
}

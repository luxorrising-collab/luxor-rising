// The line icons of the Design Your Day brochure, shared with the Signature day
// pages so every included line carries the same symbol everywhere.
import type { ReactNode } from "react";
import styles from "@/components/DayConfigurator.module.css";

// ── Line icons for the brochure, so every included line carries a symbol ──
const bic = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={styles.expIco}
    aria-hidden
  >
    {children}
  </svg>
);
export const IC = {
  car: bic(
    <>
      <path d="M3 13l1.8-4.6A2 2 0 0 1 6.7 7h10.6a2 2 0 0 1 1.9 1.4L21 13" />
      <path d="M3 13h18v4H3z" />
      <circle cx="7" cy="18.5" r="1.3" />
      <circle cx="17" cy="18.5" r="1.3" />
    </>,
  ),
  guide: bic(
    <>
      <circle cx="12" cy="8" r="3.1" />
      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
    </>,
  ),
  key: bic(
    <>
      <circle cx="8" cy="12" r="3" />
      <path d="M11 12h10M17 12v3M20.5 12v2" />
    </>,
  ),
  ticket: bic(
    <>
      <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4z" />
      <path d="M14 6v12" strokeDasharray="2 2" />
    </>,
  ),
  sail: bic(
    <>
      <path d="M4 19h16l-2 2.2H6z" />
      <path d="M12 19V3.5" />
      <path d="M12 5 5 17h7z" />
    </>,
  ),
  desert: bic(
    <>
      <path d="M3 18c3-4 7-4 10 0" />
      <path d="M10 18c3-3 8-3 11 0" />
      <circle cx="7" cy="7" r="2.3" />
    </>,
  ),
  balloon: bic(
    <>
      <ellipse cx="12" cy="9" rx="5.4" ry="6" />
      <path d="M9.6 14 11 18M14.4 14 13 18" />
      <path d="M10.4 18h3.2l-.4 2.3h-2.4z" />
    </>,
  ),
  food: bic(
    <>
      <path d="M5 8h11a3 3 0 0 1 0 6h-1" />
      <path d="M5 8v6a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V8" />
      <path d="M8 3v2M11.5 3v2" />
    </>,
  ),
  tips: bic(
    <>
      <ellipse cx="12" cy="7" rx="7" ry="3" />
      <path d="M5 7v10c0 1.7 3.1 3 7 3s7-1.3 7-3V7" />
      <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>,
  ),
  camera: bic(
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <circle cx="12" cy="13.5" r="3.1" />
      <path d="M8.5 7 10 5h4l1.5 2" />
    </>,
  ),
  gift: bic(
    <>
      <rect x="4" y="9" width="16" height="11" rx="1" />
      <path d="M4 13h16M12 9v11" />
      <path d="M12 9S9.5 4.5 7.7 6.2 12 9 12 9z M12 9s2.5-4.5 4.3-2.8S12 9 12 9z" />
    </>,
  ),
  shield: bic(
    <>
      <path d="M12 3l7 3v5c0 4.4-3 7.4-7 8.9C8 18.4 5 15.4 5 11V6z" />
      <path d="M9 12l2 2 4-4" />
    </>,
  ),
  chat: bic(
    <>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>,
  ),
  temple: bic(
    <>
      <path d="M4 10 12 5l8 5" />
      <path d="M5 10h14" />
      <path d="M7 10v8M11 10v8M13 10v8M17 10v8" />
      <path d="M4 20h16" />
    </>,
  ),
  doc: bic(
    <>
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4" />
      <path d="M9.5 12h6M9.5 15h6M9.5 18h3.5" />
    </>,
  ),
  check: bic(<path d="M5 12l4 4 10-10" />),
} as const;

// Pick a symbol for any inclusion line by what it names.
export const iconFor = (t: string): ReactNode => {
  const s = t.toLowerCase();
  if (/transfer|door-to-door|coast|\bcar\b|collected/.test(s)) return IC.car;
  if (/egyptologist/.test(s)) return IC.guide;
  if (/insider access|\bdoors\b|contacts|introduction/.test(s)) return IC.key;
  if (/entry|entries|ticket/.test(s)) return IC.ticket;
  if (/felucca|nile/.test(s)) return IC.sail;
  if (/desert|sahara|dune/.test(s)) return IC.desert;
  if (/balloon/.test(s)) return IC.balloon;
  if (/food|coffee|meal|table|eat/.test(s)) return IC.food;
  if (/\btip|baksheesh/.test(s)) return IC.tips;
  if (/photograph|photo/.test(s)) return IC.camera;
  if (/gift/.test(s)) return IC.gift;
  if (/money back|cancellation|refund|verify|bribe|cut of|straight|honest/.test(s)) return IC.shield;
  if (/whatsapp|concierge|planner|fixer|sorted|arrange|hiccup/.test(s)) return IC.chat;
  if (/temple|tomb|valley|karnak|hatshepsut|medinet|site|order you like/.test(s)) return IC.temple;
  if (/lawyer|paperwork|notary|legal|\bdeal|business|property|\bland\b|opportunit|discretion/.test(s))
    return IC.doc;
  return IC.check;
};

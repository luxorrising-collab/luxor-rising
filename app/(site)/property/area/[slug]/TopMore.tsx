"use client";

import { useState, type ReactNode } from "react";
import a from "./area.module.css";

// Phones show the first five homes of the shortlist; "Show more" reveals the rest.
// Wider screens always show the full list (the button is hidden there by CSS).
export default function TopMore({ count, children }: { count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={a.topMore} data-open={open ? "1" : undefined}>
      {children}
      {count > 5 && (
        <button type="button" className={a.topMoreBtn} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? "Show fewer" : `Show ${count - 5} more home${count - 5 === 1 ? "" : "s"}`}
        </button>
      )}
    </div>
  );
}

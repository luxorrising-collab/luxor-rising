"use client";

import { useEffect } from "react";

/**
 * On a phone, folds every open section inside the element marked
 * `data-fold-mobile`: the lists stay one tap away ("Show 6", "Show 24"), so
 * the booking panel above them is reached without scrolling past them. On a
 * wider screen nothing changes. Renders nothing.
 */
export default function FoldOnMobile({ query = "(max-width: 900px)" }: { query?: string }) {
  useEffect(() => {
    if (!window.matchMedia(query).matches) return;
    document.querySelectorAll<HTMLDetailsElement>("[data-fold-mobile] details[open]").forEach((d) => {
      d.open = false;
    });
  }, [query]);
  return null;
}

import type { ReactNode } from "react";
import { LampHud } from "./votes";

// Every page of the Timeline of Now carries the visitor's own lamp in the corner.
export default function TimelineLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <LampHud />
    </>
  );
}

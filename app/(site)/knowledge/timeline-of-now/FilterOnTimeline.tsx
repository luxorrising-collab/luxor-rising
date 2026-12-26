"use client";

// "Show on the timeline": scrolls up to the interactive timeline and applies one filter there.
export default function FilterOnTimeline({ kind, v, className, children }: { kind: "lane" | "idea" | "country"; v: string; className?: string; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        document.getElementById("timeline")?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.dispatchEvent(new CustomEvent("timeline:filter", { detail: { kind, v } }));
      }}
    >
      {children ?? "Show on the timeline ↑"}
    </button>
  );
}

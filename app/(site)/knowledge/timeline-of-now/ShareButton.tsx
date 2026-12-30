"use client";

import type { CardKind } from "@/lib/knowledge/postcard-links";
import { shareLink } from "@/lib/share-tracking";
import { openPostcard, share, voteKey } from "./votes";

/** Share this page: the phone's own share sheet where there is one, else the postcard with every channel. */
export default function ShareButton({ kind, id, name, path, dark = false }: { kind: CardKind; id: string; name: string; path: string; dark?: boolean }) {
  const go = async () => {
    const url = shareLink(new URL(path, location.origin).toString(), "native").url, text = `${name}, on the Timeline of Now`;
    if ("share" in navigator) {
      try { await navigator.share({ title: text, url }); share(voteKey(kind, id), "native", url, text); return; } catch { return; }
    }
    openPostcard({ kind, id, name, lit: false });
  };
  return (
    <button type="button" className={`shareBtn ${dark ? "shareD" : ""}`} onClick={go}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
      Share
    </button>
  );
}

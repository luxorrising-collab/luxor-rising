"use client";

// A few words on a life, temple or practice. Writing one lights a lamp for it
// and offers to send the words on, so a comment is also an upvote and a share.
// Comments show at once unless they hold a link; until counting is live
// (KNOWLEDGE_NOMINATIONS_LIVE=1) only the writer sees their own, in this browser.

import { useEffect, useRef, useState } from "react";
import { lampFromComment, share, voteKey, CHANNELS } from "./votes";
import type { CardKind } from "@/lib/knowledge/postcard-links";
import { shareLink } from "@/lib/share-tracking";
import { cardPath } from "@/lib/knowledge/postcard-links";

type C = { id: number | string; name: string | null; body: string; created_at: string; mine?: boolean };
const MINE = "lr-comments";
const readMine = (key: string): C[] => { try { return (JSON.parse(localStorage.getItem(MINE) || "{}")[key] ?? []) as C[]; } catch { return []; } };
const saveMine = (key: string, c: C) => { try { const all = JSON.parse(localStorage.getItem(MINE) || "{}"); all[key] = [c, ...(all[key] ?? [])].slice(0, 20); localStorage.setItem(MINE, JSON.stringify(all)); } catch { /* private mode */ } };
const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function Comments({ kind, id, name, dark = false }: { kind: CardKind; id: string; name: string; dark?: boolean }) {
  const key = voteKey(kind, id);
  const [list, setList] = useState<C[]>([]);
  const [live, setLive] = useState(false);
  const [body, setBody] = useState("");
  const [who, setWho] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState<{ body: string; fresh: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let on = true;
    fetch(`/api/knowledge/comments?s=${encodeURIComponent(key)}`).then((r) => r.json()).then((d: { live?: boolean; comments?: C[] }) => {
      if (!on) return;
      setLive(!!d.live);
      const mine = readMine(key);
      const server = d.comments ?? [];
      setList([...mine.filter((m) => !server.some((x) => x.body === m.body)), ...server]);
    }).catch(() => { if (on) setList(readMine(key)); });
    return () => { on = false; };
  }, [key]);

  const post = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = body.trim();
    if (text.length < 3) { setErr("A few words, please."); return; }
    setBusy(true); setErr("");
    const hp = (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    try {
      const r = await fetch("/api/knowledge/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject: key, name: who.trim(), body: text, website: hp }) });
      const d = await r.json();
      if (!r.ok) { setErr(d.error ?? "That did not go through. Please try again."); return; }
      const c: C = { id: `m${Date.now()}`, name: who.trim() || null, body: text, created_at: new Date().toISOString(), mine: true };
      saveMine(key, c);
      setList((l) => [c, ...l]);
      const fresh = lampFromComment(btn.current, id, kind);
      setSent({ body: text, fresh });
      setBody("");
    } catch { setErr("That did not go through. Please try again."); } finally { setBusy(false); }
  };

  const link = typeof location !== "undefined" ? new URL(cardPath(kind, id), location.origin).toString() : "";
  const shareText = sent ? `“${sent.body.length > 180 ? `${sent.body.slice(0, 177)}…` : sent.body}” On ${name}, Timeline of Now` : "";
  const send = (ch: string) => {
    if (ch === "native") { const marked = shareLink(link, "native").url; navigator.share?.({ title: name, text: shareText, url: marked }).then(() => share(key, "native", marked, shareText)).catch(() => {}); return; }
    share(key, ch, link, shareText);
  };

  return (
    <section className={`cm ${dark ? "cmD" : ""}`} aria-labelledby={`cm-${id}`}>
      <div className="cmHead">
        <h2 id={`cm-${id}`}>What does <em>{name}</em> mean to you?</h2>
        <p>A few words, kept kind. Writing lights a lamp for {kind === "life" || kind === "nominee" ? "them" : "it"}, and you can send your words on.</p>
      </div>
      {sent ? (
        <div className="cmDone" aria-live="polite">
          <p><b>Thank you.</b> {sent.fresh ? "Your lamp is lit too." : "You had already lit a lamp today; your words are added."} Send them on?</p>
          <div className="cmShare">
            {typeof navigator !== "undefined" && "share" in navigator ? <button type="button" className="pcMain" onClick={() => send("native")}>Send…</button> : null}
            {CHANNELS.map((c) => <button key={c.k} type="button" onClick={() => send(c.k)}>{c.n}</button>)}
            <button type="button" onClick={() => send("copy")}>Copy link</button>
            <button type="button" className="cmMore" onClick={() => setSent(null)}>Write another</button>
          </div>
        </div>
      ) : (
        <form className="cmForm" onSubmit={post}>
          <label className="cmBody"><span className="cmSr">Your words</span>
            <textarea value={body} onChange={(e) => setBody(e.target.value.slice(0, 600))} rows={3} placeholder={`What ${name} gave you, a place you felt it, a line you keep…`} required />
            <small>{body.length}/600</small>
          </label>
          <div className="cmRow">
            <label><span className="cmSr">Your name (optional)</span><input value={who} onChange={(e) => setWho(e.target.value.slice(0, 40))} placeholder="First name (optional)" autoComplete="given-name" /></label>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="cmHp" aria-hidden="true" />
            <button ref={btn} type="submit" className="cmGo" disabled={busy}>{busy ? "Lighting…" : "Post and light a lamp"}</button>
          </div>
          {err ? <p className="cmErr" role="alert">{err}</p> : null}
          <p className="cmFine">Shown with your first name if you give one. No links. We may remove comments that are unkind or off topic.{live ? "" : " Comments open to everyone soon; for now only you see yours."}</p>
        </form>
      )}
      {list.length ? (
        <ol className="cmList">
          {list.map((c) => (
            <li key={c.id}>
              <p>{c.body}</p>
              <small>{c.name ?? "A visitor"} · {when(c.created_at)}{c.mine ? " · yours" : ""}</small>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

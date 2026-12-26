"use client";

// Nominee cards for the Timeline of Now, with the shared upvote and share
// counters (votes.tsx). Counted by /api/knowledge/nominate once
// KNOWLEDGE_NOMINATIONS_LIVE=1.

import type { Nominee } from "@/lib/knowledge/nominations";
import { ideaOf } from "@/lib/knowledge/ideas";
import { TIMELINE } from "@/lib/knowledge/now";
import { VotePill } from "./votes";
import k from "../knowledge.module.css";

const yrs = (n: Nominee) => (n.d ? `${n.b}–${n.d}` : n.bLabel ?? `born ${n.b} · living`);

export default function Nominations({ nominees }: { nominees: Nominee[] }) {
  return (
    <div className={k.nominees}>
      {nominees.map((n) => (
        <article key={n.id} id={`nomination-${n.id}`} className={k.nominee}>
          <p className={k.nomStatus}>{n.d ? "Nominated · under review" : "Living · nominated · under review"}</p>
          <h3>{n.n}</h3>
          <p className={k.nomMeta}>{yrs(n)} · {n.p}</p>
          <p className={k.nomWho}>{n.s}</p>
          <h4>Creation</h4>
          <p>{n.cr}</p>
          <h4>Outlook on life</h4>
          <p>{n.ol}</p>
          {n.ideas.length ? <p className={k.nomIdeas}>{n.ideas.map((i) => <span key={i}>{ideaOf(i)?.n ?? i}</span>)}</p> : null}
          {n.pub ? (<><h4>On the public record</h4><p className={k.nomPub}>{n.pub}</p></>) : null}
          <VotePill id={n.id} name={n.n} url={`${TIMELINE}/vote#nomination-${n.id}`} />
          <p className={k.nomSrc}>Sources: {n.src.map((u, i) => (<a key={u} href={u} target="_blank" rel="noopener">{i ? ", " : ""}{new URL(u).hostname.replace(/^www\./, "")}</a>))}</p>
        </article>
      ))}
    </div>
  );
}

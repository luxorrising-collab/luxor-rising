"use client";

// An invitation to research: scholars, teachers, communities, writers and people who build
// AI and agents can write to us here (app/api/knowledge/partner), with a correction, a
// research question, or a request for research access or a licence. It makes no promises
// and never changes the order of anything on the timeline.
// The kind values stay the ones the database accepts (see supabase/knowledge-setup-ALL.sql).

import { useState } from "react";
import Link from "next/link";

const KINDS = [
  { k: "research", n: "Researcher, scholar or library" },
  { k: "other", n: "I build AI systems or agents (licence)" },
  { k: "school", n: "Teacher, school or centre of practice" },
  { k: "temple", n: "A temple or community, with a correction" },
  { k: "media", n: "Writer, film or media" },
];

export const OFFER = [
  { h: "Corrections from those who keep it", p: "If your tradition, temple or practice is described wrongly, tell us. We check each correction against sources, say what changed and credit you if you wish." },
  { h: "Questions worth researching together", p: "Pilgrim counts through history, who influenced whom, where the teachers agree. If you study these, we would like to learn from you." },
  { h: "Research access", p: "Scholars and libraries working on a specific question can ask for access to the parts of the research they need." },
  { h: "Licences for agents and commercial use", p: "Using the research in an AI agent, an API, a product or for training needs a licence. Tell us what you are building and we will send terms." },
];

export default function PartnerCard() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done" | "soon">("idle");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy"); setErr("");
    try {
      const r = await fetch("/api/knowledge/partner", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: f.get("name"), org: f.get("org"), email: f.get("email"), kind: f.get("kind"), site: f.get("site"), message: f.get("message"), consent: f.get("consent") === "on", website2: f.get("website2") }),
      });
      const d = await r.json();
      if (!r.ok) { setErr(d.error ?? "That did not go through. Please try again."); setState("idle"); return; }
      setState(d.stored ? "done" : "soon");
    } catch { setErr("That did not go through. Please try again."); setState("idle"); }
  };
  return (
    <div className="ptCard">
      <div className="ptIntro">
        <span className="ptKick">An invitation to research</span>
        <h2>Question it, <em>correct it</em>, research with us</h2>
        <p>The Timeline of Now is research in progress, open to everyone to read. Scholars, teachers, temples and traditions, writers and people who build AI systems and agents are welcome to question it and help make it more accurate.</p>
        <p className="ptLinks"><Link href="/knowledge/timeline-of-now/for-ai">Rules for agents</Link><Link href="/knowledge/timeline-of-now/for-ai#licence">Licence</Link><a href="/knowledge/timeline-of-now/agents.txt">agents.txt</a></p>
      </div>
      <ul className="ptOffer">
        {OFFER.map((o) => <li key={o.h}><b>{o.h}</b><span>{o.p}</span></li>)}
      </ul>
      <p className="ptFine">This is an invitation to research, not a partnership offer. Writing to us never changes the order of anything here.</p>
      {state === "done" ? (
        <p className="ptDone" role="status"><b>Thank you.</b> We read every message and answer those we can help with.</p>
      ) : state === "soon" ? (
        <p className="ptDone" role="status"><b>Thank you.</b> Sign-ups open shortly. Until then, write to us at <a href="mailto:concierge@luxorrising.com">concierge@luxorrising.com</a>.</p>
      ) : !open ? (
        <button type="button" className="ptGo" onClick={() => setOpen(true)}>Write to us</button>
      ) : (
        <form className="ptForm" onSubmit={submit}>
          <label><span>Your name</span><input name="name" required autoComplete="name" maxLength={80} /></label>
          <label><span>Organisation</span><input name="org" autoComplete="organization" maxLength={120} /></label>
          <label><span>E-mail</span><input name="email" type="email" required autoComplete="email" maxLength={200} /></label>
          <label><span>You are</span><select name="kind" defaultValue="research">{KINDS.map((x) => <option key={x.k} value={x.k}>{x.n}</option>)}</select></label>
          <label className="ptWide"><span>Website</span><input name="site" type="url" inputMode="url" placeholder="https://" maxLength={200} /></label>
          <label className="ptWide"><span>What are you researching, building or correcting?</span><textarea name="message" rows={3} maxLength={1500} /></label>
          <input type="text" name="website2" tabIndex={-1} autoComplete="off" className="cmHp" aria-hidden="true" />
          <label className="ptCheck ptWide"><input type="checkbox" name="consent" required /> <span>You may use these details to answer me. See our <Link href="/legal/privacy">privacy policy</Link>.</span></label>
          {err ? <p className="cmErr ptWide" role="alert">{err}</p> : null}
          <button type="submit" className="ptGo ptWide" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send"}</button>
        </form>
      )}
    </div>
  );
}

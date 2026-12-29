import { resolvePicks, picksLine } from "@/lib/day-names";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { sendEnquiryEmails } from "@/lib/email";

// Supabase JS needs the Node runtime (not Edge).
export const runtime = "nodejs";

type Body = {
  name?: string;
  email?: string;
  dates?: string;
  group?: string;
  base?: string;
  message?: string;
  topic?: string;
  company?: string; // honeypot — see below
};

// Which page/kind of enquiry this came from — stored in enquiries.source and
// shown in the owner's email subject so it's clear at a glance.
const TOPIC_LABEL: Record<string, string> = {
  "private-guide": "Private guide",
  "private-villas": "Private villas",
  "concierge-day": "Concierge day",
  "ask-us": "Ask us (chat)",
  "property-removal": "Property: removal request",
};

// Map the form's group label to an approximate party size.
const GROUP_SIZE: Record<string, number> = {
  "Just me": 1,
  "Two of us": 2,
  "3–4": 4, // older form label, still accepted
  "5+": 5, // older form label, still accepted
  "3–5": 4,
  "6+": 6,
};

const isEmail = (s: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Honeypot: humans never fill the hidden "company" field; bots do. Accept the
  // request so the bot sees success, but drop it silently — nothing is stored.
  if ((body.company ?? "").trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  if (!name || !isEmail(email)) {
    return NextResponse.json(
      { error: "Please give us your name and a valid email." },
      { status: 422 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const dates = (body.dates ?? "").trim();
  const group = (body.group ?? "").trim();
  const base = (body.base ?? "").trim();
  const userMessage = (body.message ?? "").trim();
  const topic = (body.topic ?? "").trim().toLowerCase();
  const topicLabel = TOPIC_LABEL[topic] ?? "Website";
  // Known labels first; otherwise a leading number ("6 guests" from Design Your Day).
  const partySize = GROUP_SIZE[group] ?? (parseInt(group, 10) || null);
  const context = [group && `Group: ${group}`, base && `Staying: ${base}`]
    .filter(Boolean)
    .join(" · ");
  // The guest's picks ("add to my day"), in the same wording as everywhere else.
  const picks = await resolvePicks((body as { picks?: unknown }).picks);
  const message = [userMessage, context && `(${context})`, picks.length ? `Your experiences: ${picksLine(picks)}` : ""]
    .filter(Boolean)
    .join("\n\n");

  // Upsert the customer by email; keep going even if that hiccups — the enquiry
  // itself also carries name + email, so a lead is never lost.
  const { data: customer } = await supabase
    .from("customers")
    .upsert({ email, name, source: "enquiry" }, { onConflict: "email" })
    .select("id")
    .single();

  const { error: enquiryError } = await supabase.from("enquiries").insert({
    customer_id: customer?.id ?? null,
    name,
    email,
    party_size: partySize,
    preferred_dates: dates || null,
    message: message || null,
    source: topic || "website",
  });

  if (enquiryError) {
    console.error("enquiry insert failed:", enquiryError.message);
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }

  // The lead is safely stored; email is a best-effort bonus (no-op until Resend
  // is configured) and must never fail the request.
  await sendEnquiryEmails({ name, email, dates, group, base, message: userMessage, topic: topicLabel });

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { fingerprint } from "@/lib/knowledge/known";

// Partner sign-ups for the Timeline of Now research
// (supabase/migrations/2026-12-25-knowledge-comments-partners.sql).
// Off until KNOWLEDGE_NOMINATIONS_LIVE=1; until then the form says so.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KINDS = new Set(["temple", "retreat", "school", "research", "media", "travel", "other"]);
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const clean = (s: unknown, max: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  if (b.website2) return NextResponse.json({ ok: true, stored: false }); // hidden field: bots fill it
  const name = clean(b.name, 80), email = clean(b.email, 200), org = clean(b.org, 120) || null;
  const kind = KINDS.has(String(b.kind)) ? String(b.kind) : "other";
  const website = clean(b.site, 200) || null, message = clean(b.message, 1500) || null;
  if (name.length < 2) return NextResponse.json({ error: "Your name, please." }, { status: 400 });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "An e-mail we can answer, please." }, { status: 400 });
  if (b.consent !== true) return NextResponse.json({ error: "Please agree that we may use these details to answer you." }, { status: 400 });
  if (process.env.KNOWLEDGE_NOMINATIONS_LIVE !== "1" || !process.env.KNOWLEDGE_SALT) return NextResponse.json({ ok: true, stored: false });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ ok: true, stored: false });
  const { error } = await db.from("knowledge_partners").insert({ name, email, org, kind, website, message, fp: fingerprint(req) });
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, stored: true });
}

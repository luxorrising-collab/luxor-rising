import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { knownKey, fingerprint } from "@/lib/knowledge/known";

// Comments on lives, temples, practices, schools and ideas of the Timeline of Now
// (supabase/migrations/2026-12-25-knowledge-comments-partners.sql). A comment is
// also a lamp: the client lights one and offers to share the words.
// Off until KNOWLEDGE_NOMINATIONS_LIVE=1, like the lamps.
//   GET  /api/knowledge/comments?s=site:karnak   the latest shown comments
//   POST { subject, name?, body }                 store one (five a day per person)
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Also off without KNOWLEDGE_SALT: an unsalted fingerprint could be guessed back.
const live = () => process.env.KNOWLEDGE_NOMINATIONS_LIVE === "1" && !!process.env.KNOWLEDGE_SALT;
const LINK = /(https?:|www\.|\.[a-z]{2,6}\/|@[a-z0-9-]+\.[a-z]{2,})/i;
const BLOCK = /(fuck|shit|cunt|nazi|hitler|porn|kill yourself|\bkys\b|n[i1]gg|fag)/i;
const clean = (s: unknown, max: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export async function GET(req: Request) {
  const subject = new URL(req.url).searchParams.get("s") ?? "";
  if (!knownKey(subject)) return NextResponse.json({ error: "Unknown subject." }, { status: 404 });
  if (!live()) return NextResponse.json({ live: false, comments: [] });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ live: false, comments: [] });
  const { data, error } = await db.from("knowledge_comments").select("id, name, body, created_at").eq("subject", subject).eq("status", "shown").order("created_at", { ascending: false }).limit(40);
  if (error) return NextResponse.json({ live: false, comments: [] });
  return NextResponse.json({ live: true, comments: data ?? [] }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
}

export async function POST(req: Request) {
  let b: { subject?: string; name?: string; body?: string; website?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true, stored: false }); // a field people never see: bots fill it
  const subject = clean(b.subject, 80), name = clean(b.name, 40) || null, body = clean(b.body, 600);
  if (!knownKey(subject)) return NextResponse.json({ error: "Unknown subject." }, { status: 404 });
  if (body.length < 3) return NextResponse.json({ error: "A few words, please." }, { status: 400 });
  if (BLOCK.test(body) || (name && BLOCK.test(name))) return NextResponse.json({ error: "Please keep it kind." }, { status: 400 });
  if (!live()) return NextResponse.json({ ok: true, stored: false });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ ok: true, stored: false });
  const fp = fingerprint(req);
  const today = new Date().toISOString().slice(0, 10);
  const { count } = await db.from("knowledge_comments").select("id", { count: "exact", head: true }).eq("fp", fp).eq("day", today);
  if ((count ?? 0) >= 5) return NextResponse.json({ error: "That is five for today. Thank you; come back tomorrow." }, { status: 429 });
  const status = LINK.test(body) || (name && LINK.test(name)) ? "pending" : "shown";
  const { error } = await db.from("knowledge_comments").insert({ subject, name, body, status, fp });
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, stored: true, shown: status === "shown" });
}

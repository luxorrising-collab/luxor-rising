import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { knownKey as known } from "@/lib/knowledge/known";

// Upvotes and shares for the Timeline of Now (lives, nominations, practices, temples, schools and ideas) (supabase/knowledge-setup-ALL.sql).
// One lamp per person per subject per day; one postcard per channel per day (unique indexes).
// Off until KNOWLEDGE_NOMINATIONS_LIVE=1: then GET returns counts and POST records.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Also off without KNOWLEDGE_SALT: an unsalted fingerprint could be guessed back.
const live = () => process.env.KNOWLEDGE_NOMINATIONS_LIVE === "1" && !!process.env.KNOWLEDGE_SALT;
const CHANNELS = new Set(["x", "facebook", "whatsapp", "telegram", "linkedin", "email", "copy", "native", "comment"]);

export async function GET() {
  if (!live()) return NextResponse.json({ live: false, counts: {} });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ live: false, counts: {} });
  const { data, error } = await db.from("knowledge_nomination_counts").select("nominee, voices, shares");
  if (error) return NextResponse.json({ live: false, counts: {} });
  const counts: Record<string, { voices: number; shares: number }> = {};
  for (const r of data ?? []) counts[r.nominee as string] = { voices: Number(r.voices), shares: Number(r.shares) };
  return NextResponse.json({ live: true, counts }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}

export async function POST(req: Request) {
  let body: { nominee?: string; kind?: string; channel?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const nominee = String(body.nominee ?? "");
  const kind = body.kind === "share" ? "share" : "voice";
  // any life on the timeline (upvotes) or any open nomination
  if (!known(nominee)) return NextResponse.json({ error: "Unknown nomination." }, { status: 404 });
  if (!live()) return NextResponse.json({ ok: true, stored: false });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ ok: true, stored: false });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const fp = createHash("sha256").update(`${process.env.KNOWLEDGE_SALT ?? "luxor-rising"}|${ip}|${req.headers.get("user-agent") ?? ""}`).digest("hex").slice(0, 32);
  const channel = kind === "share" && CHANNELS.has(String(body.channel)) ? String(body.channel) : null;
  const { error } = await db.from("knowledge_nomination_voices").insert({ nominee, kind, channel, fp });
  // a second voice the same day hits the unique index: counted once, still a success for the visitor
  if (error && !/duplicate|unique/i.test(error.message)) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, stored: !error, again: !!error });
}

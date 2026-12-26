import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { SAGES } from "@/lib/knowledge/atlas";
import { NOMINEES } from "@/lib/knowledge/nominations";

// Open nominations for the Timeline of Now: visitors write a name, the most
// repeated names glow in the light net on /vote. Shown only when three or more
// different visitors wrote the same name and it is not hidden (see the SQL in
// supabase/migrations/2026-12-24-knowledge-nominations.sql). Off until
// KNOWLEDGE_NOMINATIONS_LIVE=1, like the votes.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Also off without KNOWLEDGE_SALT: an unsalted fingerprint could be guessed back.
const live = () => process.env.KNOWLEDGE_NOMINATIONS_LIVE === "1" && !!process.env.KNOWLEDGE_SALT;
const MIN_PEOPLE = 3;
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9' .-]/g, " ").replace(/\s+/g, " ").trim();
// letters (any script), spaces, dots, apostrophes and hyphens; 3 to 60 characters; no links or digits runs
const OK = /^[\p{L}][\p{L}\p{M} .'’-]{1,58}[\p{L}.]$/u;
const BLOCK = /(https?:|www\.|\.com|fuck|shit|nazi|hitler|porn|sex|kill)/i;

/** Which existing page a name matches: a life on the timeline or a nomination under review. */
function known(n: string) {
  const s = SAGES.find((x) => norm(x.n) === n || norm(x.n.replace(/^The /, "")) === n);
  if (s) return { kind: "life" as const, id: s.id, n: s.n };
  const m = NOMINEES.find((x) => norm(x.n) === n);
  return m ? { kind: "nominee" as const, id: m.id, n: m.n } : null;
}

export async function GET() {
  if (!live()) return NextResponse.json({ live: false, names: [] });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ live: false, names: [] });
  const { data, error } = await db.from("knowledge_suggestion_counts").select("name_norm, display, people").gte("people", MIN_PEOPLE).order("people", { ascending: false }).limit(80);
  if (error) return NextResponse.json({ live: false, names: [] });
  const names = (data ?? []).map((r) => ({ n: String(r.display), people: Number(r.people), on: known(String(r.name_norm)) }));
  return NextResponse.json({ live: true, names }, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } });
}

export async function POST(req: Request) {
  let body: { name?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const display = String(body.name ?? "").replace(/\s+/g, " ").trim();
  if (!OK.test(display) || BLOCK.test(display)) return NextResponse.json({ ok: false, error: "Please write a person's name, in letters only." }, { status: 422 });
  const n = norm(display), on = known(n);
  if (!live()) return NextResponse.json({ ok: true, stored: false, on });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ ok: true, stored: false, on });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const fp = createHash("sha256").update(`${process.env.KNOWLEDGE_SALT ?? "luxor-rising"}|${ip}|${req.headers.get("user-agent") ?? ""}`).digest("hex").slice(0, 32);
  const { error } = await db.from("knowledge_suggestions").insert({ name_norm: n, display, fp });
  if (error && !/duplicate|unique/i.test(error.message)) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, stored: !error, again: !!error, on });
}

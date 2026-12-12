import { ImageResponse } from "next/og";
import { loadAll } from "@/lib/dev-property-load";
import { areaName, gradeOf, idFromSlug, listingTitle, statsOf } from "@/lib/dev-property";
import { PLACE_BG, placeOf } from "@/lib/dev-property-feed";
import { ScoreRing } from "@/lib/dev-property-ring";

// The branded share image (1200×630) for the property pages, in the
// style of lib/og-card (photo, warm tint on the left, gold kicker, one serif
// line, the emblem). Background is always OUR OWN photo of the place, never an
// agency's listing photo. ?kind=index | area&slug=<area> | home&slug=<listing slug>
const W = 1200;
const H = 630;
const GOLD = "#C9A063";
const GOLD_SOFT = "#E5D4AA";
const CREAM = "#FAF3E4";
const INK = "#140c06";
const full = { position: "absolute", top: 0, left: 0, width: W, height: H } as const;

const AREA_NAMES: Record<string, string> = {
  luxor: "Luxor", aswan: "Aswan", hurghada: "Hurghada", "el-gouna": "El Gouna", "marsa-alam": "Marsa Alam",
  "sahl-hasheesh": "Sahl Hasheesh", "soma-bay": "Soma Bay", "makadi-bay": "Makadi Bay",
};
const titleCase = (s: string) => s.split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const kind = url.searchParams.get("kind") ?? "index";
  const slug = url.searchParams.get("slug") ?? "";

  let kicker = "Hurghada · Marsa Alam · Luxor · Aswan";
  let line = "Homes for sale in Egypt, read and scored for value";
  let facts = "";
  let bg = PLACE_BG.Hurghada;
  let score: number | null = null;

  if (kind === "area") {
    const name = AREA_NAMES[slug] ?? titleCase(slug);
    const { listings } = await loadAll();
    const n = listings.filter((l) => areaName(l) === name || (name === "Hurghada" && placeOf(l) === "Hurghada")).length;
    kicker = `${name} · Egypt`;
    line = `${name}: things to do, life there and homes for sale`;
    facts = n ? `${n.toLocaleString("en-GB")} home${n === 1 ? "" : "s"} for sale · Experiences · Viewing days` : "Experiences · Viewing days";
    bg = PLACE_BG[name] ?? PLACE_BG.Hurghada;
  } else if (kind === "home") {
    const { listings, media, nearby } = await loadAll();
    const l = listings.find((x) => x.id === idFromSlug(slug));
    if (!l) return new Response("Not found", { status: 404 });
    const place = placeOf(l);
    const district = areaName(l);
    kicker = district !== place ? `${district} · ${place}` : `${place} · Egypt`;
    line = `${listingTitle(l)}${l.sizeM2 ? `, ${l.sizeM2} m²` : ""}`;
    facts = [l.compound, l.status === "ready" ? "Ready" : l.status === "off-plan" ? "Off-plan" : null, "Viewing days by Luxor Rising"].filter(Boolean).join(" · ");
    bg = PLACE_BG[place] ?? PLACE_BG.Hurghada;
    score = gradeOf(statsOf(l, nearby[l.id], !!media[l.id]?.photos?.length)).overall;
  }

  const font = async (f: string) => {
    const res = await fetch(`${origin}/fonts/feed/${f}`);
    if (!res.ok) throw new Error(`Font ${f} failed: ${res.status}`);
    return res.arrayBuffer();
  };
  const [display, sans] = await Promise.all([font("cormorant-600.woff"), font("inter-600.woff")]);
  const lineSize = line.length > 48 ? 52 : 62;
  const RING = 168;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: INK, fontFamily: "Inter" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${origin}${bg}`} width={W} height={H} style={{ ...full, objectFit: "cover" }} alt="" />
        <div style={{ ...full, display: "flex", background: "linear-gradient(90deg, rgba(20,12,6,0.9) 0%, rgba(20,12,6,0.66) 46%, rgba(20,12,6,0.1) 82%)" }} />
        <div style={{ position: "absolute", left: 72, top: 0, width: 640, height: H, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 18, letterSpacing: 5, color: GOLD_SOFT, textTransform: "uppercase" }}>{kicker}</div>
          <div style={{ display: "flex", width: 72, height: 2, backgroundColor: GOLD }} />
          <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: lineSize, lineHeight: 1.08, color: CREAM }}>{line}</div>
          {facts && <div style={{ display: "flex", fontSize: 20, color: "rgba(250,243,228,0.85)" }}>{facts}</div>}
        </div>
        <div style={{ position: "absolute", left: 72, bottom: 44, display: "flex", alignItems: "center", gap: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${origin}/images/logo-emblem.png`} width={40} height={40} alt="" />
          <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: 28, color: CREAM }}>Luxor Rising</div>
        </div>
        {score != null && (
          <div style={{ position: "absolute", right: 64, top: 56, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", position: "relative", width: RING, height: RING }}>
              <ScoreRing score={score} size={RING} superb={score >= 90} />
              <div style={{ position: "absolute", top: 0, left: 0, width: RING, height: RING, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Cormorant", fontSize: 78, color: score >= 90 ? "#F0DCAE" : GOLD_SOFT }}>{score}</div>
            </div>
            <div style={{ display: "flex", marginTop: 12, fontSize: 15, letterSpacing: 3, textTransform: "uppercase", color: GOLD_SOFT, backgroundColor: "rgba(20,12,6,0.78)", border: "1px solid rgba(229,212,170,0.5)", borderRadius: 30, padding: "8px 16px" }}>Value Score</div>
          </div>
        )}
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Cormorant", data: display, weight: 600, style: "normal" },
        { name: "Inter", data: sans, weight: 600, style: "normal" },
      ],
      headers: { "cache-control": "public, max-age=3600" },
    },
  );
}

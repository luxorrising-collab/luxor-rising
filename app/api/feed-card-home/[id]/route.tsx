import { ImageResponse } from "next/og";
import { getPropertyFeed } from "@/lib/dev-property-feed";
import { ScoreRing } from "@/lib/dev-property-ring";

// The branded catalogue card for one home in the Meta homes feed,
// in the style of /api/feed-card: our own photo of the place (never the
// agency's), logo top-left, the Value Score ring top-right, and the facts at the
// foot. No price: Meta prints the feed's price beside the image.
const W = 1080;
const H = 1080;
const GOLD_SOFT = "#E5D4AA";
const CREAM = "#FAF3E4";
const INK = "#140c06";
const SHADOW = "0 2px 14px rgba(0,0,0,0.55)";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent((await params).id);
  const item = (await getPropertyFeed()).find((x) => x.id === id);
  if (!item) return new Response("Not found", { status: 404 });
  const origin = new URL(req.url).origin;
  const font = async (f: string) => {
    const res = await fetch(`${origin}/fonts/feed/${f}`);
    if (!res.ok) throw new Error(`Font ${f} failed: ${res.status}`);
    return res.arrayBuffer();
  };
  const [display, sans] = await Promise.all([font("cormorant-600.woff"), font("inter-600.woff")]);
  const { card } = item;
  const superb = card.score >= 90;
  const RING = 196;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: INK, fontFamily: "Inter" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${origin}${card.bg}`} width={W} height={H} style={{ position: "absolute", top: 0, left: 0, width: W, height: H, objectFit: "cover" }} alt="" />
        <div style={{ position: "absolute", top: 0, left: 0, width: W, height: H, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(14,9,3,0.74) 0%, rgba(14,9,3,0.1) 26%, rgba(14,9,3,0.1) 36%, rgba(14,9,3,0.74) 60%, rgba(14,9,3,0.97) 100%)" }} />

        <div style={{ position: "absolute", top: 44, left: 48, width: W - 96, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${origin}/images/logo-emblem.png`} width={88} height={88} alt="" />
            <div style={{ display: "flex", marginLeft: 16, fontFamily: "Cormorant", fontSize: 56, color: CREAM, textShadow: SHADOW }}>Luxor Rising</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", position: "relative", width: RING, height: RING }}>
              <ScoreRing score={card.score} size={RING} superb={superb} />
              <div style={{ position: "absolute", top: 0, left: 0, width: RING, height: RING, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: 92, lineHeight: 1, color: superb ? "#F0DCAE" : GOLD_SOFT }}>{card.score}</div>
              </div>
            </div>
            <div style={{ display: "flex", marginTop: 14, fontSize: 17, letterSpacing: 3, textTransform: "uppercase", color: GOLD_SOFT, backgroundColor: "rgba(20,12,6,0.78)", border: "1px solid rgba(229,212,170,0.5)", borderRadius: 30, padding: "9px 18px" }}>{`Value Score · ${card.band.replace(" or unclear", "")}`}</div>
          </div>
        </div>

        <div style={{ position: "absolute", left: 60, bottom: 64, width: W - 120, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: GOLD_SOFT, fontSize: 26, letterSpacing: 5, textTransform: "uppercase", marginBottom: 18, textShadow: SHADOW }}>{card.kicker}</div>
          <div style={{ display: "flex", fontFamily: "Cormorant", color: "#ffffff", fontSize: 96, lineHeight: 1.04, textShadow: SHADOW }}>{card.headline}</div>
          {card.facts && <div style={{ display: "flex", color: CREAM, fontSize: 34, marginTop: 14, textShadow: SHADOW }}>{card.facts}</div>}
          <div style={{ display: "flex", width: 66, height: 2, backgroundColor: GOLD_SOFT, opacity: 0.6, marginTop: 28 }} />
          <div style={{ display: "flex", color: "rgba(229,212,170,0.85)", fontSize: 22, letterSpacing: 3, textTransform: "uppercase", marginTop: 18 }}>Viewing days by Luxor Rising</div>
        </div>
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

import { ImageResponse } from "next/og";
import { getPropertyFeed } from "@/lib/dev-property-feed";
import { ScoreRing } from "@/lib/dev-property-ring";

// The catalogue card for one home in the Meta homes feed (1080×1080).
// The numbers carry the card: the listing page's dark summary column (Value
// Score ring, band, rank and the four key numbers with the list cards' 10-step
// meter) fills the larger lower part. Behind it, one of the home's own photos,
// softly blurred and tinted (checked to carry no agency logo; homes without
// checked photos sit on our own photo of the place). Less is more: what it is,
// where, and one line of facts on top; the emblem small in the corner.
// No price: Meta prints the feed's price beside the image.
const W = 1080;
const H = 1080;
const PANEL_TOP = 360;
const PAD = 52;
const GOLD = "#C9A063";
const GOLD_SOFT = "#E5D4AA";
const CREAM = "#FAF3E4";
const MUTED = "#D8CCB4";
const INK = "#140c06";
const SHADOW = "0 2px 14px rgba(0,0,0,0.7)";
// The list cards' meter: ten steps, coloured by the reading (StatSheet tiers).
const tierColour = (v: number) => (v >= 80 ? "#6fa883" : v >= 65 ? "#8fb39a" : v >= 50 ? GOLD : v >= 35 ? "#d2b48a" : "#c08a6a");
const TONE = { good: "#a6e0bb", mid: "#FFFFFF", warn: "#f3b98f" } as const;
// What follows each number, kept short: estimates always say so.
const UNIT: Record<string, string> = { Investment: "/100 · est.", "Price vs area": "vs similar", "Net rent": "a year · est.", Return: "a year · est." };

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
  const RING = 176;
  const band = card.band.replace(" or unclear", "");
  const cellW = (W - PAD * 2 - 44) / 2;
  // Titles sit right of the emblem; long ones step down a size (two lines at most).
  const TITLE_W = W - PAD * 2 - 60 - 40;
  const headSize = card.headline.length > 22 ? 70 : card.headline.length > 16 ? 82 : 96;
  const factSize = card.facts.length > 46 ? 30 : 34;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: INK, fontFamily: "Inter" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${origin}${card.photo}`} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, objectFit: "cover" }} alt="" />
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(14,9,3,0.62) 0%, rgba(14,9,3,0.5) 22%, rgba(14,9,3,0.72) 33%, rgba(14,9,3,0.9) 100%)" }} />

        {/* the brand, reduced to its emblem */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${origin}/images/logo-emblem.png`} width={60} height={60} style={{ position: "absolute", left: PAD, top: 44 }} alt="" />

        {/* what it is, where, one line of facts */}
        {/* right-aligned to the panel's right edge, clear of the emblem on the left */}
        <div style={{ position: "absolute", right: PAD, top: 46, width: TITLE_W, height: PANEL_TOP - 46 - 28, display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center", textAlign: "right" }}>
          <div style={{ display: "flex", color: GOLD_SOFT, fontSize: 30, letterSpacing: 4, textTransform: "uppercase", textShadow: SHADOW }}>{card.kicker}</div>
          <div style={{ display: "flex", fontFamily: "Cormorant", color: "#ffffff", fontSize: headSize, lineHeight: 1.02, marginTop: 10, textShadow: SHADOW, justifyContent: "flex-end" }}>{card.headline}</div>
          {card.facts && <div style={{ display: "flex", color: CREAM, fontSize: factSize, lineHeight: 1.25, marginTop: 12, textShadow: SHADOW, justifyContent: "flex-end" }}>{card.facts}</div>}
        </div>

        {/* the numbers */}
        <div style={{ position: "absolute", left: 0, top: PANEL_TOP, width: W, height: H - PANEL_TOP, display: "flex", flexDirection: "column", backgroundColor: "rgba(42,28,16,0.9)", borderTop: "2px solid rgba(201,160,99,0.6)", padding: `40px ${PAD}px 34px` }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", position: "relative", width: RING, height: RING }}>
              <ScoreRing score={card.score} size={RING} superb={superb} />
              <div style={{ position: "absolute", top: 0, left: 0, width: RING, height: RING, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: 92, lineHeight: 1, color: superb ? "#F0DCAE" : GOLD_SOFT }}>{card.score}</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 34 }}>
              <div style={{ display: "flex", color: GOLD, fontSize: 30, letterSpacing: 4, textTransform: "uppercase" }}>Value Score</div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 14 }}>
                <div style={{ display: "flex", color: GOLD, fontSize: 32, letterSpacing: 3, textTransform: "uppercase", whiteSpace: "nowrap", border: "2px solid rgba(201,160,99,0.75)", borderRadius: 3, padding: "6px 16px" }}>{band}</div>
                <div style={{ display: "flex", marginLeft: 22, color: CREAM, fontSize: 34 }}>{`#${card.rank.toLocaleString("en-GB")} of ${card.total.toLocaleString("en-GB")}`}</div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", marginTop: 44 }}>
            {card.keys.map((x, n) => {
              const steps = x.missing || x.score == null ? 0 : Math.round(x.score / 10);
              return (
                <div key={x.k} style={{ display: "flex", flexDirection: "column", width: cellW, marginTop: n >= 2 ? 52 : 0 }}>
                  <div style={{ display: "flex", color: MUTED, fontSize: 30, letterSpacing: 3, textTransform: "uppercase" }}>{x.k}</div>
                  {x.missing ? (
                    <div style={{ display: "flex", alignItems: "flex-end", height: 82, marginTop: 4, paddingBottom: 12, color: "#9C8F79", fontSize: 40 }}>Not enough data</div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "baseline", marginTop: 4 }}>
                      <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: 78, lineHeight: 1.05, color: TONE[x.tone] }}>{x.v}</div>
                      {!x.plain && <div style={{ display: "flex", marginLeft: 14, color: MUTED, fontSize: 30 }}>{UNIT[x.k] ?? ""}</div>}
                    </div>
                  )}
                  {x.plain ? (
                    // a thin gold rule where the meter would be, so the grid stays aligned
                    <div style={{ display: "flex", marginTop: 17, height: 2, width: "100%", backgroundColor: "rgba(201,160,99,0.45)" }} />
                  ) : (
                  <div style={{ display: "flex", marginTop: 10 }}>
                    {Array.from({ length: 10 }, (_, i) => (
                      <div key={i} style={{ display: "flex", flex: 1, height: 16, marginRight: i < 9 ? 5 : 0, borderRadius: 2, backgroundColor: i < steps && x.score != null ? tierColour(x.score) : x.missing ? "rgba(243,231,207,0.1)" : "rgba(243,231,207,0.16)" }} />
                    ))}
                  </div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", marginTop: "auto", color: "#BDB099", fontSize: 30 }}>est. = our estimate, not advice</div>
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

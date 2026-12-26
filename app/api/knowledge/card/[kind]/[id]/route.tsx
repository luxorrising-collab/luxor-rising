import { ImageResponse } from "next/og";
import { cardText, greetingOf } from "@/lib/knowledge/postcard";
import { designOf } from "@/lib/knowledge/postcard-links";
import { lightNet, netSVG } from "@/lib/knowledge/lightnet";

// A Timeline of Now postcard as a PNG: the light net of the name on the right,
// the words on the left. Deterministic, so the same card is identical for every
// visitor, in every link preview and every download.
//   /api/knowledge/card/life/rumi?g=thanks        landscape 1200 × 630 (link previews)
//   /api/knowledge/card/life/rumi?g=thanks&f=tall  portrait 1080 × 1350 (stories, greetings)
//   &d=night | paper | karnak | luxor | hatshepsut | habu | philae   the design (see DESIGNS)

const CREAM = "#FAF3E4";

/** the card's photograph as a data URI; a slow or failed fetch leaves the card without it */
async function photoData(src: string, ms = 4000) {
  try {
    const res = await fetch(src, { headers: { "User-Agent": "TimelineOfNowCards/1.0" }, signal: AbortSignal.timeout(ms) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength > 5_000_000) return null;
    return `data:${type};base64,${Buffer.from(buf).toString("base64")}`;
  } catch { return null; }
}
const GOLD = "#E5C98A";

export async function GET(req: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const c = cardText(kind, id);
  if (!c) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const greeting = greetingOf(url.searchParams.get("g"));
  const tall = url.searchParams.get("f") === "tall";
  const W = tall ? 1080 : 1200, H = tall ? 1350 : 630;
  const design = designOf(url.searchParams.get("d"));
  const paper = design?.k === "paper", temple = design?.temple;
  const origin = url.origin;

  // the net: name at the heart, a few words of wisdom as its echo
  const echo = c.wisdom.replace(/[“”]/g, "").split(/\s+/).slice(0, 6).join(" ");
  const box = tall ? { cx: W / 2, cy: 470, r: 330 } : { cx: 880, cy: H / 2, r: 250 };
  const net = lightNet(c.title, echo, box);
  const photoSrc = temple ? `${origin}/images/cards/${temple.file}.jpg` : design ? null : c.photo;
  const photo = photoSrc ? await photoData(photoSrc, temple ? 9000 : 4000) : null;
  // a card whose photograph did not arrive is drawn without it, but never kept for long,
  // so the next visitor gets the real one; a complete card stays the same for a year
  const cache = photoSrc && !photo ? "public, max-age=60, s-maxage=300" : "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800";
  if (paper) return paperCard({ c, greeting, tall, W, H, origin });
  // with a photograph the net floats over it, so its own night sky is left out
  const svg = netSVG(net, W, H, c.accent);
  const bg = `data:image/svg+xml;base64,${Buffer.from(photo ? svg.replace(/<rect width="\d+" height="\d+" fill="url\(#bg\)"\/>/, "") : svg).toString("base64")}`;

  const font = async (f: string) => (await fetch(`${origin}/fonts/feed/${f}`)).arrayBuffer();
  const [display, sans] = await Promise.all([font("cormorant-600.woff"), font("inter-600.woff")]);
  if (temple && photo) return photoCard({ c, greeting, tall, W, H, photo, bg, net, place: temple.place, display, sans });

  const letters = net.nodes.map((n, i) => {
    const size = n.hue ? 20 : 34;
    return (
      <div key={i} style={{ position: "absolute", left: n.x - size, top: n.y - size * 0.62, width: size * 2, display: "flex", justifyContent: "center", fontFamily: "Cormorant", fontSize: size, color: n.hue ? "rgba(250,243,228,0.55)" : "#FFF6DC" }}>
        {n.ch}
      </div>
    );
  });

  const text = (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        ...(tall ? { left: 90, right: 90, top: 860 } : { left: 70, top: 64, width: 560, bottom: 56 }),
      }}
    >
      {greeting ? <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: tall ? 50 : 40, color: GOLD, marginBottom: 18 }}>{greeting}</div> : null}
      {c.kicker ? <div style={{ display: "flex", fontFamily: "Inter", fontSize: 15, letterSpacing: 3, textTransform: "uppercase", color: "rgba(229,201,138,0.85)" }}>{c.kicker}</div> : null}
      <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: c.title.length > 26 ? 52 : 64, lineHeight: 1.02, color: CREAM, marginTop: 10 }}>{c.title.replace(/-/g, "\u2011")}</div>
      {c.sub ? <div style={{ display: "flex", fontFamily: "Inter", fontSize: 18, color: "rgba(250,243,228,0.6)", marginTop: 8 }}>{c.sub}</div> : null}
      <div style={{ display: "flex", width: 60, height: 2, backgroundColor: GOLD, opacity: 0.7, marginTop: 22, marginBottom: 20 }} />
      <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: tall ? 38 : 31, lineHeight: 1.25, color: "rgba(250,243,228,0.92)" }}>{c.wisdom}</div>
      <div style={{ display: "flex", fontFamily: "Inter", fontSize: 14, color: "rgba(250,243,228,0.45)", marginTop: 12 }}>{c.cite}</div>
      <div style={{ display: "flex", flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", fontFamily: "Inter", fontSize: 15, color: "rgba(229,201,138,0.8)", marginTop: tall ? 50 : 0 }}>
        {temple ? `${temple.place} · Timeline of Now · luxorrising.com/knowledge/timeline-of-now` : "Timeline of Now · luxorrising.com/knowledge/timeline-of-now"}
      </div>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", backgroundColor: "#1a120b" }}>
        {photo ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" style={tall ? { position: "absolute", left: 0, top: 0, width: W, height: 860, objectFit: "cover" } : { position: "absolute", left: 520, top: 0, width: W - 520, height: H, objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, display: "flex", backgroundImage: tall ? "linear-gradient(180deg, rgba(26,18,11,0.15), rgba(26,18,11,0.35) 45%, rgba(26,18,11,0.96) 66%)" : "linear-gradient(90deg, rgba(26,18,11,1) 44%, rgba(26,18,11,0.55) 64%, rgba(26,18,11,0.2))" }} />
          </>
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bg} width={W} height={H} alt="" style={{ position: "absolute", left: 0, top: 0, opacity: photo ? 0.72 : 1 }} />
        {letters}
        {tall ? <div style={{ position: "absolute", left: 0, right: 0, top: 800, height: 550, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(26,18,11,0), rgba(26,18,11,0.92) 30%)" }} /> : <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 690, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(26,18,11,0.94) 70%, rgba(26,18,11,0))" }} />}
        {text}
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Cormorant", data: display, weight: 600, style: "normal" },
        { name: "Inter", data: sans, weight: 600, style: "normal" },
      ],
      headers: { "cache-control": cache },
    },
  );
}

const ESP = "#2a1c10";
/** The quiet design: cream paper, a thin gold frame, the words alone. */
async function paperCard({ c, greeting, tall, W, H, origin }: { c: NonNullable<ReturnType<typeof cardText>>; greeting: string; tall: boolean; W: number; H: number; origin: string }) {
  const font = async (f: string) => (await fetch(`${origin}/fonts/feed/${f}`)).arrayBuffer();
  const [display, sans] = await Promise.all([font("cormorant-600.woff"), font("inter-600.woff")]);
  const pad = tall ? 70 : 34;
  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", backgroundColor: CREAM, backgroundImage: "radial-gradient(circle at 30% 20%, #fffaf0, #f3e7cf 75%)", padding: pad }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "2px solid rgba(160,126,69,0.55)", padding: tall ? "90px 80px" : "40px 90px", textAlign: "center" }}>
          {greeting ? <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: tall ? 54 : 40, color: "#a07e45", marginBottom: tall ? 40 : 14 }}>{greeting}</div> : null}
          <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: tall ? 50 : 34, lineHeight: 1.28, color: ESP, maxWidth: tall ? 820 : 900, justifyContent: "center" }}>{c.wisdom}</div>
          <div style={{ display: "flex", width: 50, height: 2, backgroundColor: "#c9a063", marginTop: tall ? 46 : 20, marginBottom: tall ? 30 : 14 }} />
          <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: tall ? 44 : 32, color: ESP }}>{c.title}</div>
          <div style={{ display: "flex", fontFamily: "Inter", fontSize: 14, color: "rgba(42,28,16,0.5)", marginTop: 8 }}>{c.cite}</div>
          <div style={{ display: "flex", fontFamily: "Inter", fontSize: 14, letterSpacing: 1.5, textTransform: "uppercase", color: "#a07e45", marginTop: tall ? 70 : 22 }}>Timeline of Now · luxorrising.com/knowledge/timeline-of-now</div>
        </div>
      </div>
    ),
    {
      width: W, height: H,
      fonts: [
        { name: "Cormorant", data: display, weight: 600, style: "normal" },
        { name: "Inter", data: sans, weight: 600, style: "normal" },
      ],
      headers: { "cache-control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800" },
    },
  );
}

/** A real postcard: our own photograph edge to edge, the light net over it, a stamp and a postmark. */
function photoCard({ c, greeting, tall, W, H, photo, bg, net, place, display, sans }: {
  c: NonNullable<ReturnType<typeof cardText>>; greeting: string; tall: boolean; W: number; H: number; photo: string; bg: string;
  net: ReturnType<typeof lightNet>; place: string; display: ArrayBuffer; sans: ArrayBuffer;
}) {
  const letters = net.nodes.map((n, i) => {
    const size = n.hue ? 18 : 30;
    return <div key={i} style={{ position: "absolute", left: n.x - size, top: n.y - size * 0.62, width: size * 2, display: "flex", justifyContent: "center", fontFamily: "Cormorant", fontSize: size, color: n.hue ? "rgba(255,248,230,0.6)" : "#FFF6DC", textShadow: "0 0 12px rgba(255,236,190,0.9)" }}>{n.ch}</div>;
  });
  const stamp = (
    <div style={{ position: "absolute", right: tall ? 54 : 40, top: tall ? 54 : 36, width: tall ? 150 : 112, height: tall ? 180 : 134, display: "flex", padding: 6, backgroundColor: "#FAF3E4", border: "3px dashed rgba(250,243,228,0.9)", transform: "rotate(3deg)", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "1.5px solid #A07E45", backgroundColor: "#1a120b", backgroundImage: "radial-gradient(circle at 50% 40%, #4a3218, #1a120b 70%)" }}>
        <div style={{ display: "flex", width: tall ? 30 : 22, height: tall ? 30 : 22, backgroundColor: "#F3DFA6", transform: "rotate(45deg)", boxShadow: "0 0 18px rgba(243,223,166,0.9)" }} />
        <div style={{ display: "flex", fontFamily: "Inter", fontSize: tall ? 12 : 9, letterSpacing: 2, color: "#E5C98A", marginTop: 8, textTransform: "uppercase" }}>Timeline</div>
        <div style={{ display: "flex", fontFamily: "Inter", fontSize: tall ? 12 : 9, letterSpacing: 2, color: "#E5C98A", textTransform: "uppercase" }}>of Now</div>
      </div>
    </div>
  );
  const mark = (
    <div style={{ position: "absolute", right: tall ? 170 : 128, top: tall ? 120 : 84, width: tall ? 160 : 132, height: tall ? 160 : 132, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 999, border: "2px solid rgba(250,243,228,0.55)", transform: "rotate(-12deg)" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Inter", fontSize: tall ? 13 : 10, letterSpacing: 2, color: "rgba(250,243,228,0.75)", textTransform: "uppercase" }}>
        <span>Luxor</span><span style={{ fontFamily: "Cormorant", fontSize: tall ? 22 : 17, letterSpacing: 0, textTransform: "none", margin: "2px 0" }}>with light</span><span>Egypt</span>
      </div>
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", backgroundColor: "#1a120b" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" style={{ position: "absolute", left: 0, top: 0, width: W, height: H, objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, display: "flex", backgroundImage: tall ? "linear-gradient(180deg, rgba(26,18,11,0.1) 0%, rgba(26,18,11,0.25) 40%, rgba(26,18,11,0.92) 72%)" : "linear-gradient(90deg, rgba(26,18,11,0.9) 0%, rgba(26,18,11,0.6) 42%, rgba(26,18,11,0.1) 75%)" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bg} width={W} height={H} alt="" style={{ position: "absolute", left: 0, top: 0, opacity: 0.85 }} />
        {letters}
        {mark}
        {stamp}
        <div style={{ position: "absolute", display: "flex", flexDirection: "column", ...(tall ? { left: 80, right: 80, bottom: 80 } : { left: 64, top: 56, width: 560, bottom: 60 }) }}>
          {greeting ? <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: tall ? 64 : 46, color: "#F3DFA6", marginBottom: 14 }}>{greeting}</div> : null}
          {tall ? null : <div style={{ display: "flex", flex: greeting ? 0 : 0.4 }} />}
          <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: c.title.length > 26 ? 48 : 60, lineHeight: 1.02, color: "#FAF3E4" }}>{c.title.replace(/-/g, "\u2011")}</div>
          {c.sub ? <div style={{ display: "flex", fontFamily: "Inter", fontSize: 17, color: "rgba(250,243,228,0.7)", marginTop: 8 }}>{c.kicker ? `${c.kicker} · ` : ""}{c.sub}</div> : null}
          <div style={{ display: "flex", width: 56, height: 2, backgroundColor: "#E5C98A", marginTop: 20, marginBottom: 18 }} />
          <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: tall ? 38 : 29, lineHeight: 1.25, color: "rgba(250,243,228,0.95)" }}>{c.wisdom}</div>
          {c.cite ? <div style={{ display: "flex", fontFamily: "Inter", fontSize: 13, color: "rgba(250,243,228,0.55)", marginTop: 10 }}>{c.cite}</div> : null}
          <div style={{ display: "flex", flex: 1, minHeight: 18 }} />
        </div>
        <div style={{ position: "absolute", left: tall ? 80 : 64, right: tall ? 80 : 40, bottom: tall ? 34 : 26, display: "flex", fontFamily: "Inter", fontSize: 14, color: "rgba(229,201,138,0.92)", whiteSpace: "nowrap" }}>{`${place} · luxorrising.com/knowledge/timeline-of-now`}</div>
      </div>
    ),
    {
      width: W, height: H,
      fonts: [{ name: "Cormorant", data: display, weight: 600, style: "normal" }, { name: "Inter", data: sans, weight: 600, style: "normal" }],
      headers: { "cache-control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800" },
    },
  );
}

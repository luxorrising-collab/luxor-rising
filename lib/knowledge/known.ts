// Which keys can take a lamp, a share or a comment: any life, open nomination,
// practice, temple, school or first idea. Server side (it reads the full data).
import { NOMINEES } from "./nominations";
import { SAGES } from "./atlas";
import { PRACTICE_INFO, SITES, SCHOOLS } from "./now";
import { IDEAS } from "./ideas";
import { TEXTS } from "./texts";

export function knownKey(key: string) {
  const [kind, id] = key.includes(":") ? key.split(":") : ["", key];
  if (kind === "practice") return !!PRACTICE_INFO[id];
  if (kind === "site") return SITES.some((x) => x.id === id);
  if (kind === "school") return SCHOOLS.some((x) => x.id === id);
  if (kind === "idea") return IDEAS.some((x) => x.k === id);
  if (kind === "text") return TEXTS.some((x) => x.id === id);
  return NOMINEES.some((n) => n.id === key) || SAGES.some((s) => s.id === key);
}

/** salted hash of IP + user agent: one person, roughly, without keeping either */
import { createHash } from "node:crypto";
export function fingerprint(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  return createHash("sha256").update(`${process.env.KNOWLEDGE_SALT ?? "luxor-rising"}|${ip}|${req.headers.get("user-agent") ?? ""}`).digest("hex").slice(0, 32);
}

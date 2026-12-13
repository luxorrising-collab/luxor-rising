// Background photos for the Meta home cards (/api/feed-card-home/[id]).
//
// The cards never use an agency's listing photos (copyright stays with their
// authors, and ads are commercial use no exception covers). Each card sits on
// OUR OWN photo of the place, softly blurred and tinted behind the numbers:
//
//   public/dev-property/feed-bg/<name>.jpg         our place photos (sources)
//   public/dev-property/card-tiles/bg-<name>.jpg   the same, square and blurred
//
// lib/dev-property-feed.ts (PLACE_BGS / bgFor) picks one per home. Run after
// adding or changing a place photo:
//   node scripts/build-feed-home-tiles.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const require = createRequire(path.join(root, "package.json"));
const sharp = require("sharp");

// One square background, softly blurred: the numbers on top must carry the card.
const SIZE = 1080;
const blurred = (img, to) => img.resize(SIZE, SIZE, { fit: "cover", position: "attention" }).blur(7).jpeg({ quality: 72, mozjpeg: true }).toFile(to);

const outDir = path.join(root, "public", "dev-property", "card-tiles");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const bgDir = path.join(root, "public", "dev-property", "feed-bg");
// aswan-2: a Nile sunset not confirmed as taken in Aswan, so left out.
const files = fs.readdirSync(bgDir).filter((x) => x.endsWith(".jpg") && x !== "aswan-2.jpg");
for (const f of files) await blurred(sharp(path.join(bgDir, f)), path.join(outDir, `bg-${f}`));
console.log(`${files.length} place backgrounds`);

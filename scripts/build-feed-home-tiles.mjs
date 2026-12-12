// Background photos for the Meta home cards (/api/feed-card-home/[id]).
//
// The card sits on one of the home's own listing photos, softly blurred and
// tinted, behind the numbers. We never erase or paint over an agency's
// watermark, and the blur is not used to hide one: a photo is
// used only if it carries no logo, or if the logo sits in a strip we can leave
// out by cutting the frame (a credit line along the foot, a tag in a corner).
// Every photo below was checked by eye. A home that is not listed here, or whose
// photos all carry a logo, gets our own photos of the place instead.
//
//   public/dev-property/card-tiles/<id>.jpg        the home's photo, cut, blurred
//   public/dev-property/card-tiles/bg-<name>.jpg   our place photos, blurred
//   lib/dev-property-card-tiles.json               { id: { tiles, credit } }
//
// Run after the listing photos change (new homes in the feed start on our
// place photos until they are checked and added here):
//   node scripts/build-feed-home-tiles.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const require = createRequire(path.join(root, "package.json"));
const sharp = require("sharp");

// Cuts, as fractions of the frame to leave out: [left, top, right, bottom].
const FOOT = [0, 0, 0, 0.11]; // Egypt Property Sales: web address along the foot
const FOOT_TAG = [0, 0.1, 0.12, 0.11]; // ...plus a label in the top-right corner
const CORNER = [0, 0, 0.1, 0.12]; // Prian renders: small mark bottom-right

/** id -> the photo numbers to use (1-based, as on the listing page) and the cut. */
const PICK = {
  // Ideal Home Red Sea: a logo in the middle of most photos; only clean ones.
  "ih-20724": [[1]],
  "ih-15296": [[1]],
  "ih-20569": [[1, 5, 6]],
  "ih-15250": [[1]],
  "ih-20692": [[1]],
  "ih-14994": [[1]],
  "ih-16360": [[1]],
  "ih-12720": [[1]],
  "ih-17404": [[1]],
  "ih-20659": [[1]],
  "ih-20665": [[1]],
  "ih-18439": [[1]],
  // A Place in the Sun: developer renders, no marks.
  "apits-ap4358963": [[2, 1, 4]],
  "apits-ap4357642": [[1, 2, 4]],
  "apits-ap4331963": [[5, 1, 4]],
  "apits-ap4331965": [[1, 5, 3]],
  "apits-ap4331964": [[1, 5, 3]],
  "apits-ap4330602": [[2, 5, 4]],
  "apits-ap4363429": [[6, 5, 4]],
  "apits-ap4353012": [[1, 2]],
  "apits-ap4353015": [[1, 3, 5]],
  // ROI Real Estate and Hurghada Online: no marks.
  "roi-7592": [[1, 2, 3]],
  "roi-10000": [[2, 1, 3]],
  "ho-2261804": [[3, 1, 6]],
  "ho-2257709": [[5, 1, 6]],
  // Kleinanzeigen: private seller photos, no marks.
  "ka-3585118365": [[1, 2, 3]],
  // Prian: one listing carries "SunResidence" on its courtyard shots.
  "prian-4271959": [[2, 3, 5]],
  "prian-4274660": [[1, 2, 4], CORNER],
  "prian-4270163": [[1, 4, 5], CORNER],
  // Egypt Property Sales: the web address runs along the foot of each photo.
  "eps-5856": [[4, 2, 3], FOOT],
  "eps-19530": [[2, 3, 4], FOOT],
  "eps-29768": [[5, 3, 1], FOOT],
  "eps-18853": [[1, 3, 2], FOOT],
  "eps-5366": [[4, 1, 5], FOOT],
  "eps-19403": [[2, 1, 4], FOOT],
  "eps-26034": [[3, 2, 4], FOOT],
  "eps-18851": [[2, 1, 3], FOOT],
  "eps-18849": [[1, 2, 4], FOOT],
  "eps-17162": [[1, 3, 4], FOOT],
  "eps-17142": [[1, 3, 4], FOOT_TAG],
  "eps-4964": [[3, 1, 2], FOOT],
  "eps-6430": [[1, 3, 4], FOOT],
  "eps-32469": [[1, 3, 2], FOOT],
  // Rightmove Overseas: the Nile-side homes carry no marks (floor plans left out).
  // The Pads Abroad / La Cascata listings carry a logo on nearly every photo.
  "rm-94425162": [[3, 1, 2]],
  "rm-170981945": [[1, 4, 2]],
  "rm-93627471": [[4, 1, 2]],
  "rm-154910426": [[2, 1, 5]],
  "rm-93627477": [[3, 5, 1]],
  "rm-93627474": [[2, 5, 1]],
  "rm-148243532": [[1, 6, 3]],
  "rm-156509816": [[2, 5, 1]],
  "rm-164232713": [[2, 4, 1]],
};

// One square background, softly blurred: the numbers on top must carry the card.
const SIZE = 1080;
const blurred = (img, to) => img.resize(SIZE, SIZE, { fit: "cover", position: "attention" }).blur(7).jpeg({ quality: 72, mozjpeg: true }).toFile(to);

const media = JSON.parse(fs.readFileSync(path.join(root, "lib", "dev-property-media.json"), "utf8"));
const outDir = path.join(root, "public", "dev-property", "card-tiles");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
// Our own place photos (homes without checked photos), blurred the same way.
const bgDir = path.join(root, "public", "dev-property", "feed-bg");
for (const f of fs.readdirSync(bgDir).filter((x) => x.endsWith(".jpg") && x !== "aswan-2.jpg") /* aswan-2: not confirmed as Aswan */) await blurred(sharp(path.join(bgDir, f)), path.join(outDir, `bg-${f}`));
const out = {};
for (const [id, [nums, cut = [0, 0, 0, 0]]] of Object.entries(PICK)) {
  const photos = media[id]?.photos ?? [];
  const tiles = [];
  const credits = new Set();
  for (const [k, n] of nums.slice(0, 1).entries()) {
    const p = photos[n - 1];
    if (!p || k > 0) continue;
    const src = path.join(root, "public", p.file);
    if (!fs.existsSync(src)) continue;
    const meta = await sharp(src).metadata();
    const [l, t, r, b] = cut;
    const left = Math.round(meta.width * l), top = Math.round(meta.height * t);
    const width = Math.round(meta.width * (1 - l - r)), height = Math.round(meta.height * (1 - t - b));
    const file = `${id}.jpg`;
    await blurred(sharp(src).rotate().extract({ left, top, width, height }), path.join(outDir, file));
    tiles.push(`/dev-property/card-tiles/${file}`);
    credits.add(p.sourceName);
  }
  if (tiles.length) out[id] = { tiles, credit: [...credits].join(", ") };
}
fs.writeFileSync(path.join(root, "lib", "dev-property-card-tiles.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`${Object.keys(out).length} homes, ${Object.values(out).reduce((n, x) => n + x.tiles.length, 0)} tiles`);

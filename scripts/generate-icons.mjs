/**
 * Generates every brand raster/vector asset from the single Vora Labs "V" mark definition below:
 *   src/app/icon.svg          favicon (SVG, used by modern browsers — Next serves it at /icon.svg)
 *   src/app/favicon.ico       16/32/48 px ICO for legacy browsers
 *   src/app/apple-icon.png    180 px iOS home-screen icon
 *   public/brand/*.svg|png    lockups, 192/512 px icons and the default Open Graph image (PNG for social networks)
 *
 *   npm run icons:generate
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (rel, data) => {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
  console.log("  •", rel);
};

const NAVY = "#0F172A";
const BLUE = "#0EA5E9";
const SKY = "#38BDF8";

// The mark (coordinates from the original artwork, viewBox "120 365 352 295").
const LEFT = "M125 372 L246 428 L293 650 Z";
const RIGHT = "M466 372 L343 428 L297 652 Z";
const mark = (left, right) => `<path d="${LEFT}" fill="${left}"/><path d="${RIGHT}" fill="${right}"/>`;
const VIEWBOX = "120 365 352 295";

// ── favicon: rounded navy tile, white + sky shards (readable on light and dark browser chrome) ─────────────────
const tile = (size = 64, radius = 14) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><rect width="64" height="64" rx="${radius}" fill="${NAVY}"/><svg x="12" y="14" width="40" height="34" viewBox="${VIEWBOX}">${mark("#FFFFFF", SKY)}</svg></svg>`;

out("src/app/icon.svg", tile());
out("public/brand/vora-labs-mark.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" width="352" height="295" role="img" aria-label="Vora Labs"><title>Vora Labs</title>${mark(NAVY, BLUE)}</svg>\n`);
out("public/brand/vora-labs-mark-light.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" width="352" height="295" role="img" aria-label="Vora Labs"><title>Vora Labs</title>${mark("#FFFFFF", SKY)}</svg>\n`);

// ── horizontal lockups (text uses a system sans fallback stack; convert to outlines for print) ───────────────────
const lockup = (left, right, top, bottom) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 295" width="760" height="295" role="img" aria-label="Vora Labs"><title>Vora Labs</title><svg x="0" y="0" width="352" height="295" viewBox="${VIEWBOX}">${mark(left, right)}</svg><g font-family="Inter, 'Segoe UI', Arial, Helvetica, sans-serif" font-weight="900" font-size="96" letter-spacing="14"><text x="400" y="140" fill="${top}">VORA</text><text x="400" y="248" fill="${bottom}">LABS</text></g></svg>\n`;
out("public/brand/vora-labs-logo.svg", lockup(NAVY, BLUE, NAVY, BLUE));
out("public/brand/vora-labs-logo-light.svg", lockup("#FFFFFF", SKY, "#FFFFFF", SKY));

// ── raster icons ──────────────────────────────────────────────────────────────────────────────────────────────
const png = (size, radius) => sharp(Buffer.from(tile(size, radius)), { density: 384 }).resize(size, size).png().toBuffer();

// iOS applies its own rounding, so the apple icon is a full-bleed square.
out("src/app/apple-icon.png", await sharp(Buffer.from(tile(180, 0)), { density: 384 }).resize(180, 180).png().toBuffer());
out("public/brand/icon-192.png", await png(192, 14));
out("public/brand/icon-512.png", await png(512, 14));

// ICO container with embedded PNGs (supported by every browser since IE9).
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(s, s >= 32 ? 14 : 12)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = images.map((img, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(sizes[i] === 256 ? 0 : sizes[i], 0);
  e.writeUInt8(sizes[i] === 256 ? 0 : sizes[i], 1);
  e.writeUInt16LE(1, 4); // colour planes
  e.writeUInt16LE(32, 6); // bits per pixel
  e.writeUInt32LE(img.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += img.length;
  return e;
});
out("src/app/favicon.ico", Buffer.concat([header, ...entries, ...images]));

// ── Open Graph image (PNG: most social networks ignore SVG) ──────────────────────────────────────────────────────
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="#0B3B5B"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<circle cx="1040" cy="110" r="280" fill="${BLUE}" opacity=".16"/><circle cx="1130" cy="570" r="200" fill="#F97316" opacity=".16"/>
<svg x="80" y="84" width="104" height="87" viewBox="${VIEWBOX}">${mark("#FFFFFF", SKY)}</svg>
<g font-family="Inter, 'Segoe UI', Arial, Helvetica, sans-serif" font-weight="900">
<text x="208" y="118" font-size="30" letter-spacing="8" fill="#FFFFFF">VORA</text><text x="208" y="158" font-size="30" letter-spacing="8" fill="${SKY}">LABS</text>
<text x="80" y="340" font-size="78" font-weight="800" letter-spacing="-2" fill="#FFFFFF">Websites &amp; web apps</text>
<text x="80" y="430" font-size="78" font-weight="800" letter-spacing="-2" fill="${SKY}">that scale.</text>
<text x="80" y="520" font-size="28" font-weight="500" fill="#CBD5E1">Transparent USD pricing · Live demos · 13 languages</text></g></svg>`;
out("public/brand/og-default.svg", og);
out("public/brand/og-default.png", await sharp(Buffer.from(og), { density: 144 }).resize(1200, 630).png().toBuffer());
console.log("✔ Brand assets generated.");

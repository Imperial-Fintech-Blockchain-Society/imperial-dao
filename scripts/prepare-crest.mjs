// One-off: turns assets/brand/crest-source.svg into optimised static SVGs (public/brand)
// and the typed per-piece data module (components/crest/crest-data.ts).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { optimize } from "svgo";
import sharp from "sharp"; // already installed as a dependency of Next.js

const require = createRequire(import.meta.url);
const { svgPathBbox } = require("svg-path-bbox");

const src = readFileSync("assets/brand/crest-source.svg", "utf8");
const NAVY = "#0B1240";
const PAPER = "#f8f6f0";
const ROOT_VIEWBOX = src.match(/<svg[^>]*viewBox="([^"]+)"/)[1];
const LABEL = src.match(/<svg[^>]*aria-label="([^"]+)"/)[1];

const group = (id) => src.match(new RegExp(`<g id="${id}"[^>]*>([\\s\\S]*?)</g>`))[1];
const clipD = src.match(/<clipPath id="lettering"[^>]*><path[^>]*\sd="([^"]+)"/)[1];
const crestPaths = [...group("crest").matchAll(/<path\b[^>]*\/>/g)].map((m) => m[0]);
if (crestPaths.length !== 103) throw new Error(`expected 103 crest paths, got ${crestPaths.length}`);

// Bake transforms into path data; no merging, no id changes.
const bake = (svg, floatPrecision) =>
  optimize(svg, {
    plugins: [
      "convertTransform",
      { name: "convertPathData", params: { floatPrecision, applyTransforms: true, applyTransformsStroked: true } },
    ],
  }).data;
const pathD = (svg) => [...svg.matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]);

// Crest pieces: translate() baked in, precision 1 (coordinates are ~1472 wide).
const crestD = pathD(bake(`<svg xmlns="http://www.w3.org/2000/svg">${crestPaths.join("")}</svg>`, 1));
// Clip: the scale(8) is baked in, so it is in crest (root) coordinates.
const bakedClip = bake(
  `<svg xmlns="http://www.w3.org/2000/svg"><path transform="scale(8)" d="${clipD}"/></svg>`,
  1,
);
const clipBaked = pathD(bakedClip)[0];
if (/transform=/.test(bakedClip)) throw new Error("clip transform was not baked");

// Wordmark/tagline keep their scale(8) group transform; precision 2.
const text = (id) => {
  const inner = group(id);
  const out = bake(`<svg xmlns="http://www.w3.org/2000/svg"><g>${inner}</g></svg>`, 2);
  return out.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/^<g>|<\/g>$/g, "");
};
const wordmark = text("wordmark");
const tagline = text("tagline");

// Letter sub-paths of the clip = every sub-path after the outer rectangle. Measured on the
// original (absolute, Z-terminated) data, then scaled by the clip transform (8) into crest coordinates.
const subs = clipD.split(/(?<=Z)\s*/).filter(Boolean).slice(1);
const letters = subs.map((d) => svgPathBbox(d).map((n) => n * 8));

const boxes = crestD.map((d) => svgPathBbox(d));
const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const pieces = crestD.map((d, i) => {
  const b = boxes[i];
  const r = (n) => Math.round(n * 10) / 10;
  return {
    id: i,
    d,
    centre: { x: r((b[0] + b[2]) / 2), y: r((b[1] + b[3]) / 2) },
    clipped: letters.some((l) => hit(b, l)),
  };
});

const x0 = Math.floor(Math.min(...boxes.map((b) => b[0])));
const y0 = Math.floor(Math.min(...boxes.map((b) => b[1])));
const x1 = Math.ceil(Math.max(...boxes.map((b) => b[2])));
const y1 = Math.ceil(Math.max(...boxes.map((b) => b[3])));
const crestViewBox = `${x0} ${y0} ${x1 - x0} ${y1 - y0}`;
const origin = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
const maxDist = Math.max(...pieces.map((p) => Math.hypot(p.centre.x - origin.x, p.centre.y - origin.y)));

const clipDef = `<clipPath id="lettering" clipPathUnits="userSpaceOnUse"><path clip-rule="evenodd" d="${clipBaked}"/></clipPath>`;
const crestMarkup = (fill) =>
  `<g id="crest" fill="${fill}" clip-path="url(#lettering)">${crestD.map((d) => `<path d="${d}"/>`).join("")}</g>`;
const full = (fill) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ROOT_VIEWBOX}" width="736" height="1128" role="img" aria-label="${LABEL}"><defs>${clipDef}</defs>${crestMarkup(fill)}<g id="wordmark" fill="${fill}" transform="scale(8)">${wordmark}</g><g id="tagline" fill="${fill}" transform="scale(8)">${tagline}</g></svg>\n`;
const shield = (fill) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${crestViewBox}" role="img" aria-label="ImperialDAO crest"><defs>${clipDef}</defs>${crestMarkup(fill)}</svg>\n`;

// Small shield for 32 px (header) and the favicon: drop pieces whose bbox is under
// MIN_AREA (sub-pixel at that size) but keep the clipped banner pieces, and skip the
// lettering clip (illegible when small). Same viewBox as the full shield.
const MIN_AREA = 6000;
const keep = crestD.filter((d, i) => pieces[i].clipped || (boxes[i][2] - boxes[i][0]) * (boxes[i][3] - boxes[i][1]) >= MIN_AREA);
const shieldSmallBody = (fill) => `<g fill="${fill}">${keep.map((d) => `<path d="${d}"/>`).join("")}</g>`;
const shieldSmall = (fill) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${crestViewBox}" role="img" aria-label="ImperialDAO crest">${shieldSmallBody(fill)}</svg>\n`;
// Favicon: the small (simplified) navy shield, centred in a square on a transparent
// background. The crest is taller than wide, so the square pads it left and right.
const icon = () => {
  const [vx, vy, vw, vh] = crestViewBox.split(" ").map(Number);
  const side = vh;
  const tx = (side - vw) / 2 - vx;
  const ty = -vy;
  // Navy vanishes on dark browser chrome, so the crest turns paper there (Chrome, Edge and
  // Firefox honour prefers-color-scheme inside an SVG favicon).
  const dark = `<style>@media (prefers-color-scheme: dark) { .crest { fill: ${PAPER}; } }</style>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}">${dark}<g class="crest" fill="${NAVY}" transform="translate(${tx} ${ty})">${shieldSmallBody(NAVY).replace(` fill="${NAVY}"`, "")}</g></svg>\n`;
};

mkdirSync("public/brand", { recursive: true });
mkdirSync("components/crest", { recursive: true });
writeFileSync("public/brand/crest-full-navy.svg", full(NAVY));
writeFileSync("public/brand/crest-full-paper.svg", full(PAPER));
writeFileSync("public/brand/shield-navy.svg", shield(NAVY));
writeFileSync("public/brand/shield-small-navy.svg", shieldSmall(NAVY));
writeFileSync("app/icon.svg", icon());

// Open Graph / Twitter card: the full paper crest centred on navy, 1200x630.
// Next serves app/opengraph-image.png as og:image and twitter:image.
const OG_W = 1200;
const OG_H = 630;
const OG_CREST_H = 520;
const ogCrest = await sharp(Buffer.from(full(PAPER)))
  .resize({ height: OG_CREST_H })
  .png()
  .toBuffer();
const ogCrestMeta = await sharp(ogCrest).metadata();
await sharp({ create: { width: OG_W, height: OG_H, channels: 3, background: NAVY } })
  .composite([
    {
      input: ogCrest,
      left: Math.round((OG_W - ogCrestMeta.width) / 2),
      top: Math.round((OG_H - OG_CREST_H) / 2),
    },
  ])
  .png({ compressionLevel: 9 })
  .toFile("app/opengraph-image.png");
writeFileSync("app/opengraph-image.alt.txt", "ImperialDAO crest in paper white on navy: Act as one, prosper as many");

const ts = `// Generated by scripts/prepare-crest.mjs — do not edit
// Coordinates: all piece paths and letteringClipPath share the root SVG coordinate system
// (viewBox "${ROOT_VIEWBOX}"). The source's scale(8) on the clip and the per-piece translate()
// are already baked into the path data, so a piece with clipped: true can take
// clip-path="url(#lettering)" directly and the cut-out moves with the piece
// (clipPathUnits="userSpaceOnUse" resolves in the piece's own, possibly transformed, user space).
export const crestViewBox = ${JSON.stringify(crestViewBox)};
export const crestOrigin = ${JSON.stringify({ x: origin.x, y: origin.y })};
export const crestMaxDistance = ${Math.round(maxDist * 10) / 10};
export const letteringClipPath = ${JSON.stringify(clipBaked)};
export type CrestPiece = { id: number; d: string; centre: { x: number; y: number }; clipped: boolean };
export const crestPieces: CrestPiece[] = ${JSON.stringify(pieces)};
`;
writeFileSync("components/crest/crest-data.ts", ts);
console.log(`small shield keeps ${keep.length} pieces;`);
console.log(`pieces ${pieces.length}, clipped ${pieces.filter((p) => p.clipped).length}, letter subpaths ${letters.length}, viewBox ${crestViewBox}`);

// Pure geometry for the homepage division-card illustrations
// (components/art.tsx): the Trading order-book depth chart and the
// Engineering block chain. Both draw in a 520 x 170 viewBox, about the shape
// of the art area on a desktop card.

export const VIEW = { width: 520, height: 170 } as const;

/** Small seeded PRNG, so server and client render the same art. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Depth chart ----
// Price runs left to right with the mid price in the centre; each side steps
// outwards from a small spread gap. Height is cumulative order size.

export const DEPTH = {
  mid: 260,
  spread: 10,
  base: 160,
  top: 16,
  levels: 18,
} as const;

const STEP = (DEPTH.mid - DEPTH.spread) / DEPTH.levels;

export type Book = { bids: number[]; asks: number[] };
export type Side = "bid" | "ask";

/** Order sizes per price level, nearest the mid first. Size grows with
 * distance from the mid, with the odd large resting order (a "wall"). */
export function makeBook(seed: number, levels: number = DEPTH.levels): Book {
  const rand = mulberry32(seed);
  const side = () =>
    Array.from({ length: levels }, (_, i) => {
      const wall = rand() < 0.12 ? 2.4 : 1;
      return (0.5 + rand()) * (1 + i * 0.12) * wall;
    });
  return { bids: side(), asks: side() };
}

export function cumulative(sizes: readonly number[]): number[] {
  let total = 0;
  return sizes.map((s) => (total += s));
}

/** Headroom over the deeper side, so a breathing book rarely hits the top. */
export function maxDepthFor(book: Book): number {
  const last = (a: number[]) => a.at(-1) ?? 0;
  return (
    Math.max(last(cumulative(book.bids)), last(cumulative(book.asks))) * 1.2 ||
    1
  );
}

export function depthY(depth: number, maxDepth: number): number {
  const y = DEPTH.base - (depth / maxDepth) * (DEPTH.base - DEPTH.top);
  return Math.max(DEPTH.top, Math.min(DEPTH.base, y));
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Step outline of one side, from the spread gap out to the chart edge. */
export function sideLine(sizes: readonly number[], side: Side, maxDepth: number): string {
  const dir = side === "bid" ? -1 : 1;
  const x0 = DEPTH.mid + dir * DEPTH.spread;
  const cum = cumulative(sizes);
  let d = `M${x0} ${DEPTH.base}`;
  cum.forEach((c, i) => {
    d += `V${r1(depthY(c, maxDepth))}H${r1(x0 + dir * (i + 1) * STEP)}`;
  });
  return d;
}

/** The same outline closed down to the baseline, for the filled area. */
export function sideArea(sizes: readonly number[], side: Side, maxDepth: number): string {
  return `${sideLine(sizes, side, maxDepth)}V${DEPTH.base}Z`;
}

/** Side, cumulative depth and chart height under a viewBox x; null in the spread gap. */
export function depthAt(
  x: number,
  book: Book,
  maxDepth: number,
): { side: Side; depth: number; y: number } | null {
  const distance = Math.abs(x - DEPTH.mid) - DEPTH.spread;
  if (distance < 0) return null;
  const side: Side = x < DEPTH.mid ? "bid" : "ask";
  const sizes = side === "bid" ? book.bids : book.asks;
  const i = Math.min(sizes.length - 1, Math.floor(distance / STEP));
  const depth = cumulative(sizes)[i];
  return { side, depth, y: depthY(depth, maxDepth) };
}

// ---- Block chain ----
// Blocks sit on slots 88 px apart, ending at the dashed slot of the block
// being mined. The chain runs on past the left edge (the SVG is often wider
// than its viewBox), so the first slots are at negative x and the oldest
// block slides out of view.

export const CHAIN = {
  y: 85,
  size: 56,
  slots: [-140, -52, 36, 124, 212, 300, 388],
  pending: 476,
} as const;

/** Transaction rows drawn inside a block, as fractions of the row width. */
export function blockRows(height: number): number[] {
  const rand = mulberry32(height * 2654435761);
  return [0.55 + rand() * 0.45, 0.35 + rand() * 0.5, 0.25 + rand() * 0.45];
}

/** Heights after mining one block: the oldest drops off, the chain stays one
 * block per slot. */
export function mine(heights: readonly number[]): number[] {
  const next = (heights.at(-1) ?? 0) + 1;
  return [...heights.slice(1), next];
}

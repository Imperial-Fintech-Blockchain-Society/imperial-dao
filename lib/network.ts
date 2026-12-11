// Block-network backdrop for the hero: a jittered grid of small square blocks
// joined to their nearest neighbours. Pure geometry, no DOM, so it is tested
// in node and drawn by components/hero/block-network.tsx.

export type NetNode = { x: number; y: number; size: number };
export type NetLink = { a: number; b: number };

export const MAX_NODES = 160;
const MAX_DEGREE = 3;
const LINK_REACH = 1.6; // links join nodes within LINK_REACH * spacing
const JITTER = 0.3; // fraction of a cell a node may sit off its centre
const MIN_SIZE = 3;
const MAX_SIZE = 6;
const DRIFT = 2; // px per axis, so at most 2√2 ≈ 2.83 px in all

/** Small seeded PRNG (mulberry32): same seed, same sequence. */
function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/**
 * Jittered grid over a width × height area. Spacing grows past `spacing`
 * on big areas so there are never more than MAX_NODES nodes. Each node links
 * to neighbours within 1.6 × spacing, shortest first, at most 3 links each.
 */
export function buildNetwork(
  width: number,
  height: number,
  seed = 1,
  spacing = 96,
): { nodes: NetNode[]; links: NetLink[] } {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  let s = Math.max(1, spacing);
  let cols = Math.max(1, Math.ceil(w / s));
  let rows = Math.max(1, Math.ceil(h / s));
  while (cols * rows > MAX_NODES) {
    s *= 1.05;
    cols = Math.max(1, Math.ceil(w / s));
    rows = Math.max(1, Math.ceil(h / s));
  }
  const cw = w / cols;
  const ch = h / rows;

  const rand = random(seed);
  const nodes: NetNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5 + (rand() * 2 - 1) * JITTER) * cw;
      const y = (r + 0.5 + (rand() * 2 - 1) * JITTER) * ch;
      nodes.push({
        x: clamp(x, 0, w),
        y: clamp(y, 0, h),
        size: MIN_SIZE + rand() * (MAX_SIZE - MIN_SIZE),
      });
    }
  }

  // Candidate pairs within reach, shortest first; keep a pair while both ends
  // still have room. n ≤ 160, so the O(n²) pass is cheap (resize only).
  const reach = LINK_REACH * s;
  const pairs: { a: number; b: number; d: number }[] = [];
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
      if (d <= reach) pairs.push({ a, b, d });
    }
  }
  pairs.sort((p, q) => p.d - q.d || p.a - q.a || p.b - q.b);
  const degree = new Array<number>(nodes.length).fill(0);
  const links: NetLink[] = [];
  for (const { a, b } of pairs) {
    if (degree[a] >= MAX_DEGREE || degree[b] >= MAX_DEGREE) continue;
    degree[a]++;
    degree[b]++;
    links.push({ a, b });
  }
  return { nodes, links };
}

/**
 * How lit a node is by the cursor: 1 at the cursor, easing (smoothstep) to 0
 * at `radius` px and beyond, and 0 with no cursor.
 */
export function nodeIntensity(
  node: { x: number; y: number },
  cursor: { x: number; y: number } | null,
  radius = 200,
): number {
  if (!cursor || radius <= 0) return 0;
  const d = Math.hypot(node.x - cursor.x, node.y - cursor.y);
  if (d >= radius) return 0;
  const t = 1 - d / radius;
  return t * t * (3 - 2 * t);
}

/** Idle drift for node `index` at `timeMs`: slow sines with a seeded phase, ≤ 3 px. */
export function driftOffset(
  index: number,
  timeMs: number,
): { x: number; y: number } {
  const rand = random(index * 7919 + 17);
  // Periods of 9–15 s per axis, so neighbours never move in step.
  const wx = (2 * Math.PI) / (9000 + rand() * 6000);
  const wy = (2 * Math.PI) / (9000 + rand() * 6000);
  const px = rand() * 2 * Math.PI;
  const py = rand() * 2 * Math.PI;
  return {
    x: DRIFT * Math.sin(timeMs * wx + px),
    y: DRIFT * Math.sin(timeMs * wy + py),
  };
}

/**
 * Navy alphas. `node`/`link` idle, rising to `nodeLit`/`linkLit` at the
 * cursor. Text never sits on any of it: the hero copy and captions sit in
 * soft clearings (rectMaskFactor) where nothing is drawn.
 */
export const NET_ALPHA = {
  node: 0.14,
  link: 0.08,
  nodeLit: 0.55,
  linkLit: 0.3,
} as const;

/**
 * Soft clear zone: 0 inside the ellipse, easing (smoothstep) to 1 at
 * `feather` px beyond its edge. The distance outside is measured along the
 * ray from the centre, which is exact on the axes and close enough elsewhere.
 */
export function maskFactor(
  point: { x: number; y: number },
  ellipse: { cx: number; cy: number; rx: number; ry: number },
  feather = 120,
): number {
  const dx = point.x - ellipse.cx;
  const dy = point.y - ellipse.cy;
  const d = Math.hypot(dx, dy);
  if (d === 0) return 0;
  const r = Math.hypot(
    dx / Math.max(ellipse.rx, 1e-9),
    dy / Math.max(ellipse.ry, 1e-9),
  );
  if (r <= 1) return 0;
  if (feather <= 0) return 1;
  const t = Math.min(1, (d * (1 - 1 / r)) / feather);
  return t * t * (3 - 2 * t);
}

/**
 * Soft clearing around a rounded rect: 0 inside it, easing (smoothstep) to 1
 * at `feather` px beyond its edge. Uses the exact distance to the rounded
 * rect, so the fade follows the corners. Zero-size rects act as a point.
 */
export function rectMaskFactor(
  point: { x: number; y: number },
  rect: { x: number; y: number; w: number; h: number; r?: number },
  feather = 120,
): number {
  const hw = Math.max(0, rect.w) / 2;
  const hh = Math.max(0, rect.h) / 2;
  const r = clamp(rect.r ?? 0, 0, Math.min(hw, hh));
  const qx = Math.abs(point.x - (rect.x + hw)) - (hw - r);
  const qy = Math.abs(point.y - (rect.y + hh)) - (hh - r);
  const d =
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r;
  if (d <= 0) return 0;
  if (feather <= 0) return 1;
  const t = Math.min(1, d / feather);
  return t * t * (3 - 2 * t);
}

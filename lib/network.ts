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

export type NetRect = { x: number; y: number; w: number; h: number };
export type Network = { nodes: NetNode[]; links: NetLink[]; reach?: number };

/**
 * Greedy linking: candidate pairs within `reach` that `allowed` accepts,
 * shortest first, kept while both ends have fewer than 3 links. n ≤ 160, so
 * the O(n²) pass is cheap (it runs on resize and re-measure only).
 */
function linkNodes(
  nodes: NetNode[],
  reach: number,
  allowed: (a: NetNode, b: NetNode) => boolean = () => true,
): NetLink[] {
  const pairs: { a: number; b: number; d: number }[] = [];
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
      if (d <= reach && allowed(nodes[a], nodes[b])) pairs.push({ a, b, d });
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
  return links;
}

/**
 * Jittered grid over a width × height area. Spacing grows past `spacing`
 * on big areas so there are never more than MAX_NODES nodes. Each node links
 * to neighbours within 1.6 × spacing, shortest first, at most 3 links each.
 * `reach` is that link distance, for re-linking after exclusion.
 */
export function buildNetwork(
  width: number,
  height: number,
  seed = 1,
  spacing = 96,
): Network & { reach: number } {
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
  const reach = LINK_REACH * s;
  return { nodes, links: linkNodes(nodes, reach), reach };
}

/**
 * Whether segment a–b touches the rect (edges and corners count). Liang–
 * Barsky clipping; a zero-length segment is a point-in-rect test.
 */
export function segmentIntersectsRect(
  a: { x: number; y: number },
  b: { x: number; y: number },
  rect: NetRect,
): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let t0 = 0;
  let t1 = 1;
  const edges: [number, number][] = [
    [-dx, a.x - rect.x],
    [dx, rect.x + rect.w - a.x],
    [-dy, a.y - rect.y],
    [dy, rect.y + rect.h - a.y],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false; // parallel to this edge and outside it
    } else {
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return true;
}

/**
 * Drops nodes with no links and remaps link indices. Removing a degree-0
 * node removes no links, so this never strands another node. `ids` maps
 * each kept node to its index in the input.
 */
function pruneIsolated(
  nodes: NetNode[],
  links: NetLink[],
): { nodes: NetNode[]; links: NetLink[]; ids: number[] } {
  const degree = new Array<number>(nodes.length).fill(0);
  for (const l of links) {
    degree[l.a]++;
    degree[l.b]++;
  }
  const remap = new Array<number>(nodes.length).fill(-1);
  const ids: number[] = [];
  nodes.forEach((_, i) => {
    if (degree[i] === 0) return;
    remap[i] = ids.length;
    ids.push(i);
  });
  return {
    nodes: ids.map((i) => nodes[i]),
    links: links.map((l) => ({ a: remap[l.a], b: remap[l.b] })),
    ids,
  };
}

/**
 * Routes the mesh around rects (text): drops every node whose square, grown
 * by `margin` (the idle drift), touches a rect, and every node `keep`
 * rejects; then re-links the rest so no link passes behind a rect (also
 * grown by `margin`) and nodes beside the text link to their nearest valid
 * neighbours, up to 3 each. `allowLink` can veto more links. Nodes left with
 * no links (every neighbour was across text) are dropped too, so no block sits
 * alone. `ids` gives each kept node's index in `net.nodes` (to key per-node
 * state such as drift).
 */
export function excludeFromNetwork(
  net: Network,
  rects: NetRect[],
  opts: {
    margin?: number;
    reach?: number;
    keep?: (n: NetNode) => boolean;
    allowLink?: (a: NetNode, b: NetNode) => boolean;
  } = {},
): Network & { ids: number[] } {
  const m = opts.margin ?? 0;
  const reach = opts.reach ?? net.reach ?? LINK_REACH * 96;
  const grown = rects.map((r) => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m }));
  const keptIds: number[] = [];
  net.nodes.forEach((n, i) => {
    if (opts.keep && !opts.keep(n)) return;
    const half = n.size / 2;
    const blocked = grown.some(
      (r) =>
        n.x + half >= r.x &&
        n.x - half <= r.x + r.w &&
        n.y + half >= r.y &&
        n.y - half <= r.y + r.h,
    );
    if (!blocked) keptIds.push(i);
  });
  const kept = keptIds.map((i) => net.nodes[i]);
  const linked = linkNodes(
    kept,
    reach,
    (a, b) =>
      (!opts.allowLink || opts.allowLink(a, b)) &&
      grown.every((r) => !segmentIntersectsRect(a, b, r)),
  );
  const { nodes, links, ids } = pruneIsolated(kept, linked);
  return { nodes, links, reach, ids: ids.map((i) => keptIds[i]) };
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

const DRIFT_HOLD = 5000; // ms the drift runs at full strength
const DRIFT_EASE = 1000; // ms it then takes to come to rest

/** Strength of the idle drift `clockMs` after it starts: 1 for 5 s, then eased to 0 over 1 s. */
export function driftFactor(clockMs: number): number {
  return Math.min(1, Math.max(0, 1 - (clockMs - DRIFT_HOLD) / DRIFT_EASE));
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
 * cursor. Text never sits on any of it: the mesh is routed around the hero
 * text (excludeFromNetwork), so nothing is drawn behind it.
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


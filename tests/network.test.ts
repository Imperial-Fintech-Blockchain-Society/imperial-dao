import { test } from "node:test";
import assert from "node:assert/strict";
import {
  NET_ALPHA,
  buildNetwork,
  driftFactor,
  driftOffset,
  maskFactor,
  nodeIntensity,
  excludeFromNetwork,
  segmentIntersectsRect,
} from "../lib/network.ts";

test("network is deterministic", () => {
  assert.deepEqual(buildNetwork(1200, 700, 3), buildNetwork(1200, 700, 3));
});
test("nodes stay inside the area and are capped", () => {
  const { nodes } = buildNetwork(4000, 3000);
  assert.ok(nodes.length > 0 && nodes.length <= 160);
  assert.ok(nodes.every((n) => n.x >= 0 && n.x <= 4000 && n.y >= 0 && n.y <= 3000 && n.size >= 3 && n.size <= 6));
});
test("links are unique, ordered and at most 3 per node", () => {
  const { nodes, links } = buildNetwork(1200, 700);
  const seen = new Set(links.map((l) => `${l.a}-${l.b}`));
  assert.equal(seen.size, links.length);
  assert.ok(links.every((l) => l.a < l.b && l.b < nodes.length));
  const degree = new Map<number, number>();
  for (const l of links) for (const i of [l.a, l.b]) degree.set(i, (degree.get(i) ?? 0) + 1);
  assert.ok([...degree.values()].every((d) => d <= 3));
});
test("intensity is 1 at the cursor, 0 beyond radius or with no cursor", () => {
  assert.equal(nodeIntensity({ x: 5, y: 5 }, { x: 5, y: 5 }), 1);
  assert.equal(nodeIntensity({ x: 0, y: 0 }, { x: 500, y: 0 }), 0);
  assert.equal(nodeIntensity({ x: 0, y: 0 }, null), 0);
});
test("tiny or zero-size areas do not crash", () => {
  assert.doesNotThrow(() => buildNetwork(0, 0));
});

// Additions beyond the brief.
test("links join near neighbours only and the mesh is connected enough to read", () => {
  const { nodes, links } = buildNetwork(1200, 700);
  assert.ok(links.length >= nodes.length); // a mesh, not scattered pairs
  // Spacing grows only past the cap, so the default 96 px holds here.
  for (const l of links) {
    const d = Math.hypot(nodes[l.a].x - nodes[l.b].x, nodes[l.a].y - nodes[l.b].y);
    assert.ok(d <= 1.6 * 96 + 1e-9, `link of ${d.toFixed(1)} px`);
  }
});
test("intensity falls off monotonically inside the radius", () => {
  const at = (d: number) => nodeIntensity({ x: d, y: 0 }, { x: 0, y: 0 });
  assert.ok(at(50) > at(100) && at(100) > at(150) && at(150) > at(199));
  assert.equal(at(200), 0);
  assert.equal(nodeIntensity({ x: 90, y: 0 }, { x: 0, y: 0 }, 80), 0);
});
test("idle drift never exceeds 3 px", () => {
  for (let i = 0; i < 160; i++)
    for (let t = 0; t < 60000; t += 997) {
      const o = driftOffset(i, t);
      assert.ok(Math.hypot(o.x, o.y) <= 3);
    }
});
test("drift holds for 5 s, then eases to rest by 6 s and stays there", () => {
  assert.equal(driftFactor(0), 1);
  assert.equal(driftFactor(5000), 1);
  assert.ok(Math.abs(driftFactor(5500) - 0.5) < 1e-9);
  assert.equal(driftFactor(6000), 0);
  assert.equal(driftFactor(60000), 0);
  // Never rises again, never leaves 0..1.
  let prev = 1;
  for (let t = 0; t <= 8000; t += 100) {
    const f = driftFactor(t);
    assert.ok(f >= 0 && f <= 1 && f <= prev);
    prev = f;
  }
});
test("alphas stay at the brief's caps, and no quiet layer is drawn under text", () => {
  assert.ok(NET_ALPHA.node <= 0.14 && NET_ALPHA.link <= 0.08);
  assert.ok(NET_ALPHA.nodeLit <= 0.55 && NET_ALPHA.linkLit <= 0.3);
  // Nothing is drawn behind text: the mesh is routed around it.
  assert.ok(!("nodeQuiet" in NET_ALPHA) && !("linkQuiet" in NET_ALPHA));
});

// Soft clear zone around the crest.
const crest = { cx: 500, cy: 300, rx: 200, ry: 250 };
test("mask is 0 at the centre of the crest ellipse", () => {
  assert.equal(maskFactor({ x: 500, y: 300 }, crest), 0);
  assert.equal(maskFactor({ x: 690, y: 300 }, crest), 0); // still inside
});
test("mask is 1 far away", () => {
  assert.equal(maskFactor({ x: 1500, y: 300 }, crest), 1);
  assert.equal(maskFactor({ x: 500 + 200 + 120, y: 300 }, crest), 1); // at the feather distance
});
test("mask is strictly between 0 and 1 inside the feather band, and monotonic", () => {
  const at = (dx: number) => maskFactor({ x: 700 + dx, y: 300 }, crest);
  for (const dx of [10, 60, 110]) assert.ok(at(dx) > 0 && at(dx) < 1, `at ${dx}: ${at(dx)}`);
  assert.ok(at(10) < at(60) && at(60) < at(110));
  assert.ok(maskFactor({ x: 500, y: 300 + 250 + 60 }, crest) > 0 && maskFactor({ x: 500, y: 300 + 250 + 60 }, crest) < 1);
  assert.equal(maskFactor({ x: 760, y: 300 }, crest, 60), 1); // custom feather
});
test("mask is finite for a zero-radius ellipse", () => {
  const dot = { cx: 10, cy: 10, rx: 0, ry: 0 };
  for (const p of [{ x: 10, y: 10 }, { x: 50, y: 10 }, { x: 500, y: 500 }]) {
    const m = maskFactor(p, dot);
    assert.ok(Number.isFinite(m) && m >= 0 && m <= 1, `${m}`);
  }
  assert.equal(maskFactor({ x: 500, y: 500 }, dot), 1);
});

// Routing the mesh around text.
const box = { x: 100, y: 100, w: 200, h: 50 };
test("segments fully outside a rect do not intersect it", () => {
  assert.equal(segmentIntersectsRect({ x: 0, y: 0 }, { x: 90, y: 300 }, box), false);
  assert.equal(segmentIntersectsRect({ x: 0, y: 90 }, { x: 400, y: 90 }, box), false); // above
  assert.equal(segmentIntersectsRect({ x: 50, y: 50 }, { x: 140, y: 95 }, box), false); // ends short
  assert.equal(segmentIntersectsRect({ x: 60, y: 130 }, { x: 130, y: 60 }, box), false); // passes the corner
});
test("segments crossing or inside a rect intersect it", () => {
  assert.equal(segmentIntersectsRect({ x: 0, y: 125 }, { x: 400, y: 125 }, box), true); // straight through
  assert.equal(segmentIntersectsRect({ x: 150, y: 0 }, { x: 160, y: 300 }, box), true);
  assert.equal(segmentIntersectsRect({ x: 50, y: 50 }, { x: 150, y: 120 }, box), true); // ends inside
  assert.equal(segmentIntersectsRect({ x: 120, y: 110 }, { x: 280, y: 140 }, box), true); // fully inside
});
test("touching a corner or an edge counts as intersecting", () => {
  assert.equal(segmentIntersectsRect({ x: 50, y: 150 }, { x: 150, y: 50 }, box), true); // through the corner (100,100)
  assert.equal(segmentIntersectsRect({ x: 0, y: 100 }, { x: 100, y: 100 }, box), true); // ends on the corner
  assert.equal(segmentIntersectsRect({ x: 0, y: 150 }, { x: 400, y: 150 }, box), true); // along the bottom edge
});
test("zero-length segments intersect only when the point is in the rect", () => {
  assert.equal(segmentIntersectsRect({ x: 150, y: 120 }, { x: 150, y: 120 }, box), true);
  assert.equal(segmentIntersectsRect({ x: 50, y: 50 }, { x: 50, y: 50 }, box), false);
  assert.equal(segmentIntersectsRect({ x: 300, y: 150 }, { x: 300, y: 150 }, box), true); // on the corner
});

// Text-like boxes: three headline lines and two buttons.
const textBoxes = [
  { x: 80, y: 120, w: 420, h: 110 },
  { x: 80, y: 230, w: 230, h: 110 },
  { x: 80, y: 340, w: 600, h: 110 },
  { x: 80, y: 500, w: 200, h: 80 },
  { x: 300, y: 510, w: 160, h: 60 },
];
const routed = excludeFromNetwork(buildNetwork(1200, 700, 1), textBoxes, { margin: 3 });
const inflate = (r: { x: number; y: number; w: number; h: number }, m: number) => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });
test("no node square lies inside any text box (with the drift margin)", () => {
  assert.ok(routed.nodes.length > 40);
  for (const n of routed.nodes)
    for (const r of textBoxes) {
      const g = inflate(r, 3 + n.size / 2);
      assert.ok(!(n.x >= g.x && n.x <= g.x + g.w && n.y >= g.y && n.y <= g.y + g.h), `node ${n.x},${n.y}`);
    }
});
test("no link passes behind a text box; links stay unique, ordered and at most 3 per node", () => {
  const { nodes, links } = routed;
  for (const l of links)
    for (const r of textBoxes)
      assert.equal(segmentIntersectsRect(nodes[l.a], nodes[l.b], inflate(r, 3)), false);
  assert.equal(new Set(links.map((l) => `${l.a}-${l.b}`)).size, links.length);
  assert.ok(links.every((l) => l.a < l.b && l.b < nodes.length));
  const degree = new Array(nodes.length).fill(0);
  for (const l of links) { degree[l.a]++; degree[l.b]++; }
  assert.ok(degree.every((d) => d <= 3));
});
test("nodes next to the text keep links to their nearest valid neighbours", () => {
  const { nodes, links } = routed;
  const degree = new Array(nodes.length).fill(0);
  for (const l of links) { degree[l.a]++; degree[l.b]++; }
  const near = nodes
    .map((n, i) => ({ n, i }))
    .filter(({ n }) => textBoxes.some((r) => n.x > r.x - 60 && n.x < r.x + r.w + 60 && n.y > r.y - 60 && n.y < r.y + r.h + 60));
  assert.ok(near.length > 5);
  for (const { n, i } of near) assert.ok(degree[i] >= 1, `isolated node at ${n.x.toFixed(0)},${n.y.toFixed(0)}`);
  // Re-linking keeps the mesh about as dense as before exclusion.
  assert.ok(links.length >= nodes.length);
});
test("a keep predicate removes more nodes and the rest re-link", () => {
  const net = buildNetwork(1200, 700, 1);
  const kept = excludeFromNetwork(net, [], { keep: (n) => n.x > 600 });
  assert.ok(kept.nodes.every((n) => n.x > 600) && kept.links.length > 0);
  assert.deepEqual(excludeFromNetwork(buildNetwork(0, 0), textBoxes).links, []);
});
test("nodes stranded by text are pruned; links are remapped and ids keep the grid index", () => {
  // A at the far left can only reach B, C or D across the bar, so routing strands it.
  const net = {
    nodes: [
      { x: 0, y: 0, size: 4 }, // A: stranded
      { x: 100, y: 0, size: 4 },
      { x: 200, y: 0, size: 4 },
      { x: 100, y: 80, size: 4 },
    ],
    links: [],
    reach: 300,
  };
  const bar = [{ x: 20, y: -50, w: 40, h: 100 }];
  const out = excludeFromNetwork(net, bar);
  assert.deepEqual(out.ids, [1, 2, 3]);
  assert.deepEqual(out.nodes, net.nodes.slice(1));
  const degree = new Array(out.nodes.length).fill(0);
  for (const l of out.links) {
    assert.ok(l.a < l.b && l.b < out.nodes.length);
    assert.equal(segmentIntersectsRect(out.nodes[l.a], out.nodes[l.b], bar[0]), false);
    degree[l.a]++;
    degree[l.b]++;
  }
  assert.ok(degree.every((d) => d > 0), "no degree-0 nodes after pruning");
});
test("routing a real grid around text leaves no isolated nodes", () => {
  const out = excludeFromNetwork(buildNetwork(1200, 700, 1), textBoxes, { margin: 3 });
  const degree = new Array(out.nodes.length).fill(0);
  for (const l of out.links) {
    assert.ok(l.a < l.b && l.b < out.nodes.length);
    degree[l.a]++;
    degree[l.b]++;
  }
  assert.ok(degree.every((d) => d > 0));
  assert.equal(out.ids?.length, out.nodes.length);
});
test("an allowLink filter blocks links, and nodes it strands are pruned too", () => {
  const net = buildNetwork(1200, 700, 1);
  const left = excludeFromNetwork(net, [], { allowLink: (a, b) => a.x < 600 && b.x < 600 });
  assert.ok(left.nodes.length > 0 && left.nodes.every((n) => n.x < 600));
  assert.ok(left.links.every((l) => left.nodes[l.a].x < 600 && left.nodes[l.b].x < 600));
  assert.deepEqual(excludeFromNetwork(net, [], { allowLink: () => false }).nodes, []);
});

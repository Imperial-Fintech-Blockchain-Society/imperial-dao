import { test } from "node:test";
import assert from "node:assert/strict";
import {
  NET_ALPHA,
  buildNetwork,
  driftOffset,
  maskFactor,
  nodeIntensity,
  rectMaskFactor,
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
test("alphas stay at the brief's caps, and no quiet layer is drawn under text", () => {
  assert.ok(NET_ALPHA.node <= 0.14 && NET_ALPHA.link <= 0.08);
  assert.ok(NET_ALPHA.nodeLit <= 0.55 && NET_ALPHA.linkLit <= 0.3);
  // Text sits inside soft clearings where the canvas draws nothing at all.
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

// Soft clearing around the hero copy block (and small captions).
const copy = { x: 100, y: 50, w: 600, h: 400, r: 24 };
test("rect mask is 0 across the whole padded box, so text never has blocks under it", () => {
  for (let x = copy.x; x <= copy.x + copy.w; x += 10)
    for (let y = copy.y + copy.r; y <= copy.y + copy.h - copy.r; y += 10)
      assert.equal(rectMaskFactor({ x, y }, copy), 0, `${x},${y}`);
  for (let x = copy.x + copy.r; x <= copy.x + copy.w - copy.r; x += 10)
    for (const y of [copy.y, copy.y + copy.h])
      assert.equal(rectMaskFactor({ x, y }, copy), 0, `${x},${y}`);
  // Inside the corner arc too.
  assert.equal(rectMaskFactor({ x: copy.x + 8, y: copy.y + 8 }, copy), 0);
});
test("rect mask is 1 at or beyond the feather distance", () => {
  assert.equal(rectMaskFactor({ x: copy.x + copy.w + 120, y: 250 }, copy), 1);
  assert.equal(rectMaskFactor({ x: 400, y: copy.y - 200 }, copy), 1);
  assert.equal(rectMaskFactor({ x: 2000, y: 2000 }, copy), 1);
  assert.equal(rectMaskFactor({ x: copy.x + copy.w + 60, y: 250 }, copy, 60), 1);
});
test("rect mask rises smoothly and monotonically through the feather band", () => {
  const at = (d: number) => rectMaskFactor({ x: copy.x + copy.w + d, y: 250 }, copy);
  let prev = 0;
  for (let d = 5; d < 120; d += 5) {
    const m = at(d);
    assert.ok(m > prev && m < 1, `at ${d}: ${m}`);
    prev = m;
  }
  // Smooth: no jump between neighbouring samples.
  for (let d = 0; d < 120; d++) assert.ok(at(d + 1) - at(d) < 0.03);
  // The rounded corner is outside the shape, but only just.
  const corner = rectMaskFactor({ x: copy.x, y: copy.y }, copy);
  assert.ok(corner > 0 && corner < 0.05, `${corner}`);
});
test("rect mask is finite for zero-size rects and odd radii", () => {
  const dot = { x: 10, y: 10, w: 0, h: 0 };
  for (const p of [{ x: 10, y: 10 }, { x: 70, y: 10 }, { x: 500, y: 500 }]) {
    const m = rectMaskFactor(p, dot);
    assert.ok(Number.isFinite(m) && m >= 0 && m <= 1, `${m}`);
  }
  assert.equal(rectMaskFactor({ x: 500, y: 500 }, dot), 1);
  const m = rectMaskFactor({ x: 0, y: 0 }, { x: 10, y: 10, w: 0, h: 0, r: 50 });
  assert.ok(Number.isFinite(m));
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { NET_ALPHA, buildNetwork, driftOffset, maskFactor, nodeIntensity } from "../lib/network.ts";
import { palette, contrastRatio } from "../lib/theme.ts";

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
test("alphas stay at the brief's caps, and text zones keep every text colour AA", () => {
  assert.ok(NET_ALPHA.node <= 0.14 && NET_ALPHA.link <= 0.08);
  assert.ok(NET_ALPHA.nodeLit <= 0.55 && NET_ALPHA.linkLit <= 0.3);
  // Under text only quiet nodes draw (no links: overlapping strokes add up),
  // and nodes never overlap, so one quiet node is the worst case.
  assert.ok(!("linkQuiet" in NET_ALPHA));
  const worst = NET_ALPHA.nodeQuiet;
  const hex = (n: number) => n.toString(16).padStart(2, "0");
  const mix = (a: number) => {
    const p = [0xf8, 0xf6, 0xf0];
    const n = [0x0b, 0x12, 0x40];
    return "#" + p.map((v, i) => hex(Math.round(v * (1 - a) + n[i] * a))).join("");
  };
  for (const fg of [palette.muted, palette.ink, palette.navy])
    assert.ok(contrastRatio(fg, mix(worst)) >= 4.5, `${fg} over the quiet layer`);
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

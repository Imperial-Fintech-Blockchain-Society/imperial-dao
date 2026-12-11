import { test } from "node:test";
import assert from "node:assert/strict";
import {
  motionMode,
  scatterFor,
  depthFor,
  parallaxOffset,
  magneticOffset,
  repelOffset,
} from "../lib/motion.ts";

test("reduced motion always wins", () => {
  assert.equal(motionMode({ reducedMotion: true, canHover: true, finePointer: true }), "static");
});
test("touch-only devices assemble but skip cursor effects", () => {
  assert.equal(motionMode({ reducedMotion: false, canHover: false, finePointer: false }), "assemble-only");
});
test("hybrid laptop with a fine pointer gets full motion", () => {
  assert.equal(motionMode({ reducedMotion: false, canHover: true, finePointer: true }), "full");
});
test("scatter is deterministic so server and client agree", () => {
  assert.deepEqual(scatterFor(7), scatterFor(7));
  assert.notDeepEqual(scatterFor(7), scatterFor(8));
});
test("scatter stays within bounds", () => {
  for (let i = 0; i < 200; i++) {
    const s = scatterFor(i);
    assert.ok(Math.hypot(s.x, s.y) <= 220 && Math.hypot(s.x, s.y) >= 40);
    assert.ok(Math.abs(s.rotate) <= 25);
    assert.ok(s.opacity >= 0 && s.opacity <= 0.4);
  }
});
test("depth is 0 at the centre, 1 at maxDistance, clamped beyond", () => {
  assert.equal(depthFor({ x: 0, y: 0 }, { x: 0, y: 0 }, 100), 0);
  assert.equal(depthFor({ x: 100, y: 0 }, { x: 0, y: 0 }, 100), 1);
  assert.equal(depthFor({ x: 500, y: 0 }, { x: 0, y: 0 }, 100), 1);
});
test("parallax never exceeds 12px and follows the pointer", () => {
  const o = parallaxOffset({ x: 1, y: -1 }, 1);
  assert.ok(o.x > 0 && o.y < 0);
  assert.ok(Math.abs(o.x) <= 12 && Math.abs(o.y) <= 12);
  assert.deepEqual(parallaxOffset({ x: 1, y: 1 }, 0), { x: 0, y: 0 });
});
test("magnetic pull is zero outside the radius and capped inside", () => {
  const rect = { left: 0, top: 0, width: 100, height: 40 };
  assert.deepEqual(magneticOffset({ x: 500, y: 500 }, rect), { x: 0, y: 0 });
  const o = magneticOffset({ x: 90, y: 20 }, rect);
  assert.ok(o.x > 0 && o.x <= 10);
});
test("repel is zero outside the radius", () => {
  assert.deepEqual(repelOffset({ x: 0, y: 0 }, { x: 1000, y: 0 }, 1), { x: 0, y: 0, rotate: 0 });
});
test("repel pushes away from the cursor, stronger when closer", () => {
  const near = repelOffset({ x: 50, y: 0 }, { x: 0, y: 0 }, 2);
  const far = repelOffset({ x: 200, y: 0 }, { x: 0, y: 0 }, 2);
  assert.ok(near.x > far.x && far.x > 0 && Math.abs(near.y) < 1e-9);
  assert.ok(near.x <= 140);
});
test("repel rotation is capped and its sign follows the id", () => {
  const a = repelOffset({ x: 10, y: 0 }, { x: 0, y: 0 }, 4);
  const b = repelOffset({ x: 10, y: 0 }, { x: 0, y: 0 }, 5);
  assert.ok(a.rotate > 0 && b.rotate < 0 && Math.abs(a.rotate) <= 18);
});
test("repel at the exact cursor point is finite and deterministic", () => {
  const r = repelOffset({ x: 0, y: 0 }, { x: 0, y: 0 }, 7);
  assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Math.hypot(r.x, r.y) > 0);
  assert.deepEqual(r, repelOffset({ x: 0, y: 0 }, { x: 0, y: 0 }, 7));
});

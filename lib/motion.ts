export type MotionMode = "full" | "assemble-only" | "static";

const MAX_MAGNETIC_PX = 10;

// Avoid -0 leaking out of the maths (assert.deepEqual distinguishes -0 from 0).
const clean = (v: number) => (v === 0 ? 0 : v);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function motionMode(p: {
  reducedMotion: boolean;
  canHover: boolean;
  finePointer: boolean;
}): MotionMode {
  if (p.reducedMotion) return "static";
  if (p.canHover && p.finePointer) return "full";
  return "assemble-only";
}

// mulberry32: small, fast, seedable PRNG returning floats in [0, 1).
function seededRandom(state: number): () => number {
  let a = state >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function scatterFor(
  index: number,
  seed = 1,
): { x: number; y: number; rotate: number; opacity: number } {
  const next = seededRandom(seed * 9973 + index);
  const angle = next() * Math.PI * 2;
  const distance = 40 + next() * 180; // 40..220 px
  const rotate = (next() * 2 - 1) * 25; // -25..25 degrees
  const opacity = next() * 0.4; // 0..0.4
  return {
    x: clean(Math.cos(angle) * distance),
    y: clean(Math.sin(angle) * distance),
    rotate: clean(rotate),
    opacity: clean(opacity),
  };
}

// 0 at the centre, rising linearly to 1 at maxDistance, clamped beyond.
export function depthFor(
  centre: { x: number; y: number },
  origin: { x: number; y: number },
  maxDistance: number,
): number {
  const d = Math.hypot(centre.x - origin.x, centre.y - origin.y);
  return clean(clamp(d / maxDistance, 0, 1));
}

// pointer is normalised to -1..1 on each axis.
export function parallaxOffset(
  pointer: { x: number; y: number },
  depth: number,
  maxPx = 12,
): { x: number; y: number } {
  const k = clamp(depth, 0, 1) * maxPx;
  return {
    x: clean(clamp(pointer.x, -1, 1) * k),
    y: clean(clamp(pointer.y, -1, 1) * k),
  };
}

// Pulls an element towards the pointer while it is within `radius` px of the
// element centre. Pull fades to zero at the radius and is capped at 10 px.
export function magneticOffset(
  pointer: { x: number; y: number },
  rect: { left: number; top: number; width: number; height: number },
  strength = 0.25,
  radius = 80,
): { x: number; y: number } {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = pointer.x - cx;
  const dy = pointer.y - cy;
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance >= radius) return { x: 0, y: 0 };

  const falloff = 1 - distance / radius;
  let x = dx * strength * falloff;
  let y = dy * strength * falloff;
  const magnitude = Math.hypot(x, y);
  if (magnitude > MAX_MAGNETIC_PX) {
    const scale = MAX_MAGNETIC_PX / magnitude;
    x *= scale;
    y *= scale;
  }
  return { x: clean(x), y: clean(y) };
}

const MAX_REPEL_ROTATE = 18;

// Pushes a piece directly away from the cursor while the cursor is within
// `radius` of the piece centre (both in crest viewBox units). Push and
// rotation share the falloff (1 - d / radius)^2, so pieces at the edge of the
// radius barely move. Rotation sign comes from the id (even +, odd -). At
// d === 0 the push direction is a deterministic angle from the id.
export function repelOffset(
  piece: { x: number; y: number },
  cursor: { x: number; y: number },
  id: number,
  radius = 260,
  maxPush = 140,
): { x: number; y: number; rotate: number } {
  const dx = piece.x - cursor.x;
  const dy = piece.y - cursor.y;
  const d = Math.hypot(dx, dy);
  if (!(d < radius) || radius <= 0) return { x: 0, y: 0, rotate: 0 };

  const falloff = (1 - d / radius) ** 2;
  // Golden-angle spread so neighbouring ids scatter in different directions.
  const angle = d > 0 ? Math.atan2(dy, dx) : id * 2.399963229728653;
  const push = maxPush * falloff;
  const sign = Math.abs(id) % 2 === 0 ? 1 : -1;
  return {
    x: clean(Math.cos(angle) * push),
    y: clean(Math.sin(angle) * push),
    rotate: clean(sign * MAX_REPEL_ROTATE * falloff),
  };
}

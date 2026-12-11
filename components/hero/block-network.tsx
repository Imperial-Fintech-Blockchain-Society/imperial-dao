"use client";

import { useEffect, useRef } from "react";
import { useMotionMode } from "@/components/motion/motion-provider";
import {
  NET_ALPHA,
  buildNetwork,
  driftOffset,
  maskFactor,
  nodeIntensity,
  rectMaskFactor,
  type NetLink,
  type NetNode,
} from "@/lib/network";
import { palette } from "@/lib/theme";

const RADIUS = 200; // px of cursor influence
const CURSOR_LINKS = 3; // nearest nodes that reach for the pointer
const FEATHER = 120; // px over which every clearing fades back in
// Clear zone behind the crest: an ellipse over the crest's box (scaled so it
// reaches the shield's shoulders) plus a margin.
const CREST_COVER = 1.1;
const CREST_MARGIN = 40;
// One soft clearing around the hero copy (label, headline, paragraph and
// buttons together), so the text never sits on the network.
const COPY_PAD = 32;
const COPY_RADIUS = 24;
// Small clearings for the captions outside the copy block (scroll cue, side
// line, motto), which are muted text too.
const CAPTION_PAD = 12;
const CAPTION_RADIUS = 12;
const CAPTION_FEATHER = 60;
const CAPTIONS = ".scroll-cue, .hero-side, .hero-motto";
const MAX_DPR = 2;
const MAX_STEP = 50; // ms; the drift clock never jumps after a pause
// Copy and crest boxes are re-read this often while animating, so late
// layout shifts (a font swap, the crest assembling) are picked up. Cheap.
const MEASURE_EVERY = 500;

type Clearing = {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  feather: number;
};
type Ellipse = { cx: number; cy: number; rx: number; ry: number };
type Box = { left: number; top: number; right: number; bottom: number };

/** Union of the rendered content inside `el`: its text line boxes and links. */
function contentBox(el: Element): Box | null {
  const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  const add = (r: DOMRect) => {
    if (r.width === 0 || r.height === 0) return;
    box.left = Math.min(box.left, r.left);
    box.top = Math.min(box.top, r.top);
    box.right = Math.max(box.right, r.right);
    box.bottom = Math.max(box.bottom, r.bottom);
  };
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent?.trim()) continue;
    range.selectNodeContents(t);
    for (const r of range.getClientRects()) add(r);
  }
  el.querySelectorAll("a, button").forEach((a) => add(a.getBoundingClientRect()));
  return box.left < box.right ? box : null;
}

/**
 * Faint navy block network behind the hero. It spans the full viewport width
 * across the hero's height, never takes pointer events, and only reads
 * pointer moves (passive). It clears softly behind the crest and around the
 * hero copy, and draws nothing at all where text sits.
 * full: drift + cursor. assemble-only: drift. static: one still frame.
 */
export function BlockNetwork() {
  const ref = useRef<HTMLCanvasElement>(null);
  const mode = useMotionMode(); // null until hydrated: draw nothing yet

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !hero || !ctx || mode === null) return;

    const animated = mode !== "static";
    const interactive = mode === "full";
    const navy =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--navy")
        .trim() || palette.navy;

    let width = 0;
    let height = 0;
    let nodes: NetNode[] = [];
    let links: NetLink[] = [];
    let px = new Float32Array(0); // drifted positions this frame
    let py = new Float32Array(0);
    let lit = new Float32Array(0); // cursor intensity this frame
    // Per node: 0 inside a clearing (crest, copy, captions), 1 well clear.
    let mask = new Float32Array(0);
    // Per link: min of both ends and its midpoint, so a link that cuts across
    // a clearing corner fades out instead of being chopped at its edge.
    let linkMasks = new Float32Array(0);
    let crestZone: Ellipse | null = null;
    let clearings: Clearing[] = [];

    /** Min of every clearing at a point, in canvas px. */
    const clearAt = (p: { x: number; y: number }) => {
      let m = crestZone ? maskFactor(p, crestZone, FEATHER) : 1;
      for (const c of clearings) m = Math.min(m, rectMaskFactor(p, c, c.feather));
      return m;
    };

    const measure = () => {
      const origin = canvas.getBoundingClientRect();
      const toClearing = (b: Box, pad: number, r: number, feather: number) => ({
        x: b.left - origin.left - pad,
        y: b.top - origin.top - pad,
        w: b.right - b.left + pad * 2,
        h: b.bottom - b.top + pad * 2,
        r,
        feather,
      });
      const next: Clearing[] = [];
      const copy = hero.querySelector(".hero-copy");
      const copyBox = copy && contentBox(copy);
      if (copyBox) next.push(toClearing(copyBox, COPY_PAD, COPY_RADIUS, FEATHER));
      hero.querySelectorAll(CAPTIONS).forEach((el) => {
        const b = contentBox(el);
        if (b) next.push(toClearing(b, CAPTION_PAD, CAPTION_RADIUS, CAPTION_FEATHER));
      });
      clearings = next;

      const art = hero.querySelector(".hero-crest-art")?.getBoundingClientRect();
      crestZone =
        art && art.width > 0
          ? {
              cx: art.left + art.width / 2 - origin.left,
              cy: art.top + art.height / 2 - origin.top,
              rx: (art.width / 2) * CREST_COVER + CREST_MARGIN,
              ry: (art.height / 2) * CREST_COVER + CREST_MARGIN,
            }
          : null;
      for (let i = 0; i < nodes.length; i++) mask[i] = clearAt(nodes[i]);
      links.forEach((l, j) => {
        const a = nodes[l.a];
        const b = nodes[l.b];
        const mid = clearAt({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        linkMasks[j] = Math.min(mask[l.a], mask[l.b], mid);
      });
    };

    // Pointer, in client px; converted against the canvas rect each frame so
    // scrolling and the pin keep it accurate.
    let clientX = 0;
    let clientY = 0;
    let pointer = false; // a mouse/pen pointer is on the page
    let presence = 0; // eases 0 → 1 while the pointer is over the canvas
    let cx = 0; // eased cursor, canvas px
    let cy = 0;

    const drawLine = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const draw = (clock: number) => {
      const cursor = presence > 0.001 ? { x: cx, y: cy } : null;
      // Nothing lights up while the pointer is over the crest (its own
      // shatter is the interaction there) and the glow fades out as the
      // pointer moves into the copy.
      const reach = cursor ? presence * clearAt(cursor) : 0;
      for (let i = 0; i < nodes.length; i++) {
        const d = animated ? driftOffset(i, clock) : { x: 0, y: 0 };
        px[i] = nodes[i].x + d.x;
        py[i] = nodes[i].y + d.y;
        lit[i] = cursor
          ? reach * nodeIntensity({ x: px[i], y: py[i] }, cursor, RADIUS)
          : 0;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = navy;
      ctx.strokeStyle = navy;
      const { node, link, nodeLit, linkLit } = NET_ALPHA;

      // Fully visible idle links share one path; faded or lit ones go one by
      // one, brighter and thicker with the glow.
      ctx.globalAlpha = link;
      ctx.lineWidth = 1;
      ctx.beginPath();
      links.forEach((l, j) => {
        if (lit[l.a] + lit[l.b] > 0 || linkMasks[j] < 1) return;
        ctx.moveTo(px[l.a], py[l.a]);
        ctx.lineTo(px[l.b], py[l.b]);
      });
      ctx.stroke();
      links.forEach((l, j) => {
        const m = linkMasks[j];
        const k = (lit[l.a] + lit[l.b]) / 2;
        if (m === 0 || (k === 0 && m === 1)) return;
        ctx.globalAlpha = (link + (linkLit - link) * k) * m;
        ctx.lineWidth = 1 + 0.5 * k;
        drawLine(px[l.a], py[l.a], px[l.b], py[l.b]);
      });
      // The nearest few visible lit nodes reach for the pointer.
      if (cursor) {
        const near: number[] = [];
        for (let i = 0; i < nodes.length; i++) {
          if (lit[i] === 0 || mask[i] === 0) continue;
          near.push(i);
          near.sort((a, b) => lit[b] - lit[a]);
          if (near.length > CURSOR_LINKS) near.pop();
        }
        for (const i of near) {
          ctx.globalAlpha = linkLit * lit[i] * mask[i];
          ctx.lineWidth = 1 + 0.5 * lit[i];
          drawLine(px[i], py[i], cx, cy);
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = (node + (nodeLit - node) * lit[i]) * mask[i];
        if (a === 0) continue;
        const s = nodes[i].size;
        ctx.globalAlpha = a;
        ctx.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
      }

      // Guarantee: nothing at all inside the padded clearings (a backstop for
      // drift and the pointer links; strokes have already faded out there).
      if (clearings.length) {
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        for (const c of clearings) {
          if (ctx.roundRect) ctx.roundRect(c.x, c.y, c.w, c.h, c.r);
          else ctx.rect(c.x, c.y, c.w, c.h);
        }
        ctx.fill(); // non-zero: the union, overlaps included
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.globalAlpha = 1;
    };

    // Animation loop: runs only while animated, on screen and the tab is visible.
    let raf = 0;
    let onScreen = false;
    let clock = 0;
    let last = 0;
    let measuredAt = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(MAX_STEP, now - last);
      last = now;
      clock += dt;
      const ease = (ms: number) => 1 - Math.exp(-dt / ms);
      // The pointer is "inside" while over the canvas band (the full viewport
      // width, the hero's height), checked each frame so scrolling counts.
      let inside = false;
      let tx = 0;
      let ty = 0;
      if (pointer) {
        const origin = canvas.getBoundingClientRect();
        tx = clientX - origin.left;
        ty = clientY - origin.top;
        inside = tx >= 0 && tx <= origin.width && ty >= 0 && ty <= origin.height;
      }
      presence += ((inside ? 1 : 0) - presence) * ease(160);
      if (inside) {
        // Snap on entry so links don't sweep in from the old spot.
        const k = presence < 0.05 ? 1 : ease(70);
        cx += (tx - cx) * k;
        cy += (ty - cy) * k;
      }
      if (clock - measuredAt > MEASURE_EVERY) {
        measuredAt = clock;
        measure();
      }
      draw(clock);
    };
    const sync = () => {
      const run = animated && onScreen && !document.hidden;
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const resize = () => {
      // Full bleed: the viewport width without the vertical scrollbar (100vw
      // includes it on Windows), centred on the hero by CSS.
      width = document.documentElement.clientWidth;
      canvas.style.width = `${width}px`;
      height = canvas.clientHeight;
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ({ nodes, links } = buildNetwork(width, height));
      px = new Float32Array(nodes.length);
      py = new Float32Array(nodes.length);
      lit = new Float32Array(nodes.length);
      mask = new Float32Array(nodes.length);
      linkMasks = new Float32Array(links.length);
      measure();
      // Static mode, or paused off screen: keep a correct still frame.
      if (!raf) draw(clock);
    };

    // The hero's size follows the viewport and its content; the window
    // resize also catches a scrollbar appearing or going.
    const ro = new ResizeObserver(resize);
    ro.observe(hero);
    window.addEventListener("resize", resize, { passive: true });
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(hero);
    // Web fonts change line boxes after first layout (static mode relies on
    // this; the loop also re-measures every MEASURE_EVERY ms).
    let alive = true;
    const remeasure = () => {
      measure();
      if (!raf) draw(clock);
    };
    document.fonts?.addEventListener("loadingdone", remeasure);
    document.fonts?.ready.then(() => alive && remeasure());
    document.addEventListener("visibilitychange", sync);

    // Pointer moves anywhere on the page (passive); the tick decides whether
    // they fall on the canvas band, so the far left and right edges respond.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      clientX = e.clientX;
      clientY = e.clientY;
      pointer = true;
    };
    const onLeave = () => {
      pointer = false;
    };
    const root = document.documentElement;
    if (interactive) {
      window.addEventListener("pointermove", onMove, { passive: true });
      root.addEventListener("pointerleave", onLeave, { passive: true });
    }

    return () => {
      alive = false;
      document.fonts?.removeEventListener("loadingdone", remeasure);
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [mode]);

  return <canvas ref={ref} className="hero-network" aria-hidden="true" />;
}

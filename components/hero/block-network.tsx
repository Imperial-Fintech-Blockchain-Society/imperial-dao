"use client";

import { useEffect, useRef } from "react";
import { useMotionMode } from "@/components/motion/motion-provider";
import {
  NET_ALPHA,
  buildNetwork,
  driftFactor,
  driftOffset,
  excludeFromNetwork,
  maskFactor,
  nodeIntensity,
  segmentIntersectsRect,
  type NetLink,
  type NetNode,
  type NetRect,
  type Network,
} from "@/lib/network";
import { palette } from "@/lib/theme";

const RADIUS = 200; // px of cursor influence
const CURSOR_LINKS = 3; // nearest nodes that reach for the pointer
// The mesh is routed around every line of hero text and every button: each
// box is padded by TEXT_PAD, and nodes and links keep DRIFT_MARGIN more
// (the idle drift is under 3 px), so nothing ever drifts behind text.
const TEXT_PAD = 16;
const DRIFT_MARGIN = 3;
const TEXT_SCOPES = ".hero-copy, .scroll-cue, .hero-motto";
// Clear zone behind the crest: an ellipse over the crest's box plus a small
// margin, feathered out over CREST_FEATHER.
const CREST_MARGIN = 12;
const CREST_FEATHER = 40;
// Nodes and link midpoints fainter than this in the crest feather are left
// out of the mesh, so no visible block hangs on links that fade to nothing.
const CREST_KEEP = 0.5;
const MAX_DPR = 2;
const MAX_STEP = 50; // ms; the drift clock never jumps after a pause
// Text and crest boxes are re-read this often while animating, so late
// layout shifts (a font swap, the crest assembling) are picked up. The mesh
// is only re-routed when something moved by more than MOVE_TOLERANCE px.
const MEASURE_EVERY = 500;
const MOVE_TOLERANCE = 2;

type Ellipse = { cx: number; cy: number; rx: number; ry: number };

/** Padded boxes (canvas px) of the hero's text lines and buttons. */
function textBoxes(hero: Element, origin: DOMRect): NetRect[] {
  const boxes: NetRect[] = [];
  const add = (r: DOMRect) => {
    if (r.width === 0 || r.height === 0) return;
    boxes.push({
      x: r.left - origin.left - TEXT_PAD,
      y: r.top - origin.top - TEXT_PAD,
      w: r.width + TEXT_PAD * 2,
      h: r.height + TEXT_PAD * 2,
    });
  };
  const range = document.createRange();
  hero.querySelectorAll(TEXT_SCOPES).forEach((scope) => {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!t.textContent?.trim()) continue;
      range.selectNodeContents(t);
      for (const r of range.getClientRects()) add(r);
    }
    scope.querySelectorAll("a, button").forEach((a) => add(a.getBoundingClientRect()));
  });
  return boxes;
}

const moved = (a: number[], b: number[]) =>
  a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > MOVE_TOLERANCE);

/**
 * Faint navy block network behind the hero. It spans the full viewport width
 * across the hero's height, never takes pointer events, and only reads
 * pointer moves (passive). The mesh flows around the hero text (no node or
 * link behind any line or button) and clears softly behind the crest.
 * full: drift + cursor. assemble-only: drift. static: one still frame.
 * The idle drift runs for 5 s, eases to rest over the next second and the
 * loop then stops (WCAG 2.2.2). In full mode a pointer move over the hero
 * wakes it again for the cursor response, and it stops when that fades out.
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
    let base: Network = { nodes: [], links: [] }; // the full grid
    let nodes: NetNode[] = []; // routed around the text
    let links: NetLink[] = [];
    let px = new Float32Array(0); // drifted positions this frame
    let py = new Float32Array(0);
    let lit = new Float32Array(0); // cursor intensity this frame
    let ids = new Int32Array(0); // index of each routed node in `base`
    // Per node and per link (min of both ends and its midpoint): the crest
    // clear zone, 0 behind the crest and 1 just clear of it.
    let mask = new Float32Array(0);
    let linkMasks = new Float32Array(0);
    let crestZone: Ellipse | null = null;
    let boxes: NetRect[] = [];
    let measured: number[] = []; // last box and crest geometry, for `moved`

    const crestAt = (p: { x: number; y: number }) =>
      crestZone ? maskFactor(p, crestZone, CREST_FEATHER) : 1;

    // Re-route the mesh around the current boxes and crest.
    const route = () => {
      const routed = excludeFromNetwork(base, boxes, {
        margin: DRIFT_MARGIN,
        keep: (n) => crestAt(n) >= CREST_KEEP,
        allowLink: (a, b) =>
          crestAt({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }) >= CREST_KEEP,
      });
      ({ nodes, links } = routed);
      px = new Float32Array(nodes.length);
      py = new Float32Array(nodes.length);
      lit = new Float32Array(nodes.length);
      // Drift phase follows the node's grid index, not its place in the
      // routed list, so re-routing never makes nodes jump.
      ids = Int32Array.from(routed.ids);
      mask = Float32Array.from(nodes, crestAt);
      linkMasks = Float32Array.from(links, (l) => {
        const a = nodes[l.a];
        const b = nodes[l.b];
        const mid = crestAt({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        return Math.min(mask[l.a], mask[l.b], mid);
      });
    };

    // Measure text and crest; re-route only if something really moved.
    const measure = (force = false) => {
      const origin = canvas.getBoundingClientRect();
      const nextBoxes = textBoxes(hero, origin);
      const art = hero.querySelector(".hero-crest-art")?.getBoundingClientRect();
      const nextCrest =
        art && art.width > 0
          ? {
              cx: art.left + art.width / 2 - origin.left,
              cy: art.top + art.height / 2 - origin.top,
              rx: art.width / 2 + CREST_MARGIN,
              ry: art.height / 2 + CREST_MARGIN,
            }
          : null;
      const geometry = [
        ...nextBoxes.flatMap((b) => [b.x, b.y, b.w, b.h]),
        ...(nextCrest ? [nextCrest.cx, nextCrest.cy, nextCrest.rx, nextCrest.ry] : []),
      ];
      if (!force && !moved(geometry, measured)) return false;
      measured = geometry;
      boxes = nextBoxes;
      crestZone = nextCrest;
      route();
      return true;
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
      // Nothing lights up while the pointer is over the crest: its own
      // shatter is the interaction there.
      const reach = cursor ? presence * crestAt(cursor) : 0;
      const drift = animated ? driftFactor(clock) : 0;
      for (let i = 0; i < nodes.length; i++) {
        const d = drift > 0 ? driftOffset(ids[i], clock) : { x: 0, y: 0 };
        px[i] = nodes[i].x + d.x * drift;
        py[i] = nodes[i].y + d.y * drift;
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
      // The nearest few lit nodes reach for the pointer, never across text.
      if (cursor) {
        const near: number[] = [];
        for (let i = 0; i < nodes.length; i++) {
          if (lit[i] === 0 || mask[i] === 0) continue;
          const p = { x: px[i], y: py[i] };
          if (boxes.some((b) => segmentIntersectsRect(p, cursor, b))) continue;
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

      // Backstop: 0 alpha inside every padded text box, whatever happens.
      // The routing already keeps everything clear of them, so this never
      // cuts anything visible.
      if (boxes.length) {
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        for (const b of boxes) ctx.rect(b.x, b.y, b.w, b.h);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.globalAlpha = 1;
    };

    // Animation loop: runs only while animated, on screen, the tab is visible
    // and not settled (drift at rest and no cursor glow left to fade).
    let raf = 0;
    let settled = false;
    let onScreen = false;
    let clock = 0;
    let last = 0;
    let measuredAt = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(MAX_STEP, now - last));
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
      if (driftFactor(clock) === 0 && presence < 0.001 && !inside) {
        settled = true;
        sync();
      }
    };
    const sync = () => {
      const run = animated && onScreen && !document.hidden && !settled;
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
      base = buildNetwork(width, height);
      measure(true);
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
      if (measure() && !raf) draw(clock);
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
      if (settled) {
        // Wake the loop only for a move over the canvas band.
        const o = canvas.getBoundingClientRect();
        if (
          clientX >= o.left &&
          clientX <= o.right &&
          clientY >= o.top &&
          clientY <= o.bottom
        ) {
          settled = false;
          sync();
        }
      }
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

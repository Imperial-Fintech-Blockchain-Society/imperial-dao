"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  crestMaxDistance,
  crestOrigin,
  crestPieces,
  crestViewBox,
  letteringClipPath,
} from "@/components/crest/crest-data";
import {
  depthFor,
  parallaxOffset,
  repelOffset,
  scatterFor,
} from "@/lib/motion";
import { useMotionMode } from "@/components/motion/motion-provider";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

// Small padding around the tight crest bounds so antialiased edges aren't clipped.
const PAD = 16;
const [vbX, vbY, vbW, vbH] = crestViewBox.split(" ").map(Number);
const VIEW_BOX = `${vbX - PAD} ${vbY - PAD} ${vbW + PAD * 2} ${vbH + PAD * 2}`;
const VIEW_WIDTH = vbW + PAD * 2;

// 0 at the crest's centre, 1 at its furthest piece. Drives both the assembly
// stagger (centre settles first) and the cursor depth (edges move most).
const depths = crestPieces.map((p) =>
  depthFor(p.centre, crestOrigin, crestMaxDistance),
);

// Assembly: each piece eases in over PIECE_DURATION, starting up to
// STAGGER_SPREAD later by distance from the centre. ~2 s in total.
const PIECE_DURATION = 1.2;
const STAGGER_SPREAD = 0.8;
// Hover: pieces near the cursor break away quickly; on leave the crest rebuilds
// over REBUILD_DURATION, staggered up to REBUILD_STAGGER from the exit point.
const BREAK_DURATION = 0.35;
const REBUILD_DURATION = 0.9;
const REBUILD_STAGGER = 0.25;
const MOTTO_FADE = 0.6;

export function HeroCrest() {
  const root = useRef<HTMLDivElement>(null);
  const mode = useMotionMode(); // null until hydrated: render assembled

  useGSAP(
    (_context, contextSafe) => {
      const el = root.current;
      if (!el || mode === null) return;

      const svg = el.querySelector<SVGSVGElement>("svg")!;
      const motto = el.querySelector<HTMLElement>(".hero-motto")!;
      const hero = el.closest<HTMLElement>(".hero");
      const pieces = gsap.utils.toArray<SVGPathElement>(".crest-piece", el);

      el.dataset.ready = "";
      if (mode === "static") {
        // Nothing to animate. If reduced motion was switched on mid-visit, the
        // reverted scrub can leave the motto at its hidden start state, so
        // clear any leftover inline styles (outside GSAP, so it isn't undone).
        motto.removeAttribute("style");
        pieces.forEach((piece) => {
          piece.removeAttribute("transform");
          piece.removeAttribute("style");
        });
        return;
      }

      // scatterFor and parallaxOffset speak in screen pixels; GSAP moves SVG
      // pieces in viewBox units, so convert using the rendered scale.
      const unitsPerPx = () =>
        VIEW_WIDTH / Math.max(1, svg.getBoundingClientRect().width);

      const assemble = gsap.timeline();
      const k = unitsPerPx();
      pieces.forEach((piece, i) => {
        const s = scatterFor(i);
        assemble.from(
          piece,
          {
            x: s.x * k,
            y: s.y * k,
            rotation: s.rotate,
            opacity: s.opacity,
            transformOrigin: "50% 50%",
            duration: PIECE_DURATION,
            ease: "power3.out",
          },
          depths[i] * STAGGER_SPREAD,
        );
      });

      // The motto fades in as the crest finishes assembling, so it is readable
      // without scrolling.
      assemble.fromTo(
        motto,
        { opacity: 0 },
        { opacity: 1, duration: MOTTO_FADE, ease: "power1.out" },
        PIECE_DURATION + STAGGER_SPREAD - MOTTO_FADE / 2,
      );

      // Short pin with a subtle scrubbed rise of the motto. The scrub only
      // touches y, never opacity, so it can't hide the motto. Taller-than-
      // viewport heroes (single column on small screens) pin once their
      // bottom is in view.
      // The header is sticky, so the pin starts below it. Measured on every
      // refresh (invalidateOnRefresh) so a resize or the mobile menu is picked up.
      const headerHeight = () =>
        document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
      if (hero) {
        gsap.fromTo(
          motto,
          { y: 6 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: () =>
                hero.offsetHeight > window.innerHeight
                  ? "bottom bottom"
                  : `top top+=${headerHeight()}`,
              end: "+=40%",
              pin: true,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      if (mode !== "full" || !hero) return;

      // Cursor effects start only once assembled, so they never fight the
      // assembly. Wrapped in contextSafe so tweens made later are still
      // reverted on cleanup (e.g. reduced motion switched on mid-visit).
      const safe = contextSafe!;
      // Per-piece quickTos for the hover (parallax + shatter), made once the
      // crest has assembled. On leave they are paused so the rebuild tween
      // owns the pieces; when the cursor returns they resume from wherever
      // the rebuild left each piece.
      type Mover = {
        x: gsap.QuickToFunc;
        y: gsap.QuickToFunc;
        rotation: gsap.QuickToFunc;
      };
      const PROPS = ["x", "y", "rotation"] as const;
      let movers: Mover[] | null = null;
      let rebuild: gsap.core.Tween | null = null;
      assemble.eventCallback(
        "onComplete",
        safe(() => {
          // Pin each piece's rotation origin to its own centre (GSAP stores it
          // as an SVG origin from the piece's bbox, so rotation never shifts
          // the piece). All transforms are at identity here.
          gsap.set(pieces, { transformOrigin: "50% 50%" });
          const quick = { duration: BREAK_DURATION, ease: "power2.out" };
          movers = pieces.map((piece) => ({
            x: gsap.quickTo(piece, "x", quick),
            y: gsap.quickTo(piece, "y", quick),
            rotation: gsap.quickTo(piece, "rotation", quick),
          }));
        }),
      );

      // Measure lazily and cache; scroll or resize invalidates the hero rect
      // and the screen-to-viewBox matrix, and resize also the px scale.
      let scale = k;
      let rect: DOMRect | null = null;
      let toView: DOMMatrix | null = null;
      const viewPoint = (clientX: number, clientY: number) => {
        toView ??= svg.getScreenCTM()?.inverse() ?? null;
        if (!toView) return null;
        const p = new DOMPoint(clientX, clientY).matrixTransform(toView);
        return { x: p.x, y: p.y };
      };
      const onEnter = () => {
        scale = unitsPerPx();
        rect = hero.getBoundingClientRect();
        toView = null;
      };
      const onScroll = () => {
        rect = null;
        toView = null;
      };
      const onResize = () => {
        rect = null;
        toView = null;
        scale = unitsPerPx();
      };

      // Pointer moves are batched to one update per animation frame.
      let frame = 0;
      let lastX = 0;
      let lastY = 0;
      const update = safe(() => {
        frame = 0;
        if (!movers) return;
        // Taking over from a rebuild: stop it and restart each quickTo from
        // the piece's current value (a paused quickTo remembers its own).
        const resuming = rebuild !== null;
        rebuild?.kill();
        rebuild = null;
        rect ??= hero.getBoundingClientRect();
        const px = ((lastX - rect.left) / rect.width) * 2 - 1;
        const py = ((lastY - rect.top) / rect.height) * 2 - 1;
        // Keep the parallax pointer inside the unit circle so diagonal shifts
        // stay within the 12 px cap too (per-axis caps alone allow ~17 px).
        const len = Math.max(1, Math.hypot(px, py));
        const pointer = { x: px / len, y: py / len };
        // The shatter uses the real cursor position in viewBox units.
        const cursor = viewPoint(lastX, lastY);
        const m = movers;
        crestPieces.forEach((piece, i) => {
          const o = parallaxOffset(pointer, depths[i]);
          const r = cursor
            ? repelOffset(piece.centre, cursor, piece.id)
            : { x: 0, y: 0, rotate: 0 };
          const target = {
            x: o.x * scale + r.x,
            y: o.y * scale + r.y,
            rotation: r.rotate,
          };
          for (const prop of PROPS) {
            if (resuming) {
              const from = Number(gsap.getProperty(pieces[i], prop));
              m[i][prop](target[prop], from);
            } else m[i][prop](target[prop]);
          }
        });
      });
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        lastX = e.clientX;
        lastY = e.clientY;
        frame ||= requestAnimationFrame(update);
      };
      const onLeave = safe((e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        if (!movers) return;
        movers.forEach((m) => PROPS.forEach((prop) => m[prop].tween.pause()));
        // Rebuild to rest, nearest pieces to the exit point first.
        const exit = viewPoint(e.clientX, e.clientY) ?? crestOrigin;
        const dist = crestPieces.map((p) =>
          Math.hypot(p.centre.x - exit.x, p.centre.y - exit.y),
        );
        const min = Math.min(...dist);
        const span = Math.max(1, Math.max(...dist) - min);
        rebuild = gsap.to(pieces, {
          x: 0,
          y: 0,
          rotation: 0,
          duration: REBUILD_DURATION,
          ease: "power3.out",
          stagger: (i: number) => ((dist[i] - min) / span) * REBUILD_STAGGER,
          // The quickTos are paused, so nothing else is tweening these props.
          overwrite: false,
        });
      });

      hero.addEventListener("pointerenter", onEnter);
      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      return () => {
        if (frame) cancelAnimationFrame(frame);
        hero.removeEventListener("pointerenter", onEnter);
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
      };
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );

  return (
    <div className="hero-crest" ref={root}>
      <svg
        className="hero-crest-art"
        viewBox={VIEW_BOX}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id="crest-lettering" clipPathUnits="userSpaceOnUse">
            <path d={letteringClipPath} clipRule="evenodd" />
          </clipPath>
        </defs>
        {crestPieces.map((piece) => (
          <path
            key={piece.id}
            className="crest-piece"
            d={piece.d}
            clipPath={piece.clipped ? "url(#crest-lettering)" : undefined}
          />
        ))}
      </svg>
      <p className="hero-motto">Act as one, prosper as many</p>
    </div>
  );
}

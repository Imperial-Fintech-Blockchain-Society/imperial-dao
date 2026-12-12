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
import { depthFor, repelOffset, scatterFor } from "@/lib/motion";
import { useMotionMode } from "@/components/motion/motion-provider";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

// Small padding around the tight crest bounds so antialiased edges aren't clipped.
const PAD = 16;
const [vbX, vbY, vbW, vbH] = crestViewBox.split(" ").map(Number);
const VIEW_BOX = `${vbX - PAD} ${vbY - PAD} ${vbW + PAD * 2} ${vbH + PAD * 2}`;
const VIEW_WIDTH = vbW + PAD * 2;

// 0 at the crest's centre, 1 at its furthest piece. Drives the assembly
// stagger (centre settles first).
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
    (context, contextSafe) => {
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

      // scatterFor speaks in screen pixels; GSAP moves SVG pieces in viewBox
      // units, so convert using the rendered scale.
      const unitsPerPx = () =>
        VIEW_WIDTH / Math.max(1, svg.getBoundingClientRect().width);

      const assemble = gsap.timeline();
      const k = unitsPerPx();
      // Kept per piece so the cursor can take a piece over mid-assembly.
      const assembly = pieces.map((piece, i) => {
        const s = scatterFor(i);
        const tween = gsap.from(piece, {
          x: s.x * k,
          y: s.y * k,
          rotation: s.rotate,
          opacity: s.opacity,
          // Each piece rotates about its own centre (GSAP stores an SVG
          // origin from the path's bbox); the shatter reuses it.
          transformOrigin: "50% 50%",
          duration: PIECE_DURATION,
          ease: "power3.out",
        });
        assemble.add(tween, depths[i] * STAGGER_SPREAD);
        return tween;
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
      // --header-h is the closed header's full height (border included), so
      // an open mobile menu never inflates it.
      const headerHeight = () =>
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--header-h",
          ),
        ) || 0;
      if (hero) {
        // The mobile menu changes the page height above the hero.
        const relayout = () => ScrollTrigger.refresh();
        window.addEventListener("site:layout", relayout);
        context.add(
          () => () => window.removeEventListener("site:layout", relayout),
        );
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

      // The shatter works from the assembly's first frame. Wrapped in
      // contextSafe so tweens made later are still reverted on cleanup (e.g.
      // reduced motion switched on mid-visit).
      const safe = contextSafe!;
      // Per-piece quickTos for the shatter. A piece is "driven" once the
      // cursor first reaches it: its assembly tween is killed outright (or
      // its rebuild tween gives up x, y and rotation) and the quickTos start
      // from the piece's current values, so there is no jump. A piece taken
      // out of its assembly fades the rest of the way to opacity 1 over
      // BREAK_DURATION. Pieces the cursor never reaches keep assembling on
      // the original timeline, then stay exactly at rest. On leave, driven
      // pieces' quickTos are paused and a rebuild tween takes them to rest.
      type Mover = {
        x: gsap.QuickToFunc;
        y: gsap.QuickToFunc;
        rotation: gsap.QuickToFunc;
      };
      const PROPS = ["x", "y", "rotation"] as const;
      const TAKEN = "x,y,rotation";
      const quick = { duration: BREAK_DURATION, ease: "power2.out" };
      const movers: Mover[] = pieces.map((piece) => ({
        x: gsap.quickTo(piece, "x", quick),
        y: gsap.quickTo(piece, "y", quick),
        rotation: gsap.quickTo(piece, "rotation", quick),
      }));
      const assembling = pieces.map(() => true);
      const driven = pieces.map(() => false);
      const rebuildOf: (gsap.core.Tween | null)[] = pieces.map(() => null);
      let hovering = false;

      // Measure lazily and cache; scroll or resize invalidates the
      // screen-to-viewBox matrix.
      let toView: DOMMatrix | null = null;
      const viewPoint = (clientX: number, clientY: number) => {
        toView ??= svg.getScreenCTM()?.inverse() ?? null;
        if (!toView) return null;
        const p = new DOMPoint(clientX, clientY).matrixTransform(toView);
        return { x: p.x, y: p.y };
      };
      const invalidate = () => {
        toView = null;
      };

      // Pointer moves are batched to one update per animation frame.
      let frame = 0;
      let lastX = 0;
      let lastY = 0;
      const update = safe(() => {
        frame = 0;
        if (!hovering) return;
        // The shatter uses the real cursor position in viewBox units.
        const cursor = viewPoint(lastX, lastY);
        if (!cursor) return;
        const m = movers;
        crestPieces.forEach((piece, i) => {
          const r = repelOffset(piece.centre, cursor, piece.id);
          const target = { x: r.x, y: r.y, rotation: r.rotate };
          if (!driven[i]) {
            if (r.x === 0 && r.y === 0 && r.rotate === 0) return;
            // Hand over from whatever owns the piece now, from where it is.
            if (assembling[i]) {
              assembling[i] = false;
              if (assembly[i].progress() < 1) {
                assembly[i].kill();
                gsap.to(pieces[i], { opacity: 1, ...quick });
              }
            }
            rebuildOf[i]?.kill(pieces[i], TAKEN);
            rebuildOf[i] = null;
            driven[i] = true;
            for (const prop of PROPS) {
              const from = Number(gsap.getProperty(pieces[i], prop));
              m[i][prop](target[prop], from);
            }
            return;
          }
          for (const prop of PROPS) m[i][prop](target[prop]);
        });
      });
      const onEnter = () => {
        invalidate();
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        hovering = true;
        lastX = e.clientX;
        lastY = e.clientY;
        frame ||= requestAnimationFrame(update);
      };
      const onLeave = safe((e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        hovering = false;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        const back: number[] = [];
        driven.forEach((d, i) => {
          if (!d) return;
          PROPS.forEach((prop) => movers[i][prop].tween.pause());
          driven[i] = false;
          back.push(i);
        });
        if (back.length === 0) return;
        // Rebuild to rest, nearest pieces to the exit point first.
        const exit = viewPoint(e.clientX, e.clientY) ?? crestOrigin;
        const dist = back.map((i) =>
          Math.hypot(
            crestPieces[i].centre.x - exit.x,
            crestPieces[i].centre.y - exit.y,
          ),
        );
        const min = Math.min(...dist);
        const span = Math.max(1, Math.max(...dist) - min);
        const rebuild = gsap.to(
          back.map((i) => pieces[i]),
          {
            x: 0,
            y: 0,
            rotation: 0,
            duration: REBUILD_DURATION,
            ease: "power3.out",
            stagger: (j: number) => ((dist[j] - min) / span) * REBUILD_STAGGER,
            // The quickTos are paused, so nothing else is tweening these props.
            overwrite: false,
          },
        );
        back.forEach((i) => (rebuildOf[i] = rebuild));
      });

      hero.addEventListener("pointerenter", onEnter);
      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", invalidate, { passive: true });
      window.addEventListener("resize", invalidate, { passive: true });
      return () => {
        if (frame) cancelAnimationFrame(frame);
        hero.removeEventListener("pointerenter", onEnter);
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("scroll", invalidate);
        window.removeEventListener("resize", invalidate);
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

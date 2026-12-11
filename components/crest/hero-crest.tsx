"use client";

import { useRef, useSyncExternalStore } from "react";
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
  motionMode,
  parallaxOffset,
  scatterFor,
  type MotionMode,
} from "@/lib/motion";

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
const PARALLAX_DURATION = 0.6;

// Temporary inline reader for the motion mode. Task 5 replaces this with the
// shared useMotionMode() hook (and moves the `js` class into a provider).
const queries = [
  "(prefers-reduced-motion: reduce)",
  "(hover: hover)",
  "(pointer: fine)",
] as const;

function subscribeToMotionQueries(onChange: () => void) {
  const lists = queries.map((q) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}

function readMotionMode(): MotionMode {
  const [reducedMotion, canHover, finePointer] = queries.map(
    (q) => window.matchMedia(q).matches,
  );
  return motionMode({ reducedMotion, canHover, finePointer });
}

function useInlineMotionMode(): MotionMode | null {
  return useSyncExternalStore(
    subscribeToMotionQueries,
    readMotionMode,
    () => null, // server and hydration: unknown, render the assembled crest
  );
}

export function HeroCrest() {
  const root = useRef<HTMLDivElement>(null);
  const mode = useInlineMotionMode();

  useGSAP(
    (_context, contextSafe) => {
      const el = root.current;
      if (!el || mode === null) return;
      document.documentElement.classList.add("js");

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

      // Short pin while the motto fades in. Taller-than-viewport heroes
      // (single column on small screens) pin once their bottom is in view.
      if (hero) {
        gsap.fromTo(
          motto,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: () =>
                hero.offsetHeight > window.innerHeight
                  ? "bottom bottom"
                  : "top top",
              end: "+=40%",
              pin: true,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      if (mode !== "full" || !hero) return;

      // Cursor depth: only once assembled, so it never fights the assembly.
      // Wrapped in contextSafe so tweens made later are still reverted on cleanup.
      const safe = contextSafe!;
      let movers: { x: gsap.QuickToFunc; y: gsap.QuickToFunc }[] | null = null;
      assemble.eventCallback(
        "onComplete",
        safe(() => {
          movers = pieces.map((piece) => ({
            x: gsap.quickTo(piece, "x", {
              duration: PARALLAX_DURATION,
              ease: "power3.out",
            }),
            y: gsap.quickTo(piece, "y", {
              duration: PARALLAX_DURATION,
              ease: "power3.out",
            }),
          }));
        }),
      );

      let scale = k;
      const onEnter = () => {
        scale = unitsPerPx();
      };
      const onMove = safe((e: PointerEvent) => {
        if (!movers || e.pointerType === "touch") return;
        const rect = hero.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const py = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        // Keep the pointer inside the unit circle so diagonal shifts stay
        // within the 12 px cap too (per-axis caps alone allow ~17 px).
        const len = Math.max(1, Math.hypot(px, py));
        const pointer = { x: px / len, y: py / len };
        movers.forEach((m, i) => {
          const o = parallaxOffset(pointer, depths[i]);
          m.x(o.x * scale);
          m.y(o.y * scale);
        });
      });
      const onLeave = safe(() => {
        movers?.forEach((m) => {
          m.x(0);
          m.y(0);
        });
      });

      hero.addEventListener("pointerenter", onEnter);
      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);
      return () => {
        hero.removeEventListener("pointerenter", onEnter);
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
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

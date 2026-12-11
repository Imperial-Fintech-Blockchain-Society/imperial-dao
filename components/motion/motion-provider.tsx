"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { motionMode, type MotionMode } from "@/lib/motion";

// `js` and `reduce-motion` are first set by the boot script in app/layout.tsx,
// before paint. This provider keeps them in sync afterwards.
const queries = [
  "(prefers-reduced-motion: reduce)",
  "(hover: hover)",
  "(pointer: fine)",
] as const;

function subscribe(onChange: () => void) {
  const lists = queries.map((q) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}

function readMode(): MotionMode {
  const [reducedMotion, canHover, finePointer] = queries.map(
    (q) => window.matchMedia(q).matches,
  );
  return motionMode({ reducedMotion, canHover, finePointer });
}

const MotionContext = createContext<MotionMode | null>(null);

/** null until hydrated: markup must never depend on the mode. */
export function useMotionMode(): MotionMode | null {
  return useContext(MotionContext);
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, readMode, () => null);

  // Keep <html> classes in sync with the live mode. The boot script sets them
  // before paint; this re-applies them (React's dev remount can reset <html>
  // attributes) and follows mid-visit changes to the media queries.
  useLayoutEffect(() => {
    if (mode === null) return;
    const html = document.documentElement;
    html.classList.add("js");
    html.classList.toggle("reduce-motion", mode === "static");
    html.dataset.motion = mode;
  }, [mode]);

  // Scroll reveals: one observer, each element revealed once. A mutation
  // observer picks up elements added later (client navigation, tab changes).
  useEffect(() => {
    const html = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const watch = (root: Element) => {
      if (root.matches(".reveal:not(.is-visible)")) io.observe(root);
      root
        .querySelectorAll(".reveal:not(.is-visible)")
        .forEach((el) => io.observe(el));
    };
    watch(document.body);
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) watch(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    // Hands reveals over from the CSS failsafe to the observer.
    html.classList.add("motion-ready");
    return () => {
      io.disconnect();
      mo.disconnect();
      html.classList.remove("motion-ready");
    };
  }, []);

  // Cursor light: one delegated listener sets --mx/--my on the card under the
  // pointer, at most once per frame. Pointer devices with hover only.
  useEffect(() => {
    if (mode !== "full") return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      const e = last;
      if (!e || !(e.target instanceof Element)) return;
      const card = e.target.closest<HTMLElement>(".light-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      last = e;
      frame ||= requestAnimationFrame(paint);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [mode]);

  return (
    <MotionContext.Provider value={mode}>{children}</MotionContext.Provider>
  );
}

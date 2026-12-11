"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import gsap from "gsap";
import { magneticOffset } from "@/lib/motion";
import { useMotionMode } from "@/components/motion/motion-provider";

const DURATION = 0.45;

/**
 * Leans the element a few px towards a nearby pointer and springs back.
 * No-op unless the motion mode is "full". Moves via the CSS `translate`
 * property so it never fights `transform` hover styles, and the focus outline
 * moves with the element.
 */
export function useMagnetic<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const mode = useMotionMode();

  useEffect(() => {
    const el = ref.current;
    if (!el || mode !== "full") return;

    const pos = { x: 0, y: 0 };
    const apply = () => {
      el.style.translate = `${pos.x}px ${pos.y}px`;
    };
    const toX = gsap.quickTo(pos, "x", {
      duration: DURATION,
      ease: "power3.out",
      onUpdate: apply,
    });
    const toY = gsap.quickTo(pos, "y", {
      duration: DURATION,
      ease: "power3.out",
      onUpdate: apply,
    });

    // The resting rect (without our own offset). Cached briefly so pointer
    // moves don't each force layout; scroll and resize drop it at once, and
    // the short expiry catches other shifts (reveals, font loading).
    type Rect = { left: number; top: number; width: number; height: number };
    let rect: Rect | null = null;
    let measuredAt = 0;
    const measure = (): Rect => {
      const r = el.getBoundingClientRect();
      measuredAt = performance.now();
      return {
        left: r.left - pos.x,
        top: r.top - pos.y,
        width: r.width,
        height: r.height,
      };
    };
    const invalidate = () => {
      rect = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!rect || e.timeStamp - measuredAt > 250) rect = measure();
      if (!rect.width || !Number.isFinite(e.clientX + e.clientY)) return;
      // Wide buttons: reach a little past the edge, not just 80 px from centre.
      const radius = Math.max(80, Math.hypot(rect.width, rect.height) / 2 + 30);
      const o = magneticOffset(
        { x: e.clientX, y: e.clientY },
        rect,
        0.25,
        radius,
      );
      toX(o.x);
      toY(o.y);
    };
    const onLeave = () => {
      toX(0);
      toY(0);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
      gsap.killTweensOf(pos);
      el.style.translate = "";
    };
  }, [mode]);

  return ref;
}

export function MagneticLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useMagnetic<HTMLAnchorElement>();
  return (
    <Link ref={ref} href={href} className={className}>
      {children}
    </Link>
  );
}

export function MagneticSpan({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useMagnetic<HTMLSpanElement>();
  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}

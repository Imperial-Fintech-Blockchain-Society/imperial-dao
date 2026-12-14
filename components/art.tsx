"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useMotionMode } from "@/components/motion/motion-provider";
import {
  CHAIN,
  DEPTH,
  VIEW,
  blockRows,
  depthAt,
  makeBook,
  maxDepthFor,
  mine,
  sideArea,
  sideLine,
  type Book,
} from "@/lib/card-art";

const VIEW_BOX = `0 0 ${VIEW.width} ${VIEW.height}`;
const BOOK = makeBook(7);
const MAX_DEPTH = maxDepthFor(BOOK);
const depthFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** Client px to viewBox x, for an SVG drawn with the default "meet" fit. */
function toViewX(svg: SVGSVGElement, clientX: number): number {
  const r = svg.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW.width, r.height / VIEW.height) || 1;
  return (clientX - r.left - (r.width - VIEW.width * scale) / 2) / scale;
}

/**
 * Trading: an order-book depth chart, bids left and asks right of the mid
 * price. The sides rise in when the cards are revealed (CSS). In full motion,
 * the book breathes while the pointer is on the card and a crosshair reads
 * the depth under it; it settles back when the pointer leaves.
 */
export function TradingArt() {
  const svgRef = useRef<SVGSVGElement>(null);
  const mode = useMotionMode();
  const hatch = `depth-hatch-${useId().replace(/[^\w-]/g, "")}`;

  useEffect(() => {
    const svg = svgRef.current;
    const card = svg?.closest<HTMLElement>(".division-card");
    if (mode !== "full" || !svg || !card) return;
    const q = <T extends SVGElement>(s: string) => svg.querySelector<T>(s)!;
    const bidArea = q(".depth-bid .depth-area");
    const bidLine = q(".depth-bid .depth-line");
    const askArea = q(".depth-ask .depth-area");
    const askLine = q(".depth-ask .depth-line");
    const cross = q(".depth-cross");
    const crossV = q(".depth-cross-v");
    const crossH = q(".depth-cross-h");
    const dot = q<SVGCircleElement>(".depth-cross circle");
    const label = q<SVGTextElement>(".depth-cross text");

    const current: Book = { bids: [...BOOK.bids], asks: [...BOOK.asks] };
    let target: Book = BOOK;
    let hovering = false;
    let pointerX: number | null = null;
    let retargetAt = 0;
    let frame = 0;

    const jitter = (sizes: number[]) =>
      sizes.map((s) => s * (0.75 + Math.random() * 0.5));

    const draw = () => {
      bidArea.setAttribute("d", sideArea(current.bids, "bid", MAX_DEPTH));
      bidLine.setAttribute("d", sideLine(current.bids, "bid", MAX_DEPTH));
      askArea.setAttribute("d", sideArea(current.asks, "ask", MAX_DEPTH));
      askLine.setAttribute("d", sideLine(current.asks, "ask", MAX_DEPTH));
      const hit = pointerX === null ? null : depthAt(pointerX, current, MAX_DEPTH);
      cross.classList.toggle("is-on", hit !== null);
      if (!hit || pointerX === null) return;
      const x = Math.round(pointerX * 10) / 10;
      const y = Math.round(hit.y * 10) / 10;
      const bid = hit.side === "bid";
      crossV.setAttribute("d", `M${x} ${DEPTH.top - 8}V${DEPTH.base}`);
      crossH.setAttribute("d", `M${x} ${y}H${bid ? VIEW.width : 0}`);
      dot.setAttribute("cx", String(x));
      dot.setAttribute("cy", String(y));
      label.textContent = `${bid ? "BID" : "ASK"} ${depthFormat.format(hit.depth * 100)}`;
      // Label sits on the open side of the line, away from the chart edge.
      label.setAttribute("x", String(bid ? x + 8 : x - 8));
      label.setAttribute("y", String(Math.max(DEPTH.top + 4, y - 8)));
      label.setAttribute("text-anchor", bid ? "start" : "end");
    };

    const tick = (now: number) => {
      frame = 0;
      if (hovering && now >= retargetAt) {
        target = { bids: jitter(BOOK.bids), asks: jitter(BOOK.asks) };
        retargetAt = now + 650;
      }
      let moving = false;
      for (const side of ["bids", "asks"] as const) {
        current[side] = current[side].map((v, i) => {
          const next = v + (target[side][i] - v) * 0.08;
          if (Math.abs(target[side][i] - next) > 0.002) moving = true;
          return next;
        });
      }
      draw();
      if (hovering || moving) frame = requestAnimationFrame(tick);
    };
    const run = () => {
      frame ||= requestAnimationFrame(tick);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hovering = true;
      retargetAt = 0;
      run();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerX = toViewX(svg, e.clientX);
      run();
    };
    const onLeave = () => {
      hovering = false;
      pointerX = null;
      target = BOOK;
      run();
    };
    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
      current.bids = [...BOOK.bids];
      current.asks = [...BOOK.asks];
      pointerX = null;
      draw();
    };
  }, [mode]);

  return (
    <svg ref={svgRef} viewBox={VIEW_BOX} fill="none" aria-hidden="true">
      <defs>
        <pattern
          id={hatch}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0V5" stroke="currentColor" strokeWidth="1.2" />
        </pattern>
      </defs>
      <path className="depth-axis" d={`M0 ${DEPTH.base}H${VIEW.width}`} />
      <path className="depth-mid" d={`M${DEPTH.mid} ${DEPTH.top - 8}V${DEPTH.base}`} />
      <g className="depth-side depth-bid">
        <path className="depth-area" d={sideArea(BOOK.bids, "bid", MAX_DEPTH)} />
        <path className="depth-line" d={sideLine(BOOK.bids, "bid", MAX_DEPTH)} />
      </g>
      <g className="depth-side depth-ask">
        <path
          className="depth-area"
          fill={`url(#${hatch})`}
          d={sideArea(BOOK.asks, "ask", MAX_DEPTH)}
        />
        <path className="depth-line" d={sideLine(BOOK.asks, "ask", MAX_DEPTH)} />
      </g>
      <g className="depth-cross">
        <path className="depth-cross-v" />
        <path className="depth-cross-h" />
        <circle r="3.5" />
        <text />
      </g>
    </svg>
  );
}

const START = CHAIN.slots.map((_, i) => 101 + i);
const half = CHAIN.size / 2;
const GAP = 88 - CHAIN.size;
const LINK = `M${-half - GAP} 0H${-half}`;

/**
 * Engineering: a chain of blocks with the next one being mined in a dashed
 * slot on the right. Blocks drop in when the cards are revealed (CSS). In full
 * motion, hovering the card mines a block straight away and then every 1.6 s:
 * it forms in the dashed slot and the chain shifts left. On touch screens one
 * block is mined shortly after the card comes into view.
 */
export function EngineeringArt() {
  const svgRef = useRef<SVGSVGElement>(null);
  const mode = useMotionMode();
  const [heights, setHeights] = useState(START);

  useEffect(() => {
    const svg = svgRef.current;
    const card = svg?.closest<HTMLElement>(".division-card");
    if (!svg || !card || mode === null || mode === "static") return;
    const add = () => setHeights(mine);
    let timer = 0;
    if (mode === "assemble-only") {
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io.disconnect();
          timer = window.setTimeout(add, 1400);
        },
        { threshold: 0.6 },
      );
      io.observe(svg);
      return () => {
        io.disconnect();
        window.clearTimeout(timer);
      };
    }
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      window.clearInterval(timer);
      add();
      timer = window.setInterval(add, 1600);
    };
    const onLeave = () => window.clearInterval(timer);
    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointerleave", onLeave);
      window.clearInterval(timer);
    };
  }, [mode]);

  const newest = START.at(-1)!;
  return (
    <svg ref={svgRef} viewBox={VIEW_BOX} fill="none" aria-hidden="true">
      <g transform={`translate(${CHAIN.pending} ${CHAIN.y})`}>
        <path className="chain-link chain-link-pending" d={LINK} />
        <rect
          className="chain-pending-box"
          x={-half}
          y={-half}
          width={CHAIN.size}
          height={CHAIN.size}
          rx="4"
        />
        <circle className="chain-pending-dot" r="3" />
      </g>
      {heights.map((h, i) => {
        const mined = h > newest;
        return (
          <g
            key={h}
            className="chain-slot"
            style={{ transform: `translate(${CHAIN.slots[i]}px, ${CHAIN.y}px)` }}
          >
            <g className="chain-reveal" style={{ "--i": i } as CSSProperties}>
              <path className={mined ? "chain-link chain-link-new" : "chain-link"} d={LINK} />
              <circle className="chain-link-dot" cx={-half - GAP / 2} r="2.5" />
              <g className={mined ? "chain-block chain-new" : "chain-block"}>
                <rect x={-half} y={-half} width={CHAIN.size} height={CHAIN.size} rx="4" />
                <path className="chain-header" d={`M${-half} ${-half + 14}H${half}`} />
                <circle className="chain-header-dot" cx={-half + 9} cy={-half + 7} r="2" />
                {blockRows(h).map((w, r) => (
                  <path
                    key={r}
                    className="chain-row"
                    d={`M-17 ${-3 + r * 9}h${Math.round(34 * w)}`}
                  />
                ))}
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

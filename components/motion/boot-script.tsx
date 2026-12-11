"use client";

// Runs while <head> is parsed, before the body paints, so CSS can rely on
// `html.js` and `html.reduce-motion` from the first frame. MotionProvider keeps
// both classes in sync afterwards.
const source =
  '(function(){var d=document.documentElement;d.classList.add("js");try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("reduce-motion")}catch(e){}})()';

// Executable in the server HTML only. On the client React renders it inert
// (text/plain), which avoids React's "script tag while rendering" warning;
// suppressHydrationWarning accepts the differing type. This is the pattern from
// Next's "Preventing flash before hydration" guide.
export function MotionBootScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: source }}
    />
  );
}

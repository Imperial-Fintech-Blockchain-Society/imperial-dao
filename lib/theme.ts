// Brand palette. Keep in sync with the :root custom properties in app/globals.css.
export const palette = {
  navy: "#0B1240",
  // The crest's own cream: the crest on navy, text on navy, the dark favicon.
  paper: "#f8f6f0",
  // Page and header background.
  background: "#ffffff",
  ink: "#141a3a",
  muted: "#585c73",
  line: "#d9dbe4",
  navySoft: "#2f3f8f",
} as const;

/** Keyboard focus outline colour: navy on light surfaces, paper on navy/ink surfaces. */
export const focusRing = { onLight: palette.navy, onDark: palette.paper } as const;

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  );
}

/** WCAG 2.1 contrast ratio between two #rrggbb colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

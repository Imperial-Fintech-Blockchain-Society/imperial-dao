import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { palette, contrastRatio, focusRing } from "../lib/theme.ts";
test("contrastRatio matches known values", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#ffffff") * 10) / 10, 21);
  assert.equal(contrastRatio("#0B1240", "#0B1240"), 1);
});
test("palette keeps the crest navy and paper exactly", () => {
  assert.equal(palette.navy.toLowerCase(), "#0b1240");
  assert.equal(palette.paper.toLowerCase(), "#f8f6f0");
});
test("text pairs meet WCAG AA (4.5:1)", () => {
  for (const [fg, bg] of [
    [palette.ink, palette.paper],
    [palette.muted, palette.paper],
    [palette.navy, palette.paper],
    [palette.paper, palette.navy],
    [palette.navySoft, palette.paper],
    [palette.ink, palette.background],
    [palette.muted, palette.background],
    [palette.navy, palette.background],
    [palette.navySoft, palette.background],
  ]) assert.ok(contrastRatio(fg, bg) >= 4.5, `${fg} on ${bg}`);
});
test("orange is retired from the palette", () => {
  assert.ok(!("orange" in palette));
});
test("focus outline colours meet 3:1 against their backgrounds", () => {
  assert.ok(contrastRatio(palette.navy, palette.paper) >= 3);
  assert.ok(contrastRatio(palette.paper, palette.navy) >= 3);
});
test("focus ring colour is at least 3:1 on every background it sits on", () => {
  assert.ok(contrastRatio(focusRing.onLight, palette.paper) >= 3);
  assert.ok(contrastRatio(focusRing.onLight, palette.background) >= 3);
  assert.ok(contrastRatio(focusRing.onDark, palette.navy) >= 3);
  assert.ok(contrastRatio(focusRing.onDark, palette.ink) >= 3);
});
test("globals.css :root colours match the palette in lib/theme.ts", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const root = css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  const tokens: Record<string, string> = {
    navy: "--navy",
    paper: "--paper",
    background: "--background",
    ink: "--ink",
    muted: "--muted",
    line: "--line",
    navySoft: "--navy-soft",
  };
  for (const [key, prop] of Object.entries(tokens)) {
    const hex = root.match(new RegExp(prop + "\\s*:\\s*(#[0-9a-fA-F]{6})\\b"))?.[1];
    assert.ok(hex, prop + " is missing from :root");
    assert.equal(hex.toLowerCase(), palette[key as keyof typeof palette].toLowerCase(), prop);
  }
});

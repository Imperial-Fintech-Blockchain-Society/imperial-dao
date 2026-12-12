# Crest and Motion Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the ImperialDAO crest at the centre of the site with a navy-led palette, an assembling, cursor-responsive hero crest, light site-wide motion, a statement band, a partners grid and a navy footer.

**Architecture:** All motion maths lives in pure, unit-tested functions in `lib/motion.ts`. Thin client components apply them with GSAP (`gsap` + `@gsap/react`, ScrollTrigger for the hero pin). A one-off Node script turns the supplied crest SVG into optimised static files plus a typed data module of crest pieces for the animated hero. Server output always renders the crest fully assembled, so the site works with JavaScript off.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, plain CSS (`app/globals.css`), Lucide, GSAP 3.13+ with `@gsap/react`, SVGO and `svg-path-bbox` (dev only), `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-11-crest-motion-redesign-design.md`

## Global Constraints

- Node.js 22.18+ (`package.json` engines). Not currently installed on this machine: Task 0.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code (`AGENTS.md`). This Next.js version differs from older ones.
- No Tailwind, no WebGL, no new third-party services. Only new runtime dependencies: `gsap`, `@gsap/react`.
- Colours: `--navy: #0B1240` primary; `--paper: #f8f6f0` background; `--orange: #e96437` accent only (never large areas); `--green` removed. *From Task 6 on, orange is retired entirely (user change).*
- Body text DM Sans, labels IBM Plex Mono, large headings a display serif (Cormorant Garamond), loaded through the existing `@import` in `globals.css`.
- WCAG 2.1 AA contrast for all text/background token pairs.
- `prefers-reduced-motion: reduce` → no movement anywhere; crest shown assembled.
- Touch-only devices (`(hover: none)` or `(pointer: coarse)`) → hero assembles once, no cursor effects.
- With JavaScript off, every page renders fully, crest assembled, all content visible.
- Animation library plus hero crest data add under 100 KB compressed.
- Cursor parallax moves crest pieces a few pixels at most (max 12 px); the crest must always read as whole. *Changed after approval (Task 9): pieces near the cursor shatter away and rebuild when it leaves; the parallax was removed, so pieces outside the repel radius stay exactly at rest.*
- *Changed after approval (Task 6): orange retired; navy accents; sticky header.*
- No content changes to `lib/content.ts` beyond the new `partners` list and statement copy.
- Reference sites inspire techniques only; copy none of their artwork, copy or visual identity.

## Review Focus

1. **Server/client mismatch:** scatter offsets must be identical on server and client (seeded, never `Math.random()`), or React hydration warnings appear. Test in Task 2.
2. **JavaScript disabled or slow to load:** the crest and revealed sections must be visible without JS. Hidden-until-animated states may only apply under an `html.js` class set by script. Checked in Task 4 and Task 8.
3. **Reduced motion switched on mid-visit:** effects must stop without a reload. `matchMedia` change listener, test of `motionMode` in Task 2, manual check in Task 8.
4. **Hybrid laptops (touchscreen plus trackpad):** a fine pointer present means cursor effects stay on. Test in Task 2 (`motionMode` keys on `hover: hover` and `pointer: fine`, not on touch support).
5. **Resize and back-navigation during the pinned hero:** ScrollTrigger must refresh on resize and be killed on unmount, or the page jumps or stays pinned after client-side navigation. Manual check in Task 8.

---

## File Map

| File | Responsibility |
|---|---|
| `lib/theme.ts` (new) | Palette values as constants plus `contrastRatio()`, the single source the CSS mirrors |
| `lib/motion.ts` (new) | Pure motion maths: `motionMode`, `scatterFor`, `depthFor`, `parallaxOffset`, `magneticOffset` |
| `scripts/prepare-crest.mjs` (new) | One-off: source SVG → `public/brand/*.svg` and `components/crest/crest-data.ts` |
| `assets/brand/crest-source.svg` (new) | Committed copy of the supplied crest file |
| `public/brand/crest-full-navy.svg`, `crest-full-paper.svg`, `shield-navy.svg` (generated) | Static crest files |
| `components/crest/crest-data.ts` (generated) | Typed crest pieces for the hero |
| `components/crest/hero-crest.tsx` (new, client) | Animated hero crest |
| `components/motion/motion-provider.tsx` (new, client) | Sets `html.js`, motion mode, delegated cursor light, scroll reveals, grain |
| `components/motion/magnetic.tsx` (new, client) | `useMagnetic` hook for buttons and circle arrows |
| `components/statement-band.tsx`, `components/partners.tsx` (new) | St Andrews-inspired sections |
| `app/globals.css`, `app/page.tsx`, `app/layout.tsx`, `app/icon.svg`, `components/header.tsx`, `components/footer.tsx`, `components/ui.tsx`, `components/art.tsx`, `lib/content.ts` | Modified |
| `tests/theme.test.ts`, `tests/motion.test.ts`, `tests/crest-data.test.ts`, `tests/content.test.ts` (new) | Unit tests |

---

### Task 0: Environment and baseline

**Files:** none changed except `package-lock.json` if `npm install` updates it.

- [ ] **Step 1:** Install Node.js 22 LTS (`winget install OpenJS.NodeJS.LTS`), open a new terminal, run `node -v`. Expected: `v22.18.0` or later.
- [ ] **Step 2:** Create a branch: `git switch -c feat/crest-motion`.
- [ ] **Step 3:** `npm install`, then `npm test && npm run build && npm run typecheck`. Expected: all pass. If they fail, stop and report; this is the baseline.
- [ ] **Step 4:** Read `node_modules/next/dist/docs/` sections on client components, the `app/icon` convention, metadata and static assets in `public/`. Note any differences that affect Tasks 4–7.
- [ ] **Step 5:** `npm install gsap@^3.13 @gsap/react` and `npm install -D svgo svg-path-bbox`. Commit `package.json` and `package-lock.json`: `chore: add gsap and svg tooling`.

---

### Task 1: Navy palette and display type

**Files:**
- Create: `lib/theme.ts`, `tests/theme.test.ts`
- Modify: `app/globals.css` (`:root` block at lines 1–11, the 2 `var(--green)` uses, any hard-coded greens)

**Interfaces:**
- Produces: `palette: { navy, paper, ink, muted, line, orange }` (hex strings); `contrastRatio(a: string, b: string): number`; CSS custom properties `--navy`, `--paper`, `--ink`, `--muted`, `--line`, `--orange`, `--serif`.

- [ ] **Step 1: Write the failing test** `tests/theme.test.ts`:

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { palette, contrastRatio } from "../lib/theme.ts";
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
  ]) assert.ok(contrastRatio(fg, bg) >= 4.5, `${fg} on ${bg}`);
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, cannot find `lib/theme.ts`.
- [ ] **Step 3:** Implement `lib/theme.ts`. Relative luminance per WCAG 2.1. Choose `ink` and `muted` as navy-tinted greys (e.g. ink close to navy, muted around `#5b5f76`) that pass. Keep `line` as a pale navy-tinted rule colour (not text, so it's not in the AA test). `orange` stays `#e96437`.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Mirror the values in `globals.css` `:root` with a comment `/* keep in sync with lib/theme.ts */`. Add `--navy` and `--serif: "Cormorant Garamond", Georgia, serif`, and add Cormorant Garamond (500, 600, 500 italic) to the `@import`. Remove `--green` and repoint its uses and any dark green surfaces to `--navy`. Apply `--serif` to `h1` and `h2`. Restrict orange to small accents (labels, stars, focus outlines); large orange areas become navy.
- [ ] **Step 6:** `npm run build`, then view `/` and `/about` in the browser. Expected: no green left (`grep -n "green" app/globals.css` returns only unrelated words), headings in serif, nothing unreadable.
- [ ] **Step 7:** Commit: `feat: navy-led palette and display serif`.

---

### Task 2: Motion maths

**Files:**
- Create: `lib/motion.ts`, `tests/motion.test.ts`

**Interfaces:**
- Produces:
  - `type MotionMode = "full" | "assemble-only" | "static"`
  - `motionMode(p: { reducedMotion: boolean; canHover: boolean; finePointer: boolean }): MotionMode`
  - `scatterFor(index: number, seed?: number): { x: number; y: number; rotate: number; opacity: number }`
  - `depthFor(centre: { x: number; y: number }, origin: { x: number; y: number }, maxDistance: number): number`
  - `parallaxOffset(pointer: { x: number; y: number }, depth: number, maxPx?: number): { x: number; y: number }`
  - `magneticOffset(pointer: { x: number; y: number }, rect: { left: number; top: number; width: number; height: number }, strength?: number, radius?: number): { x: number; y: number }`

- [ ] **Step 1: Write the failing tests** `tests/motion.test.ts`:

```ts
test("reduced motion always wins", () => {
  assert.equal(motionMode({ reducedMotion: true, canHover: true, finePointer: true }), "static");
});
test("touch-only devices assemble but skip cursor effects", () => {
  assert.equal(motionMode({ reducedMotion: false, canHover: false, finePointer: false }), "assemble-only");
});
test("hybrid laptop with a fine pointer gets full motion", () => {
  assert.equal(motionMode({ reducedMotion: false, canHover: true, finePointer: true }), "full");
});
test("scatter is deterministic so server and client agree", () => {
  assert.deepEqual(scatterFor(7), scatterFor(7));
  assert.notDeepEqual(scatterFor(7), scatterFor(8));
});
test("scatter stays within bounds", () => {
  for (let i = 0; i < 200; i++) {
    const s = scatterFor(i);
    assert.ok(Math.hypot(s.x, s.y) <= 220 && Math.hypot(s.x, s.y) >= 40);
    assert.ok(Math.abs(s.rotate) <= 25);
    assert.ok(s.opacity >= 0 && s.opacity <= 0.4);
  }
});
test("depth is 0 at the centre, 1 at maxDistance, clamped beyond", () => {
  assert.equal(depthFor({ x: 0, y: 0 }, { x: 0, y: 0 }, 100), 0);
  assert.equal(depthFor({ x: 100, y: 0 }, { x: 0, y: 0 }, 100), 1);
  assert.equal(depthFor({ x: 500, y: 0 }, { x: 0, y: 0 }, 100), 1);
});
test("parallax never exceeds 12px and follows the pointer", () => {
  const o = parallaxOffset({ x: 1, y: -1 }, 1);
  assert.ok(o.x > 0 && o.y < 0);
  assert.ok(Math.abs(o.x) <= 12 && Math.abs(o.y) <= 12);
  assert.deepEqual(parallaxOffset({ x: 1, y: 1 }, 0), { x: 0, y: 0 });
});
test("magnetic pull is zero outside the radius and capped inside", () => {
  const rect = { left: 0, top: 0, width: 100, height: 40 };
  assert.deepEqual(magneticOffset({ x: 500, y: 500 }, rect), { x: 0, y: 0 });
  const o = magneticOffset({ x: 90, y: 20 }, rect);
  assert.ok(o.x > 0 && o.x <= 10);
});
```

(Imports as in `tests/theme.test.ts`, from `../lib/motion.ts`.)

- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `lib/motion.ts`. Defaults: `seed = 1`, `maxPx = 12`, `strength = 0.25`, `radius = 80`, magnetic cap 10 px. `scatterFor` uses a small seeded PRNG (e.g. mulberry32 of `seed * 9973 + index`) mapped to angle and distance 40–220, rotate ±25, opacity 0–0.4. `motionMode`: reduced → static; `canHover && finePointer` → full; else assemble-only.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: tested motion maths`.

---

### Task 3: Crest assets

**Files:**
- Create: `assets/brand/crest-source.svg` (copy of the supplied `ImperialDAO-crest-with-wordmark-navy.svg`), `scripts/prepare-crest.mjs`, `tests/crest-data.test.ts`
- Generated: `public/brand/crest-full-navy.svg`, `public/brand/crest-full-paper.svg`, `public/brand/shield-navy.svg`, `components/crest/crest-data.ts`
- Modify: `package.json` (add script `"crest": "node scripts/prepare-crest.mjs"`)

**Source facts:** root `viewBox="64 32 1472 2256"`. Groups: `#crest` (103 paths, `fill="#0B1240"`, `clip-path="url(#lettering)"`, untransformed), `#wordmark` (11 paths, `transform="scale(8)"`), `#tagline` (27 paths, `transform="scale(8)"`). `#lettering` clip path is `transform="scale(8)"`, `clip-rule="evenodd"`: a full rectangle minus the banner letters.

**Interfaces:**
- Produces, in `components/crest/crest-data.ts`:
  - `export const crestViewBox: string` (the shield-only box, tight around `#crest`)
  - `export const letteringClipPath: string` (the `d` of the clip, already scaled to crest coordinates or with its transform kept, as long as it is consistent)
  - `export type CrestPiece = { id: number; d: string; centre: { x: number; y: number }; clipped: boolean }`
  - `export const crestPieces: CrestPiece[]`
  - `export const crestOrigin: { x: number; y: number }` and `export const crestMaxDistance: number`

- [ ] **Step 1: Write the failing test** `tests/crest-data.test.ts`:

```ts
import { crestPieces, crestViewBox, letteringClipPath } from "../components/crest/crest-data.ts";
test("every crest piece is present", () => {
  assert.equal(crestPieces.length, 103);
  assert.ok(crestPieces.every((p) => p.d.length > 0));
});
test("banner pieces that hold lettering are marked clipped, others are not", () => {
  const n = crestPieces.filter((p) => p.clipped).length;
  assert.ok(n > 0 && n < 20, `clipped pieces: ${n}`);
});
test("viewBox and clip path are present", () => {
  assert.equal(crestViewBox.split(" ").length, 4);
  assert.ok(letteringClipPath.length > 0);
});
test("generated data stays small", async () => {
  const { statSync } = await import("node:fs");
  assert.ok(statSync("components/crest/crest-data.ts").size < 120_000);
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Write `scripts/prepare-crest.mjs`. Parse the source with simple string/regex extraction (the file is machine-generated and regular). Run SVGO with path precision reduced (`floatPrecision: 1` on the 1472-wide `#crest` coordinates, `2` on the `scale(8)` groups). Then:
  - Write `crest-full-navy.svg` (all three groups) and `crest-full-paper.svg` (same, fill `#f8f6f0`).
  - Write `shield-navy.svg` (`#crest` plus clip only, tight viewBox).
  - Compute each crest piece's bounding box with `svg-path-bbox`. Its `centre` is the box centre. Mark `clipped: true` when the box intersects the bounding box of any letter sub-path of the clip (the inner sub-paths after the outer rectangle).
  - `crestOrigin` is the shield box centre, and `crestMaxDistance` the largest centre distance.
  - Emit `crest-data.ts` with a header comment `// Generated by scripts/prepare-crest.mjs — do not edit`.
- [ ] **Step 4:** `npm run crest && npm test`. Expected: PASS.
- [ ] **Step 5:** Open each `public/brand/*.svg` in the browser next to the source and compare. Expected: no visible difference at 600 px; letters on the banners crisp; files each under 80 KB.
- [ ] **Step 6:** Commit: `feat: optimised crest assets and hero data`.

---

### Task 4: Animated hero crest

**Files:**
- Create: `components/crest/hero-crest.tsx`
- Modify: `app/page.tsx` (replace `<Globe />` at the hero, add the motto line), `components/art.tsx` (delete `Globe` if unused elsewhere: `grep -rn "Globe" app components`), `app/globals.css` (hero layout, `.hero-crest`, `.hero-motto`)

**Interfaces:**
- Consumes: `crestPieces`, `crestViewBox`, `letteringClipPath`, `crestOrigin`, `crestMaxDistance` (Task 3); `motionMode`, `scatterFor`, `depthFor`, `parallaxOffset` (Task 2); `useMotionMode()` (Task 5. If Task 5 isn't done yet, read the media queries inline and switch to the hook in Task 5).
- Produces: `export function HeroCrest(): JSX.Element` (default import not used).

**Behaviour (from the spec):**
- Server render: every piece at rest, fully assembled, `aria-hidden` SVG. The motto "Act as one, prosper as many" is real text beside it, so screen readers get the text once.
- Clipping: each piece with `clipped: true` gets `clip-path="url(#crest-lettering)"` on its own `<path>`, so the cut-out moves with the piece. No clip on the group.
- `full` and `assemble-only`: on mount, `gsap.from` each piece's `scatterFor(i)` values, stagger by distance from origin, total about 2 s, ease `power3.out`.
- `full` only: after assembly, pointer movement over the hero (normalised −1…1) sets each piece's x/y to `parallaxOffset(pointer, depthFor(piece.centre, crestOrigin, crestMaxDistance))` through `gsap.quickTo` (duration about 0.6). Pointer leaving resets to 0.
- Scroll: ScrollTrigger pins `.hero` for `+=40%`, scrubbing the motto from opacity 0 to 1. No pin in `static` mode. `useGSAP` scope handles cleanup on unmount, and `ScrollTrigger.refresh()` runs on resize (built in).
- `static`: no animation; motto visible.
- Hidden-before-animation styles only under `html.js` (set in Task 5), so no-JS users see the assembled crest.

- [ ] **Step 1:** Implement `HeroCrest` as above with `"use client"`, `useGSAP` from `@gsap/react`, and `gsap.registerPlugin(ScrollTrigger)`.
- [ ] **Step 2:** Swap it into `app/page.tsx` and adjust hero CSS so the crest sits where the globe was. Keep the hero copy, buttons, scroll cue and side text.
- [ ] **Step 3:** `npm run build && npm run typecheck && npm test`. Expected: PASS, no hydration warnings in `npm run dev` console on `/`.
- [ ] **Step 4:** Browser check on `/`: crest assembles in about 2 s and ends identical to `public/brand/shield-navy.svg`; banner letters never smear during or after assembly; moving the cursor shifts pieces visibly but under about 12 px; scroll pins briefly and the motto fades in; navigating to `/about` and back works with no stuck pin.
- [ ] **Step 5:** Commit: `feat: assembling cursor-responsive hero crest`.

---

### Task 5: Site-wide motion

**Files:**
- Create: `components/motion/motion-provider.tsx`, `components/motion/magnetic.tsx`, `public/textures/grain.svg` (small `feTurbulence` noise tile)
- Modify: `app/layout.tsx` (wrap `<body>` content in `<MotionProvider>`), `components/ui.tsx` (`Button` uses `useMagnetic`, so becomes or wraps a client component), `app/page.tsx` (circle arrows), `app/globals.css` (grain, `.reveal`, `.light-card`)

**Interfaces:**
- Consumes: `motionMode`, `magneticOffset` (Task 2).
- Produces:
  - `MotionProvider({ children })`: on mount adds `js` to `<html>`, computes the mode from `matchMedia("(prefers-reduced-motion: reduce)")`, `("(hover: hover)")` and `("(pointer: fine)")`, and updates on `change`. Exposes the mode via context.
  - `useMotionMode(): MotionMode`
  - `useMagnetic<T extends HTMLElement>(): React.RefObject<T | null>`: no-op unless mode is `full`; pointer within radius moves the element by `magneticOffset` via `gsap.quickTo`, springs back on leave.
- Cursor light: one delegated `pointermove` on `document` (mode `full` only) sets `--mx` and `--my` on the nearest `.light-card` ancestor. CSS draws a soft radial highlight from those variables. Apply `.light-card` to `.division-card` and equivalent cards.
- Scroll reveals: elements with `.reveal` start translated 16 px down and transparent **only under `html.js:not(.reduce-motion)`**. An `IntersectionObserver` adds `.is-visible` once and unobserves. Add `.reveal` to section headings and card grids on all pages.
- Grain: `body::after` fixed full-screen overlay using `grain.svg`, `pointer-events: none`, opacity about 0.05, hidden under reduced motion. Check contrast is unaffected.

- [ ] **Step 1:** Implement the provider and hook, wire them into the layout and `Button`, and switch `HeroCrest` to `useMotionMode()`.
- [ ] **Step 2:** `npm run build && npm run typecheck && npm test`. Expected: PASS.
- [ ] **Step 3:** Browser check: buttons pull gently towards the cursor and spring back; the card light follows the cursor; sections fade up once; with DevTools rendering set to emulate reduced motion, all of this stops **without reloading**; with JS disabled, all sections are visible.
- [ ] **Step 4:** Commit: `feat: magnetic buttons, cursor light, reveals and grain`.

---

### Task 6: Brand in header, footer and favicon

**Files:**
- Modify: `components/header.tsx` (replace the hexagon `Mark` with the shield), `components/footer.tsx` (navy footer), `app/icon.svg` (shield), `app/layout.tsx` (OpenGraph image if the docs from Task 0 support a static `public/` image), `app/globals.css` (`.site-footer`, `.brand`)

**Interfaces:**
- Produces: `Mark()` keeps its name and export (used by the footer), now rendering `<img src="/brand/shield-navy.svg" alt="" width height>` (or inline if colour must change). The footer uses `/brand/crest-full-paper.svg`.

- [ ] **Step 1:** Replace the `Mark` contents; check legibility at 32 px in the header. If the shield is mush at that size, simplify it in `prepare-crest.mjs` (drop the smallest pieces by bbox area, below a threshold) and regenerate.
- [ ] **Step 2:** `app/icon.svg` becomes the shield.
- [ ] **Step 3:** Rebuild the footer on `--navy` with paper text: full crest with wordmark at left, existing Explore/social links in columns, copyright line. Keep every existing link.
- [ ] **Step 4 (change requested after approval): navy instead of orange.** Retire orange as the accent: remove `orange` from `lib/theme.ts` and `--orange` from `globals.css`, and repoint every use. "Build it together." in the hero `h1` becomes navy, set in the serif italic (`font-style: italic`) to stay distinct. Small accents (labels, ✳ stars, focus outlines, event-category default) use `--navy` or a new lighter `--navy-soft` tint (add it to `palette` and to the AA test if used for text). Update `tests/theme.test.ts` to match. `grep -n "orange\|#e96437" app components lib` returns nothing.
- [ ] **Step 5 (change requested after approval): sticky header.** The header stays visible at every scroll position (`position: sticky; top: 0`, paper background, a subtle bottom border or shadow once scrolled, z-index above page content). Keep `scroll-padding-top` equal to the header height. The hero ScrollTrigger pin must sit below the header, not under it: start the pin at `top top+=<header height>`, measured at runtime and refreshed on resize. Check that the mobile menu still opens over content.
- [ ] **Step 6:** `npm test && npm run build && npm run typecheck`. Expected: PASS. Browser: the header shield is crisp at 32 px; the header stays put while scrolling the whole homepage and other pages; the hero pin is not hidden under the header; the footer crest is crisp; the favicon shows the shield; every footer link is still present (compare against the old footer link list); no orange anywhere.
- [ ] **Step 7:** Amend the spec (`docs/superpowers/specs/2026-12-11-crest-motion-redesign-design.md`) under a new "Changes after approval" heading: orange retired in favour of navy; sticky header.
- [ ] **Step 8:** Commit: `feat: crest in header, footer and favicon; navy accents; sticky header`.

---

### Task 7: Statement band and partners grid

**Files:**
- Create: `components/statement-band.tsx`, `components/partners.tsx`, `tests/content.test.ts`
- Modify: `lib/content.ts` (add `Partner` type and `partners: Partner[] = []`, plus `statement`), `app/page.tsx` (band after divisions, partners before `JoinSection`), `app/globals.css`

**Interfaces:**
- Produces: `type Partner = { name: string; logo: string; url: string }`; `partners: Partner[]`; `statement: string` (placeholder `"Research. Trade. Build."`, marked `// TODO(society): confirm wording`); `StatementBand()`; `Partners()`, which returns `null` when `partners` is empty.

- [ ] **Step 1: Write the failing test** `tests/content.test.ts`:

```ts
import { partners, statement } from "../lib/content.ts";
test("partners are well formed", () => {
  for (const p of partners) {
    assert.ok(p.name.trim().length > 0);
    assert.match(p.url, /^https:\/\//);
    assert.match(p.logo, /^\/partners\/.+\.(svg|png|webp)$/);
  }
});
test("statement is a short single line", () => {
  assert.ok(statement.length > 0 && statement.length <= 40 && !statement.includes("\n"));
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, `partners` not exported.
- [ ] **Step 3:** Add the content exports and both components. The band is full width, navy, with the statement in `--serif` at display size and `.reveal`. Partners is a responsive logo grid in light cards, logos greyscale until hover.
- [ ] **Step 4:** `npm test && npm run build`. Expected: PASS. Browser: band appears after divisions; no empty partners section is rendered.
- [ ] **Step 5:** Temporarily add one fake partner locally to check the grid layout, then remove it before committing.
- [ ] **Step 6:** Commit: `feat: statement band and partners grid`.

---

> **Order note:** Tasks 9 and 10 were added after approval at the user's request. Run them after Task 7 and before Task 8.

### Task 9: Crest shatters around the cursor (change requested after approval)

The user wants the crest to break apart locally where the cursor is and rebuild itself when the cursor moves away. This replaces the "max 12 px, always reads as whole" rule for pieces near the cursor only. Away from the cursor, and whenever the cursor isn't over the crest, the crest is whole.

**Files:**
- Modify: `lib/motion.ts`, `tests/motion.test.ts`, `components/crest/hero-crest.tsx`

**Interfaces:**
- Produces: `repelOffset(piece: { x: number; y: number }, cursor: { x: number; y: number }, id: number, radius?: number, maxPush?: number): { x: number; y: number; rotate: number }`. Coordinates are crest viewBox units. Defaults: `radius = 260`, `maxPush = 140`. Push points directly away from the cursor with smooth falloff `(1 - d / radius) ** 2`. Rotation is up to ±18°, its sign deterministic from `id` (even +, odd −) and scaled by the same falloff. Zero outside the radius. At `d === 0`, push along a deterministic angle from `id`. Finite output for all finite input.
- Consumes: `crestPieces` (`centre`, `id`), existing parallax.

- [ ] **Step 1: Write the failing tests** in `tests/motion.test.ts`:

```ts
test("repel is zero outside the radius", () => {
  assert.deepEqual(repelOffset({ x: 0, y: 0 }, { x: 1000, y: 0 }, 1), { x: 0, y: 0, rotate: 0 });
});
test("repel pushes away from the cursor, stronger when closer", () => {
  const near = repelOffset({ x: 50, y: 0 }, { x: 0, y: 0 }, 2);
  const far = repelOffset({ x: 200, y: 0 }, { x: 0, y: 0 }, 2);
  assert.ok(near.x > far.x && far.x > 0 && Math.abs(near.y) < 1e-9);
  assert.ok(near.x <= 140);
});
test("repel rotation is capped and its sign follows the id", () => {
  const a = repelOffset({ x: 10, y: 0 }, { x: 0, y: 0 }, 4);
  const b = repelOffset({ x: 10, y: 0 }, { x: 0, y: 0 }, 5);
  assert.ok(a.rotate > 0 && b.rotate < 0 && Math.abs(a.rotate) <= 18);
});
test("repel at the exact cursor point is finite and deterministic", () => {
  const r = repelOffset({ x: 0, y: 0 }, { x: 0, y: 0 }, 7);
  assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Math.hypot(r.x, r.y) > 0);
  assert.deepEqual(r, repelOffset({ x: 0, y: 0 }, { x: 0, y: 0 }, 7));
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, `repelOffset` not exported.
- [ ] **Step 3:** Implement `repelOffset` in `lib/motion.ts`.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Wire it in `hero-crest.tsx`, `full` mode only, after assembly. Convert the pointer to crest viewBox coordinates (reuse the cached rect and scale). Each piece's target is its parallax offset plus `repelOffset`, applied through the existing per-piece `quickTo`s (x, y, plus a new rotation `quickTo` with `transformOrigin` at the piece centre, `svgOrigin` or `transform-box: fill-box`). Breaking apart is quick (about 0.35 s, `power2.out`). On `pointerleave`, every piece rebuilds to rest over about 0.9 s with `power3.out`, staggered by distance from where the cursor left (up to 0.25 s). Clipped banner pieces carry their lettering. No change in `assemble-only` and `static` modes.
- [ ] **Step 6:** `npm run typecheck && npm test && npm run build`. Browser (headless CDP): with the cursor over the crest's centre, pieces within the radius are displaced up to about 140 units and pieces outside it by at most 12 px. After leaving, all transforms return to identity within about 1.2 s. Reduced motion: nothing moves.
- [ ] **Step 7:** Amend the spec's "Changes after approval": the crest shatters locally on hover and rebuilds on leave. Commit: `feat: crest shatters around the cursor and rebuilds`.

---

### Task 10: Block-network backdrop (change requested after approval)

The user picked a "block network" backdrop behind the hero: a faint navy mesh of small square blocks joined by thin lines. Near the cursor, blocks brighten and links thicken and reach towards the pointer, like transactions confirming. It's calm when idle. Hero only, not site-wide.

**Files:**
- Create: `lib/network.ts`, `tests/network.test.ts`, `components/hero/block-network.tsx` (client)
- Modify: `app/page.tsx` (render inside `.hero`, behind content), `app/globals.css`

**Interfaces:**
- Produces:
  - `type NetNode = { x: number; y: number; size: number }`, `type NetLink = { a: number; b: number }`
  - `buildNetwork(width: number, height: number, seed?: number, spacing?: number): { nodes: NetNode[]; links: NetLink[] }`: jittered grid (seeded PRNG, deterministic), `spacing` default 96 px, `size` 3–6 px. Links join each node to neighbours within `1.6 * spacing`, at most 3 links per node, no duplicates (`a < b`). Node count capped at 160, so spacing grows for big screens.
  - `nodeIntensity(node: { x: number; y: number }, cursor: { x: number; y: number } | null, radius?: number): number`: 0 when the cursor is null or beyond the radius (default 200 px), rising smoothly to 1 at the cursor.
  - `BlockNetwork()` component.

- [ ] **Step 1: Write the failing tests** `tests/network.test.ts`:

```ts
test("network is deterministic", () => {
  assert.deepEqual(buildNetwork(1200, 700, 3), buildNetwork(1200, 700, 3));
});
test("nodes stay inside the area and are capped", () => {
  const { nodes } = buildNetwork(4000, 3000);
  assert.ok(nodes.length > 0 && nodes.length <= 160);
  assert.ok(nodes.every((n) => n.x >= 0 && n.x <= 4000 && n.y >= 0 && n.y <= 3000 && n.size >= 3 && n.size <= 6));
});
test("links are unique, ordered and at most 3 per node", () => {
  const { nodes, links } = buildNetwork(1200, 700);
  const seen = new Set(links.map((l) => `${l.a}-${l.b}`));
  assert.equal(seen.size, links.length);
  assert.ok(links.every((l) => l.a < l.b && l.b < nodes.length));
  const degree = new Map<number, number>();
  for (const l of links) for (const i of [l.a, l.b]) degree.set(i, (degree.get(i) ?? 0) + 1);
  assert.ok([...degree.values()].every((d) => d <= 3));
});
test("intensity is 1 at the cursor, 0 beyond radius or with no cursor", () => {
  assert.equal(nodeIntensity({ x: 5, y: 5 }, { x: 5, y: 5 }), 1);
  assert.equal(nodeIntensity({ x: 0, y: 0 }, { x: 500, y: 0 }), 0);
  assert.equal(nodeIntensity({ x: 0, y: 0 }, null), 0);
});
test("tiny or zero-size areas do not crash", () => {
  assert.doesNotThrow(() => buildNetwork(0, 0));
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `lib/network.ts`.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Implement `BlockNetwork`: a `<canvas aria-hidden>` absolutely filling `.hero` behind all hero content (`pointer-events: none`). Size it to the hero with `ResizeObserver` and rebuild the network on resize. Device pixel ratio is capped at 2. Draw with 2D canvas (no WebGL):
  - nodes as navy squares at alpha 0.14
  - links at alpha 0.08, 1 px
  - near the cursor (pointer listener on `.hero`), alpha rises with `nodeIntensity` to 0.55 for nodes and 0.3 for links (1.5 px)
  - the 3 nearest nodes within the radius draw a link to the cursor
  - idle: a very slow drift of at most 3 px per node (sine, seeded phase)
  Run the rAF loop only while the hero is on screen (`IntersectionObserver`) and the tab is visible. Modes via `useMotionMode()`: `full` interactive; `assemble-only` idle drift, no cursor; `static` a single still frame, redrawn on resize. JS off: no canvas (acceptable). Text and buttons stay AA: the backdrop never sits on top of text, and its alphas stay at or below the values above.
- [ ] **Step 6:** `npm run typecheck && npm test && npm run build`. Browser (headless CDP): canvas present behind the hero, no console errors, nodes brighten near the cursor, nothing animates under reduced motion, the loop stops when scrolled away (check `requestAnimationFrame` isn't called while the hero is off screen). Record compressed JS added for `/`.
- [ ] **Step 7:** Amend the spec's "Changes after approval": block-network backdrop in the hero (and remove "No WebGL" ambiguity: 2D canvas). Commit: `feat: interactive block-network hero backdrop`.

---

### Task 8: Whole-site verification

**Files:** none (fix-ups go in their own commits).

- [ ] **Step 1:** `npm test && npm run typecheck && npm run build`. Expected: all pass. Read the build output: `/events` dynamic, others static, as before.
- [ ] **Step 2: Weight.** Compare compressed JS for `/` before (Task 0 build output) and after. Expected: under 100 KB added.
- [ ] **Step 3: Pages.** Visit `/`, `/about`, `/research`, `/events`, `/software`, and a 404. Expected: new colours, type, header and footer everywhere, and no leftover green.
- [ ] **Step 4: Reduced motion** (DevTools emulation), toggled while on `/`: everything stops at once; crest assembled; motto visible.
- [ ] **Step 5: Phone size** (375 × 812, touch emulation): crest assembles once, no cursor effects, layout intact, no horizontal scroll.
- [ ] **Step 6: Keyboard only:** skip link, header, buttons and footer links reachable with visible focus; magnetic movement never hides focus.
- [ ] **Step 7: JavaScript disabled:** crest assembled, all sections visible, links work.
- [ ] **Step 8: Resize and back-navigation:** resize during the hero pin, navigate away and back with browser buttons. Expected: no stuck pin, no jumps.
- [ ] **Step 9: Smoothness:** DevTools Performance recording while moving the cursor over the hero for 5 s on 4× CPU throttling. Expected: no long frames over 50 ms during movement.
- [ ] **Step 10:** Update `README.md` "Links and design" with the crest assets, `npm run crest`, the palette source of truth (`lib/theme.ts`), and the motion rules. Commit: `docs: crest and motion notes`.

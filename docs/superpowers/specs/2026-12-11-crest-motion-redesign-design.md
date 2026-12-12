# Crest and motion redesign: design

Date: 11 December 2026
Status: approved

## Intent

Bring the new ImperialDAO crest to the centre of the public site and give the site a memorable, cursor-responsive feel, while keeping it credible to students, sponsors and industry.

Two reference sites were chosen for different qualities:

- **St Andrews Blockchain** (ustablockchain.com): the calm, professional tone. A full-screen hero pins in place while its mascot (a lion in circuit lines) resolves from scattered dots into a crisp drawing as you scroll. Below it: clean cards for each stream, a bold dark statement band, a sponsor grid and a solid-colour footer.
- **House of Dreamers** (houseofdreamers.com): the motion. The scene responds to the cursor with depth, buttons pull magnetically towards the pointer, and a fine grain texture sits over everything.

We take techniques from both, never their artwork, copy or visual identity.

The crest suits this well. It is built from about 100 separate shapes, like a mosaic, so it can assemble from scattered fragments and its pieces can react to the cursor. That also echoes the motto: *Act as one, prosper as many*.

## Goals

- The crest is the site's identity: in the header, the hero and the footer.
- The homepage hero is a memorable moment: the crest assembles from its fragments, then responds to the cursor with depth.
- Light, consistent motion across the site (magnetic buttons, a cursor light on cards, grain, reveals as you scroll) so it feels like one product.
- Move the colour scheme to navy-led, keeping the warm paper background.
- Borrow the strongest structural pieces of the St Andrews homepage: a bold statement band, a partners grid, a richer footer.

## Non-goals

- No 3D rendering (WebGL) or liquid distortion. A light distortion effect behind the crest could come later as a separate change.
- No changes to content in `lib/content.ts`, page routes, the events calendar logic or the research archive.
- No CMS, analytics or new third-party services.

## Anti-goals (failure even if it technically works)

- It feels like an art exhibition or a game rather than a professional society.
- Motion gets in the way of reading, or makes anyone feel unwell.
- The site becomes slow or janky on an ordinary student laptop or phone.
- The crest looks blurry, distorted or wrong once still (it must end exactly as drawn).
- The site copies either reference site's look.

## Constraints

- Stack stays as it is: Next.js 16 App Router, React 19, TypeScript and plain CSS in `app/globals.css`. No Tailwind. Lucide icons stay.
- `AGENTS.md`: this Next.js version differs from older ones. Read the bundled docs in `node_modules/next/dist/docs/` before writing code.
- Node.js 22.18+ is needed and does not currently appear to be installed on this machine.
- The events page is server-rendered; other pages are prerendered. Animation code must run only in the browser (client components) and must not break prerendering.
- Accessibility: WCAG 2.1 AA contrast; keyboard access unchanged; full respect for "reduce motion".

## Approaches considered

1. **SVG + GSAP (chosen).** The crest stays as real vector shapes. GSAP, a widely used and now free animation library, handles the assembly sequence, pins the hero while scrolling, and drives the depth response to the cursor. Small effects (magnetic buttons, cursor light, grain) are hand-written. Crisp at every size, easy to recolour, one dependency of roughly 25–50 KB, degrades cleanly.
2. **SVG, hand-written only.** Same result with no dependency, but more code to maintain, and scroll pinning and timing are fiddly across browsers. Rejected: more effort for the same result.
3. **WebGL (e.g. Three.js).** Allows liquid distortion like House of Dreamers, but it is heavy (150 KB+), hard on battery and older laptops, makes the crest and motto harder to keep crisp and accessible, and leans towards "exhibition". Rejected by the anti-goals.

Chosen: approach 1.

## Decisions already made

- Colour: **navy-led, keep the paper background.**
- Motion technique: **SVG + GSAP.**

## Design

### 1. Colour and type

- New tokens in `:root`:
  - `--navy: #0B1240`, the crest colour and the primary colour for headings, buttons and dark bands.
  - `--paper` (#f8f6f0) stays as the page background.
  - `--orange` (#e96437) stays as a sparing accent only: small highlights, never large areas.
  - `--green` is retired. Its two uses move to navy.
  - `--ink`, `--muted` and `--line` get retuned towards navy so the greys don't fight the crest.
- Dark bands and the footer use navy with paper-coloured text.
- Type: the crest's wordmark is an elegant italic serif. Add a matching display serif for large headings (builder's call: Cormorant Garamond or similar, loaded like the existing Google Fonts). DM Sans stays for body text, and IBM Plex Mono stays for small labels.

### 2. Crest assets

The supplied file (`ImperialDAO-crest-with-wordmark-navy.svg`, 197 KB) has three groups:

- `crest`: 103 shapes, clipped by a `lettering` clip path that cuts the words SCIENTIA and AGITE UT UNUM FLOREATE UT MULTI out of the banners.
- `wordmark`: 11 shapes ("ImperialDAO").
- `tagline`: 27 shapes ("Act as one, prosper as many").

Prepare from it:

- **Full crest with wordmark** (static file in `public/brand/`) for the footer and social/OG image, in navy and in a paper-coloured version for use on navy backgrounds.
- **Shield-only mark** for the header and favicon, which replaces the hexagon `Mark` in `components/header.tsx` and `app/icon.svg`. Small sizes may need a simplified version; check legibility at 32 px.
- **Animatable hero crest** as an inline SVG component, with each piece addressable.
- Optimise all of them (e.g. SVGO, reduced coordinate precision). The 197 KB source is too heavy to inline as is.

**Watch out:** the lettering cut-outs come from one clip path on the whole group. If pieces move while that clip stays still, the letters will smear across moving pieces. The builder must either apply the cut-out per piece, or keep the banner pieces and their lettering moving together as one unit. The end state must match the original exactly.

### 3. Homepage hero

Replaces the current `Globe` graphic and keeps the existing headline, intro copy and buttons.

```
┌──────────────────────────────────────────────────────────┐
│ [shield] ImperialDAO       About Research Events  [Join] │
│                                                          │
│  IMPERIAL FINTECH & BLOCKCHAIN SOCIETY        ✦  ·  ▪    │
│                                              ·  ▪   ✦    │
│  Research the future.                     ▪   CREST  ·   │
│  Build it together.                        (assembling)  │
│                                              ✦   ·  ▪    │
│  [Find your place]  Meet ImperialDAO ↗                   │
│                                Act as one, prosper as many│
│                         ↓ SCROLL TO EXPLORE              │
└──────────────────────────────────────────────────────────┘
```

- **Assembly:** on load, the crest's pieces start scattered (offset, slightly rotated, faded) and settle into place in a short, staggered sequence. Builder's call on exact timing; around 1.5–2.5 s in total, ending fully assembled without needing to scroll.
- **Scroll:** the hero pins briefly while scrolling starts, and the crest settles further and the motto fades in, inspired by St Andrews. Keep the pin short; nobody should feel stuck.
- **Cursor:** once assembled, pieces shift slightly by depth in response to the cursor (pieces near the edges move more than the centre), smoothly eased. Movement is a few pixels, not a scatter. The crest must read as whole at all times.
- **Touch devices:** no cursor response; assembly runs once, then the crest stays still.
- **Reduced motion:** the crest appears fully assembled with no movement. The motto shows without animation.

### 4. Site-wide motion

- **Magnetic buttons:** primary buttons lean a few pixels towards a nearby pointer and spring back. Pointer devices only.
- **Cursor light on cards:** division cards and similar get a soft light that follows the cursor inside the card.
- **Grain:** a very subtle grain texture over the page, low enough to never reduce text contrast.
- **Scroll reveals:** sections fade and rise slightly as they enter the viewport, once only.
- All of these switch off with reduced motion, and are skipped on touch devices where they make no sense.

### 5. Structure from St Andrews

- **Statement band:** a full-width navy band after the divisions section with one large line in the new serif. Builder's call on the wording, drawn from the site's existing copy (e.g. "Research. Trade. Build."); to be confirmed by the society.
- **Partners grid:** a grid of partner logos. There are no sponsor logos in the repo yet. Build the section driven from `lib/content.ts`, hidden while the list is empty, like the research archive.
- **Footer:** navy background, full crest with wordmark, existing links reorganised into columns.

### 6. Other pages

`/about`, `/research`, `/events` and `/software` pick up the new colours, type, header, footer and site-wide motion automatically. No layout changes beyond what the new tokens bring.

## Quality bar

- Smooth on an ordinary laptop: no visible stutter while the hero animates or the cursor moves.
- Page weight: the animation library and hero crest together add well under 100 KB compressed.
- Fully usable with JavaScript off: the crest renders assembled, links work.
- `npm run build`, `npm run typecheck` and `npm test` pass.
- Checked with reduce motion on, on a phone-sized screen and with the keyboard only.

## Left to the builder

- Exact timings, easing and movement distances, within the limits above.
- The display serif choice.
- How pieces are grouped for depth.
- How the lettering cut-out issue is solved.
- Component and file structure.

## Still to decide (society)

- Wording of the statement band.
- Partner/sponsor logos and links, when available.

## Changes after approval

- Orange is retired as the accent colour. Navy (`--navy`) and a lighter `--navy-soft` (#2f3f8f, 8.7:1 on paper) replace it for labels, stars, focus outlines and hover states; the hero line "Build it together." is navy italic serif.
- The header is sticky (always visible, border and shadow once scrolled). The hero ScrollTrigger pin starts below it, at `top top+=<header height>`, measured at runtime and re-measured on refresh.
- The crest shatters locally on hover and rebuilds on leave (full motion only). Pieces within 260 viewBox units of the cursor are pushed away from it (up to 140 units, falloff `(1 - d/r)^2`) and tilt up to ±18° about their own centres, over 0.35 s. This replaces the earlier "max 12 px, always reads as whole" parallax rule: the parallax was removed, so pieces outside the repel radius stay exactly at rest. When the cursor leaves the hero every piece returns to rest over 0.9 s, staggered up to 0.25 s outward from the exit point, ending exactly as drawn. No change for touch-only devices or reduced motion.
- The hero has a block-network backdrop: a faint navy mesh of small square blocks (3–6 px) joined by thin lines, drawn on a 2D canvas behind all hero content. The non-goal "No 3D rendering (WebGL)" stands: this is plain 2D canvas, no WebGL. It spans the full viewport width (edge to edge, scrollbar excluded) across the hero's height, travels with the hero pin, and never takes pointer events. Blocks sit on a seeded, jittered grid (96 px spacing, at most 160 blocks, spacing grows on very wide screens), each linked to up to 3 near neighbours. Idle: blocks at alpha 0.14, links at 0.08 and 1 px, drifting at most 3 px. Full motion only: near the cursor (200 px) blocks brighten to 0.55, links to 0.3 and 1.5 px, and the 3 nearest blocks draw a link to the pointer. Touch-only devices get the idle drift with no cursor; reduced motion gets one still frame. The animation runs only while the hero is on screen and the tab is visible.
- The network clears softly behind the crest: alpha (including the cursor brightening and the pointer links) is multiplied by a mask that is 0 inside an ellipse over the crest box plus 12 px and rises (smoothstep) to 1 over 40 px beyond it, so the mesh reaches close to the crest but nothing lights up under it; the crest's own shatter is the interaction there. Nodes whose mask is below 0.5 (`CREST_KEEP`), and links whose midpoint is, are dropped and the rest re-link, so the mesh stops cleanly halfway through the feather instead of fading to nothing under the crest.
- The mesh flows around the hero text instead of fading out (this supersedes the earlier per-line quiet blocks and the later wide feathered clearing, which left dead space). Every text line box and button in the hero copy and captions (scroll cue, motto) is padded by 16 px. Nodes whose square (plus 3 px for drift) touches a padded box are removed, links whose segment touches one are dropped, and the remaining nodes re-link to their nearest valid neighbours (up to 3 each); any node left with no links is dropped, so no block sits alone, and nothing is cut or clipped and no line ends at an edge. Cursor links skip segments that cross a box. Elsewhere the network fills the hero at full idle alphas right up to the text. A destination-out fill over the padded boxes guarantees 0 alpha behind text. Boxes are re-measured on resize, font load and every 500 ms; the mesh is re-routed only if a box moved by more than 2 px.
- No depth shift: the cursor parallax is removed. Only the shatter moves pieces, and pieces outside its radius stay exactly at rest while the cursor is over the hero.
- The shatter works from the first frame of the initial assembly, with no dead time. A piece the cursor reaches mid-assembly leaves its assembly tween on the spot. It is pushed by the shatter from wherever it is, with no jump, and fades the rest of the way to full opacity over 0.35 s. When the cursor leaves, it returns to rest with the shatter rebuild (0.9 s, staggered up to 0.25 s), not by resuming the assembly. Pieces the cursor never touches keep assembling on the original timeline, and the motto still fades in at the original assembly end. Every piece ends exactly as drawn, at full opacity, within about 1.5 s of the cursor leaving.
- Task 8 (whole-site verification): fonts are self-hosted with `next/font` (the CSS `@import` of Google Fonts was dropped from the production CSS, so the built site had been rendering in Georgia/Arial fallbacks). The circle arrows on the division cards, the hero side line, the join-section tagline, the "MEMBER LED" chip, the 01/02/03 row numbers and the section eyebrow labels that only restated their heading were removed as template habits; page-intro labels, the hero society label and "OUR FLAGSHIP PROJECT" stay. Small text has an 11 px floor, and on touch screens every link and control is at least 44 px tall.
- The network's idle drift is time-limited (final review, WCAG 2.2.2): it runs at full strength for 5 s after the animation starts, eases to rest over the next second (`driftFactor` in `lib/network.ts`), and the animation loop then stops, so the mesh is still. Touch devices (assemble-only) get about 5 s of drift and then a still mesh. In full mode a pointer move over the hero restarts the loop for the cursor response (user-initiated, so it stays), and the loop stops again once the cursor glow has faded out. Reduced motion is unchanged (one still frame). This supersedes "drifting at most 3 px" as an endless idle animation.
- A social/OG image was added (final review): `app/opengraph-image.png` (1200x630, the full paper crest centred on navy, about 520 px tall) with `opengraph-image.alt.txt`, generated by `scripts/prepare-crest.mjs` with `sharp`. Next serves it as `og:image` and `twitter:image`.
- User-approved addition: the paper-fund panel on the homepage. It fetches the public `https://www.ifbsconsensus.com/api/fund` endpoint on the server (revalidated every 60 s, 4 s timeout, renders nothing on any failure). This relaxes the non-goal of no new third-party services (an external public fetch; no keys, no stored data).
- User-approved addition: the "Past events" photo gallery on `/events` and a homepage photo in the join section, with `eventPhotos` added to `lib/content.ts`. This relaxes the non-goal of no changes to `lib/content.ts` beyond `partners` and statement copy.
- User-approved addition: the type scale was raised (body 17 px, 16 px on phones; lead 20/18 px; small 14 px; mono labels 12 px; buttons 15 px), as tokens in `app/globals.css`.
- User-approved addition: the Imperial College London logo (reversed to paper) in the footer, beside the society line. Written permission from the Union or College brand team is still to be confirmed before production.
- User-approved addition: a GitHub link in the footer.
- User-approved change to the events calendar: clicking the already-selected day keeps it selected instead of toggling back to the month view; "Show the full month" is the one way back. The day buttons carry `aria-current="date"` when selected rather than `aria-pressed`.
- Magnetic buttons are removed (user decision after seeing them: they felt clunky). Buttons are plain links with their hover styles; `magneticOffset` and `components/motion/magnetic.tsx` are deleted.
- Critique fixes (approved 2026-12-12): the user approved the Impeccable critique's design fixes and its copy Option A (with Option B for the Consensus intro and the /research paper-fund line). Inner pages (/about, /research, /events, /software) now open with an upright serif h1 that names the page, no eyebrow and no italic line; only the homepage hero keeps the italic line. One tagline remains besides the motto and the statement band: the `<title>` default is "ImperialDAO — Imperial Fintech & Blockchain Society", the OG and meta description are plain, and the footer slogans, the homepage footnote, the Consensus chips and the diagram footer are gone. The membership CTA reads "Become a member" everywhere, and the join section says membership goes through Imperial College Union. /events opens on the next month with an upcoming event; the /research archive and the /about "Past committees" tab are hidden until they have content. The homepage join photo is the lecture theatre; gallery photos are cropped with object-position, and the launch-panel photo was dropped. The homepage "Stay curious" section and the /software "Build today. Explore tomorrow." section were cut. Heading levels now follow visual weight (the /about statement is a plain h2, the /research paper-fund line is a paragraph, the fund label is a paragraph), "No real money" appears only in the fund panel on the homepage, the engineering card art is navy, the consensus diagram is a figure with an ordered list, the search placeholder uses `--muted`, and the calendar controls are 40 px.

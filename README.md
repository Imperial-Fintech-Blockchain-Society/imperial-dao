# ImperialDAO

The public website for Imperial Fintech & Blockchain Society, built with Next.js 16 (App Router), React 19 and TypeScript, with GSAP for the hero animation.

## Develop

Use Node.js 22.18+ (or a current LTS version) and npm.

```sh
npm install
npm run dev
```

Open http://localhost:3000.

```sh
npm run build      # Production build, including TypeScript validation
npm run start      # Serve the production build
npm run typecheck # Standalone type check after Next.js types are generated
npm test           # Unit tests: events, palette contrast and the CSS palette mirror, motion and network maths, crest data, content, paper fund
npm run crest      # Regenerate the crest assets (only when the crest artwork changes)
```

Tests use Node's built-in runner (`node:test`); there is no browser test suite. Visual and interaction behaviour (motion modes, mobile layout, keyboard use) is checked by hand in a browser.

## Pages

- `/` — Hero with the interactive crest and block-network backdrop, the trading and engineering divisions, recent or upcoming events, IFBS Consensus, a community photo and membership. A partners grid appears automatically once partners are added.
- `/about` — Society structure, the society committee and the ImperialDAO committee beneath it; a "Past committees" tab appears once past members exist.
- `/research` — Searchable archive with article, investment pitch, and slide filters, shown once research is published (a short notice until then).
- `/events` — A dated timeline of event cards. Upcoming events come first, soonest first: the date and weekday on the left, then a card with the time (and a "Today" or "Tomorrow" label), title, type, venue, description, a "Register" button when the event has a `url`, and a cover image when it has an `image`. With nothing coming up it shows "Nothing scheduled right now" and the WhatsApp link. Past events follow on the same timeline, smaller and dimmed: the latest three, with the rest under "Show all past events". Then a "Past events" photo gallery. Helpers are in `lib/calendar.ts` (`splitEvents`, `eventDateLabel`, `relativeDay`); an event still running today counts as upcoming.
- `/software` — the engineering division, IFBS Consensus, the roadmap (Solana planned) and open-source aim.

## Project layout

- `app/` — routes, `layout.tsx` (fonts, motion provider) and `globals.css` (all styling).
- `components/` — page sections; `crest/` (hero crest), `hero/` (block network), `motion/` (motion provider, boot script).
- `lib/` — content (`content.ts`), palette (`theme.ts`), event helpers (`calendar.ts`), and the tested motion and network maths.
- `public/` — crest SVGs and the Imperial logo (`brand/`; Imperial source files in `assets/brand/imperial/`), event photos (`images/events/`), partner logos (`partners/`).
- `docs/superpowers/` — the approved redesign spec and its implementation plan.
- `PRODUCT.md` — who the site is for and what it must do; read by the Impeccable design skill.

## Update society content

Edit `lib/content.ts` for the public links, research archive, and event programme, and `lib/committee.ts` for the committee. Content changes are reviewed in code and published with the site; no database, API keys, or admin account is needed.

### Committee

Edit `lib/committee.ts` (step-by-step handover notes are at the top of the file). ImperialDAO committee members take `team: "dao"` and appear in their own section under the society committee, joined by a line from the member marked `leads: "dao"`. Add a record to `committee` with a name, role, academic year, and `current` flag. Set `current: false` to include a member in the past committee archive. A LinkedIn URL is optional. The supplied current committee is listed under 2026–27.

### Research

The research archive is intentionally empty until actual publications are ready. Each entry accepts `title`, `type` (`Article`, `Investment pitch`, or `Slides`), `topic`, `date` (`YYYY-MM-DD`), `author`, `description`, and `url`. Add PDFs to `public/research/` and use a path like `/research/your-pitch.pdf`, or link to an external publication.

### Events

Use `YYYY-MM-DD` for `date`. Add `endDate` for a multi-day event; it shows as a range ("26–30 Oct", or "30 Oct – 2 Nov" across months) and stays under Upcoming until its last day. Set the event `type` to `Trading`, `Engineering`, or `Community`. Add an optional `description`, registration `url` (shows a "Register" button) and cover `image` (`{ src: "/images/events/name.jpg", alt: "…" }`, with the file in `public/images/events/`). Without an image the card simply has no cover.

The supplied October programme is entered as **October 2026**, based on the date of the brief. Times and venues are marked to be announced; an upcoming event with neither shows "Time and venue to be announced". "Today" is the current date in the Europe/London timezone. Event dates are calendar dates, not UTC-shifted timestamps.

### Statement band and partners

The navy statement band on the homepage reads from `statement` in `lib/content.ts`. It is empty for now, which hides the band; set it to a confirmed line of at most 40 characters to show it again (`tests/content.test.ts` checks the length). To show sponsors, add the logo file to `public/partners/` and an entry to `partners` with `name`, `logo` (for example `/partners/acme.svg`) and an `https://` `url`. The partners section stays hidden while the list is empty, and `tests/content.test.ts` rejects invalid entries.

### Event photos

Photos live in `public/images/events/` and are listed in `eventPhotos` in `lib/content.ts` with their `src`, descriptive `alt` text and pixel size. They are shown without captions as a "Past events" gallery on `/events`, and served resized through `next/image`, so originals around 2000 px wide are fine. Each photo can set `position` (CSS object-position) and `aspect` (the lead slot's aspect ratio) so projected third-party slides, sponsor logos and Instagram carousel dots stay out of frame; crop each new photo and look at it before adding it. The homepage join photo is `joinPhoto`. Only add photos the people pictured are happy to see published. `tests/content.test.ts` checks every photo has alt text and that the file exists.

### Links and design

The membership and social links come from https://linktr.ee/blockchain_ic. The specific membership product is for 2026–27; update it for future academic years. Design uses plain CSS in `app/globals.css`, Lucide icons and original SVG diagrams. Fonts (Newsreader for headings and the wordmark, Geist for text, Geist Mono for small labels) are self-hosted with `next/font` in `app/layout.tsx`; do not go back to a CSS `@import`, which the production build drops.

- **Palette:** `lib/theme.ts` is the source of truth (navy-led on a white background: navy, paper, background, ink, muted, line, navy-soft). `paper` is the crest's cream, used for the crest and text on navy; `background` (white) is the page and header. `app/globals.css` mirrors it in `:root`; keep the two in sync (`tests/theme.test.ts` checks contrast).
- **Crest:** the source artwork is `assets/brand/crest-source.svg`. `npm run crest` (scripts/prepare-crest.mjs) turns it into the optimised SVGs in `public/brand` (full crest in navy and paper, the header shield, the small shield, and the favicon in `app/icon.svg`: the small shield centred on a transparent square, navy in light mode and paper white when the browser is dark), the per-piece hero data in `components/crest/crest-data.ts`, and the 1200x630 social card `app/opengraph-image.png` (the full paper crest on navy, rendered with `sharp`, with its alt text in `app/opengraph-image.alt.txt`). Re-run it only when the artwork changes.
- **Motion:** `components/motion/motion-provider.tsx` picks one mode per visit and follows changes live. `full` (mouse or trackpad): the hero crest assembles, shatters around the cursor and rebuilds, the block network drifts for about 5 s, then rests, and wakes to react to the cursor, cards get a soft light. `assemble-only` (touch): the crest assembles once and the network only drifts, for about 5 s, then rests; nothing follows a finger. `static` (`prefers-reduced-motion: reduce`): nothing moves; the crest is drawn assembled and the network is one still frame. Without JavaScript everything is visible and assembled. Animations pause off screen and in hidden tabs. The homepage division cards (`components/art.tsx`) draw an order-book depth chart and a block chain: both rise in when revealed; in `full` the depth chart breathes and shows a crosshair under the pointer, and hovering the Engineering card mines a block every 1.6 s; in `assemble-only` one block is mined after the card comes into view; in `static` both are still. Motion maths lives in `lib/motion.ts`, `lib/network.ts` and `lib/card-art.ts`, with tests.
- **Accessibility:** every focusable element has a visible focus ring (paper on navy sections, navy elsewhere), small text is never below 11 px, and on touch screens links and controls are at least 44 px tall.

## Production

The site is deployed on Vercel through its GitHub integration. Every push to `main` deploys to production. Other branches and pull requests get their own preview URL, which is the place to check a change on a real phone before merging. A failed build leaves the live site unchanged.

It also runs on any Node-compatible Next.js host with `npm run build` and `npm run start`. No environment variables are required.

The site's public address comes from `lib/site.ts`: on Vercel it uses the production domain (`VERCEL_PROJECT_PRODUCTION_URL`, set automatically), elsewhere `http://localhost:3000`. It is the `metadataBase` for the social card and the base of `/sitemap.xml` (`app/sitemap.ts`) and `/robots.txt` (`app/robots.ts`). Add new top-level pages to `sitePaths` in `lib/site.ts` so they appear in the sitemap. Sections that have no content yet stay hidden and reappear automatically once content exists: the /research archive (search, filters and list; a one-line notice shows meanwhile) while `research` is empty, and the /about "Past committees" tab while no committee member has `current: false` (`hasPastCommittee` in `lib/committee.ts`). The events route is server rendered so the upcoming/past split always uses the current London date. Other pages are prerendered.

### Paper fund panel

The Consensus section on the homepage shows the live value of the society paper fund (simulated USD, no real money). It reads the public `https://www.ifbsconsensus.com/api/fund` endpoint on the server (`lib/fund-server.ts`) with `fetch` `next.revalidate: 60` and a 4 s timeout, so the page stays prerendered and refreshes about once a minute. Parsing, formatting, the return-% maths and the chart geometry are in `lib/fund.ts`, with tests. The chart shows daily closes from `history`. If the endpoint is down, slow or returns something unexpected, the panel renders nothing and the rest of the page is unaffected. No environment variables or keys are needed.

The endpoint's `history` array grows every day (about 6.7 KB a day; the response is already several hundred KB). The panel reduces it to daily closes (London days, plus the latest point) and draws a small inline SVG value-over-time chart with a dashed line at the starting capital. Around 2 MB the response will no longer fit Next's data cache and each refresh will refetch uncached. Ask the IFBS Consensus maintainers for a summary endpoint (or a `?history=0` option) and switch `lib/fund-server.ts` to it.

### Upgrading Next.js

Upgrades are a deliberate decision, not automatic. `next.config.ts` sets `experimental.agentUpgrade: false` so `next dev` does not write upgrade reminders into `AGENTS.md`. To upgrade, bump `next` in `package.json`, run `npm install`, then `npm run typecheck`, `npm test` and `npm run build`. Restart a running `next dev` afterwards: an old dev server serves errors once its files are replaced.

IFBS Consensus remains an external app. The public site describes the current off-chain platform and future Solana/open-source plans; it does not collect votes or simulate fund performance itself.

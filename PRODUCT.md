# Product

<!-- impeccable:product-schema 1 -->

> Written by `/impeccable init` in a delegated run with no interview channel. Facts come from `README.md`, `lib/content.ts`, the approved design doc `docs/superpowers/specs/2026-12-11-crest-motion-redesign-design.md`, and the brief the user gave for this run. Items marked _(inferred)_ were not confirmed by the society; items marked _unknown_ are open.

## Platform

web

## Users

- **Prospective members:** Imperial College London students deciding whether to join. They arrive from the society's Linktree, social channels, freshers' activity or word of mouth, usually on a phone _(inferred)_, and want to know what the society does, which division fits them, what is coming up, and how to sign up.
- **Current members:** check events, find the research archive, and reach the IFBS Consensus app.
- **Committee:** maintain content in `lib/content.ts` and point people to the site.
- **Sponsors and industry partners:** judge whether the society is credible and organised enough to work with. Partner logos are not yet supplied.

## Product Purpose

The public website of the Imperial Fintech & Blockchain Society, which also goes by ImperialDAO. It explains the society and its two divisions (trading and engineering), presents IFBS Consensus (the society's member pitching and voting app), lists events and research, and drives membership sign-up through the Imperial College Union shop. Success means students understand what the society does within a few seconds and buy a membership or join the WhatsApp community.

## Positioning

A student society at Imperial that pairs market research with building real software: the trading division writes research and investment pitches and tests them with a paper fund (simulated capital, never real money), and the engineering division builds IFBS Consensus, where members pitch and vote on those ideas. Off-chain today, with a planned move to Solana and an ambition to open-source all society software. How it differs from other Imperial finance or tech societies: _unknown_ beyond this pairing.

## Operating Context

- Linktree (https://linktr.ee/blockchain_ic) is the hub for social links; WhatsApp is the main community channel.
- Membership is bought on the Imperial College Union shop (2026–27 product).
- IFBS Consensus is an external app at https://ifbsconsensus.com. The site describes it and shows a read-only paper fund value and chart fetched from its public API, but does not collect votes.
- Events run on the Imperial academic calendar; dates are Europe/London calendar dates.

## Capabilities and Constraints

- Pages: `/` (home), `/about` (structure and committee directory), `/research` (searchable archive with Article, Investment pitch and Slides filters), `/events` (Monday-first calendar with agenda), `/software` (Consensus, off-chain and on-chain teams, roadmap).
- Content lives in `lib/content.ts`, reviewed in code. No CMS, database, analytics or admin login.
- Next.js 16 App Router, React 19, TypeScript, plain CSS in `app/globals.css`, Lucide icons. `/events` is server-rendered; other pages are prerendered.
- Terminology: "ImperialDAO" and "Imperial Fintech & Blockchain Society" (IFBS) are the same society; "IFBS Consensus" is the app; "paper fund" means simulated capital.
- Open: statement band wording (the band is hidden until the society confirms a line; "Research. Trade. Build." was dropped as generic), partner and sponsor list, event times and venues (currently "To be announced"), past committee records, founding date, member numbers.

## Brand Commitments

- Name: ImperialDAO / Imperial Fintech & Blockchain Society.
- Crest artwork (`assets/brand/crest-source.svg`) with the motto "Act as one, prosper as many" (Latin on the banner: AGITE UT UNUM FLOREATE UT MULTI). The crest is the site's identity in header, hero and footer.
- Tone: calm, professional and credible to students, sponsors and industry; must not feel like an art exhibition or a game (design doc anti-goals).
- Settled by the user: navy-led palette on a white background (changed from warm paper in December 2026; the crest keeps its cream), the crest shatter interaction, the hero block-network backdrop, the statement band (shown only with confirmed wording), the sticky header with the crest. No manifesto strip.

## Evidence on Hand

- Current committee (2026–27): six named members with roles, in `lib/content.ts`. No photos, no LinkedIn links yet.
- October 2026 events programme: four entries (Microsoft AI talk, Intro to ImperialDAO, Google DeepMind & partners hackathon workshop week and hackathon), times and venues to be announced.
- Research archive: empty until real publications exist. Do not fabricate entries.
- Partners: none confirmed. Do not invent logos or sponsor names.
- No testimonials, member counts, fund performance or press. Do not fabricate them.

## Product Principles

1. Honest over impressive: never imply real money, live on-chain functionality or partners that do not exist.
2. Membership is the main action; every page should lead to it without pressure.
3. Two divisions, one society: trading and engineering are presented as equals that feed each other through Consensus.
4. Content is maintained by rotating student committees, so layouts must hold up when lists are empty or short.

## Accessibility & Inclusion

WCAG 2.1 AA contrast, full keyboard access with visible focus rings, full respect for `prefers-reduced-motion`, small text never below 11 px, touch targets at least 44 px tall on touch screens, and the site usable with JavaScript off.

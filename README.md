# ImperialDAO

The public website for Imperial Fintech & Blockchain Society, built with Next.js App Router, React, and TypeScript.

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
npm test           # Calendar and multi-day event tests
```

## Pages

- `/` — Society introduction, trading and engineering divisions, IFBS Consensus, and membership.
- `/about` — Society structure and current/past committee directory.
- `/research` — Searchable archive with article, investment pitch, and slide filters.
- `/events` — Interactive Monday-first calendar, event categories, date selection, and monthly agenda.
- `/software` — IFBS Consensus, off-chain and on-chain teams, Solana plans, and open-source ambition.

## Update society content

Edit `lib/content.ts`. It contains the public links, committee directory, research archive, and event programme. Content changes are reviewed in code and published with the site; no database, API keys, or admin account is needed.

### Committee

Add a record to `committee` with a name, role, academic year, and `current` flag. Set `current: false` to include a member in the past committee archive. A LinkedIn URL is optional. The supplied current committee is listed under 2026–27.

### Research

The research archive is intentionally empty until actual publications are ready. Each entry accepts `title`, `type` (`Article`, `Investment pitch`, or `Slides`), `topic`, `date` (`YYYY-MM-DD`), `author`, `description`, and `url`. Add PDFs to `public/research/` and use a path like `/research/your-pitch.pdf`, or link to an external publication.

### Events

Use `YYYY-MM-DD` for `date`. Add `endDate` for a multi-day event; the calendar includes both endpoints and supports events crossing month boundaries. Set the event `type` to `Trading`, `Engineering`, or `Community`. Add an optional `description` and registration `url`.

The supplied October programme is entered as **October 2026**, based on the date of the brief. Times and venues are marked to be announced. The calendar opens on the current month in the Europe/London timezone. Event dates are calendar dates, not UTC-shifted timestamps.

### Links and design

The membership and social links come from https://linktr.ee/blockchain_ic. The specific membership product is for 2026–27; update it for future academic years. Design uses CSS in `app/globals.css`, Lucide icons, original SVG diagrams, and Google Fonts (with system fallbacks).

## Production

Deploy to any Node-compatible Next.js host with `npm run build` and `npm run start`. No environment variables are required. The events route is server rendered so the calendar always opens at the current London date. Other pages are prerendered.

IFBS Consensus remains an external app. The public site describes the current off-chain platform and future Solana/open-source plans; it does not collect votes or simulate fund performance itself.

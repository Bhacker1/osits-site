# Old Saybrook IT Solutions — Marketing Site

Next.js 16 (App Router) + React 19 + Tailwind CSS v4, no other runtime
libraries. The forms post to Discord webhooks; Express and the ad offers are
sold through Stripe Checkout.

The app has two route groups under one bare root layout (`app/layout.tsx`):

- `app/(site)/` is the studio's own site. Its layout draws the header,
  `<main>` and footer (`components/site/SiteChrome.tsx`).
- `app/(sims)/demos/<slug>/` are the live demos: whole websites for made-up
  businesses, each with a customer side and an owner side, and none of the
  studio's chrome. They share `app/(sims)/demos/_kit/` (read its README
  before touching one) and are registered in `content/demos.ts`. They are
  never indexed. The page that presents them is `app/(site)/demos/`.

- Design system, tokens and page rules: [`components/README.md`](components/README.md)
- What only the owner can do (domain, listings, keys): [`OWNER-CHECKLIST.md`](OWNER-CHECKLIST.md)
- Every fact on the site lives in `content/*.ts`. Change it there, not in a page.

## Develop

```bash
npm install
npm run dev          # http://localhost:3000
```

To look at the real thing (what Vercel serves), build and start it:

```bash
npm run build && npx next start -p 3131     # http://localhost:3131
```

`npm run build` runs two checks around the build and fails if either does:

- `scripts/honesty-check.mjs` (before): no ratings, review counts, scarcity,
  agency voice or badge-style claims anywhere in `app`, `components`,
  `content` or `lib`.
- `scripts/check-build.mjs` (after): no words glued together in the
  prerendered pages (a missing `{" "}` in JSX).

Also: `npm run typecheck`, `npm run lint`.

## Environment variables

Copy `.env.example` to `.env.local`. None is needed on your own machine; set
them in Vercel for production.

| Variable | What it does |
|---|---|
| `DISCORD_BOOKING_WEBHOOK_URL` | Where the contact forms send a new inquiry (a push notification on the owner's phone). Required in production: without it a form tells the visitor the send failed and offers email and the phone number instead. In development a submission just succeeds without posting, so the flow can be tested. |
| `DISCORD_EMERGENCY_WEBHOOK_URL` | A separate, loud channel for the emergency form. Falls back to the booking webhook. |
| `STRIPE_SECRET_KEY` | Turns on the "Buy" buttons (Express, the two ad offers). It is read at build time: without it the pages show "Start with a free call" instead, and nothing else changes. |

Discord webhook, one time: **Server Settings → Integrations → Webhooks → New
Webhook**, pick the channel, copy the URL.

## Deploy

The GitHub repository is connected to Vercel: every push to `main` deploys to
production, and every other branch gets a preview URL. Commits must be authored
by the Vercel account's email, or the Hobby plan blocks the deployment.

After each production deploy, a GitHub Action (`.github/workflows/indexnow.yml`)
runs `scripts/indexnow.mjs`, which tells Bing and the other IndexNow search
engines to recrawl the pages in the sitemap.

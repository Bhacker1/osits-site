# Old Saybrook IT Solutions — Marketing Site

Next.js 16 + Tailwind v4 (three.js + React Three Fiber in the lab demos only). Contact form posts to a Discord webhook.

## Develop

```bash
npm install
npm run dev
```

<http://localhost:3000>

## Discord webhook setup (one time)

The contact form sends new inquiries to a Discord webhook so you get a push
notification on your phone the moment someone fills it out.

1. In Discord: **Server Settings** → **Integrations** → **Webhooks** →
   **New Webhook**. Name it something like "OSITS Inquiries". Pick the
   channel that should receive notifications. Copy the **Webhook URL**.
2. Copy `.env.example` to `.env.local` and paste the URL into
   `DISCORD_BOOKING_WEBHOOK_URL`.
3. Restart `npm run dev`. The next form submission will fire a rich
   embed to Discord with all the lead's details.

In development without the env var set, the API returns success without
posting (so the UI flow still works for testing). In production the env
var is required.

## Deploy

Push to GitHub. Import the repo in Vercel. **Set Root Directory to
`beni-portfolio`** in the Vercel project settings. Add
`DISCORD_BOOKING_WEBHOOK_URL` as an environment variable. Vercel
auto-deploys every push to `main` after that.

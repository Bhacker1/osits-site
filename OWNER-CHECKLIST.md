# Owner checklist — before this upgrade goes live

Everything the site states is either independently verified or something you
published yourself on the old site. The items below are the ones only you can
confirm. Each one is a one-line switch in `content/`; nothing here needs code.

## 1. Must do before deploying

- [x] **Jennifer Higgins' OK to be featured.** (You confirmed you have it, 2026-09-29.) The Whole Health Wellness case
      study names her practice and shows screenshots that include her brand-shoot
      photos. Get her written OK (a text or email is fine).
      Switch: `content/work.ts` → `consent.granted` (currently `true`). Set it to
      `false` and the case study, its card, its OG image and its sitemap entry all
      disappear.
- [ ] **Ask Jennifer for one real sentence** about working with you. When you have
      it (with her permission), add it as `whw.testimonial` in `content/work.ts`.
      It renders only when it exists. Never paraphrase or invent one.
- [ ] **Fix Whole Health Wellness's canonical URL** (on her site, not this one).
      Today every canonical tag, sitemap URL and JSON-LD URL on her site points
      at `wholehealthwellness.com`, which is a *different business in Virginia*,
      because `src/lib/site.ts` falls back to that domain. Her own domain,
      `whole-health-wellness.com`, is a GoDaddy masked forward: only the root
      works, and every sub-page 404s. So do it in this order:
      1. In her Vercel project, add `whole-health-wellness.com` and
         `www.whole-health-wellness.com`.
      2. At GoDaddy, remove the masked forwarding and point DNS at Vercel
         (apex A record `76.76.21.21`, `www` CNAME `cname.vercel-dns.com`).
      3. Check that `curl -I https://whole-health-wellness.com/services` returns 200.
      4. Only then set `NEXT_PUBLIC_SITE_URL=https://whole-health-wellness.com`
         in her Vercel project and redeploy.
      If DNS can't move yet, set `NEXT_PUBLIC_SITE_URL=https://whole-health-wellness.vercel.app`
      in the meantime, so her canonicals at least point at her own site.
      **Then** set `gates.canonicalFixed` to `true` in `content/work.ts`. Until
      then, the case study leaves out its search-setup claims and links to her
      vercel.app address.

- [x] **The shoreline photo's license.** You weren't sure where it came from, so
      it came off the home page and /about on 2026-09-29 and moved to
      `withheld/` (not served). The home page keeps its "Where the studio is"
      line as text. To bring a photo back, use one you took; see the comment
      in `app/_home/Daybreak.tsx`.

## 2. Claims carried over from your old site: still true?

`node scripts/honesty-check.mjs` prints these on every build.

- [ ] You carry **liability insurance** (FAQ, About, founder facts).
- [ ] **5+ years** of coding (founder facts).
- [ ] You **reply within 24 hours** (hero, contact, FAQ).
- [ ] **Can people text (860) 510-8692?** The hero says "Call" today. If texts
      reach you, set `phone.texts` to `true` in `content/brand.ts` and it will say
      "Call or text".
- [ ] The emergency form pages you **at any hour**, and people should call if
      they don't hear back **within 15 minutes**.
      Switch: `content/site.ts` → `emergency.anyHour` / `emergency.callbackMinutes`
      (set to `null` to drop the minutes sentence).
- [ ] Your age (**17**, confirmed 2026-12-09) and `ageConfirmedOn` in `content/site.ts`. The build fails
      if it hasn't been re-confirmed in 330 days, so it can't go stale the way
      "Spring '26" did.
- [ ] "A **real mockup of your homepage** before you sign" is your free offer.
      The new homepage headline says "See your new homepage before you pay a cent."
- [ ] The **"What I won't do"** pledges on /about (no invented reviews, no
      unverifiable claims, no lock-in, no fake urgency) are promises you're happy
      to make publicly.
- [ ] The **"Sometimes I build first"** paragraph on /process describes your spec
      demo method without naming anyone. It says previews are never linked from
      this site and stay out of search results. That's true today: they're
      unlisted and noindexed, but anyone with the link can open them. If you'd
      rather say "if they're not interested, I take it down", commit to deleting
      declined previews (or turn on Vercel Deployment Protection) first.
- [ ] **The satisfaction guarantee's wording.** The site now says: "If, within
      30 days of launch, you tell me your new site isn't materially better than
      what you had, I refund the final milestone. Its amount is in your
      proposal." That spells out what your old wording implied. Check it's what
      you mean, and decide what "better" means for a business with no site yet.
- [ ] **Are the tiers cumulative?** Your old FAQ said Professional *and*
      Custom/Enterprise builds come with a content editor, so Custom now lists it.
      If Custom includes *everything* in Professional (SEO, analytics, etc.), say
      so and the rate card can show "Everything in Professional, plus:".

- [ ] **The towns you serve in person.** /web-design-old-saybrook-ct, llms.txt and
      the structured data list Old Saybrook, Westbrook, Essex, Old Lyme, Deep
      River, Lyme, Clinton, Chester, Killingworth, East Lyme and Madison as towns
      where you'll meet clients at their business. Remove any you won't drive to.
      Switch: `content/site.ts` → `serviceArea.towns`.

## 3. Optional switches

- [ ] **Availability line.** It defaults to "Taking new projects" and promises
      no start date. Set `availability.mode` in `content/site.ts` to `"auto"` to
      show "Now booking {Month} starts", computed daily, or `"paused"` when
      you're full.
- [ ] **Care-plan inclusions.** /pricing says care plans start at $199/month but
      doesn't list what's included, because you haven't published that. Add
      items to `ongoing.carePlanInclusions` in `content/pricing.ts` and they appear.
- [ ] **LeadForge** appears on /work as "My product" (not on the homepage). Remove
      it from `content/work.ts` if you'd rather local business owners didn't see
      a lead-finding tool.

## 4. Off-site, and worth more than any code

Google's local results ("web designer near me", the map pack) are decided
mostly by your Google Business Profile, your distance from the searcher, and
your reviews. ChatGPT's answers lean on Bing's index and on what other sites
say about you. The code is done; these steps are yours, roughly in this order.

- [ ] **1. Put the site on your own domain (the biggest technical fix).** Today
      GoDaddy only forwards oldsaybrookitsolutions.com to osits-site.vercel.app,
      so Google credits the vercel.app address and your domain has no pages
      of its own. `www` doesn't resolve at all.
      1. Vercel → osits-site → Settings → Domains: add `oldsaybrookitsolutions.com`
         and `www.oldsaybrookitsolutions.com` (set www to redirect to the apex).
      2. GoDaddy → DNS for oldsaybrookitsolutions.com: turn off Forwarding; set
         the `@` A record to `76.76.21.21` (delete the two `3.33.251.168` /
         `15.197.225.128` forwarding A records); add a `www` CNAME to
         `cname.vercel-dns.com`. **Don't touch the MX records**
         (`mx1/2/3-usg1.ppe-hosted.com`): that's your email.
      3. When Vercel shows both domains as valid, set
         `NEXT_PUBLIC_SITE_URL=https://oldsaybrookitsolutions.com` (Production)
         and redeploy. Canonicals, the sitemap, llms.txt and JSON-LD switch over,
         and osits-site.vercel.app starts 308-redirecting to your domain
         (next.config.ts), so Google moves everything over.
- [ ] **2. Google Search Console.** Add a *Domain* property for
      oldsaybrookitsolutions.com (verify with the TXT record it gives you, at
      GoDaddy), submit `https://oldsaybrookitsolutions.com/sitemap.xml`, then use
      URL Inspection → Request indexing on `/` and `/web-design-old-saybrook-ct`.
- [ ] **3. Bing Webmaster Tools** (this is ChatGPT's search index). Sign in, choose
      "Import from Google Search Console", and submit the sitemap there too.
      IndexNow (it tells Bing about changed pages within hours) now runs by
      itself after every production deploy (`.github/workflows/indexnow.yml`),
      and switches to your domain as soon as the domain serves the site.
- [ ] **4. Google Business Profile.** business.google.com → add
      "Old Saybrook IT Solutions" (the exact name, no added keywords: stuffing
      the name gets profiles suspended). Service-area business, address hidden.
      Primary category **Website designer**. Service areas: the towns in
      `serviceArea.towns`. Website: `https://oldsaybrookitsolutions.com/`.
      Phone (860) 510-8692. Add your services with the prices from /pricing, a
      real photo of you, and the description from the top of
      /web-design-old-saybrook-ct. Post an update when you launch a client site.
- [ ] **5. The same name, phone and town everywhere.** Bing Places (import from
      Google), Apple Business Connect (Siri, Apple Maps and Apple Intelligence),
      Yelp, a Facebook page, a LinkedIn company page, Nextdoor, and the Old
      Saybrook Chamber of Commerce directory (a local link Google trusts). Paste
      each profile URL into `sameAs` in `lib/schema.ts`: that's what ties them
      together as one business for search engines and AI assistants.
- [ ] **6. Reviews, the ranking factor you can't fake.** After every launch, send
      the client your Google review link (Business Profile → "Ask for
      reviews"). Never offer anything in exchange and never write one yourself;
      Google removes them and can suspend the profile. Your direct rival
      (Shoreline Web Solutions, Old Lyme) has 10.
- [ ] **7. Get mentioned where AI assistants look.** When ChatGPT answers "best
      web designer in Old Saybrook" it repeats directories and local press.
      List the studio on Clutch, UpCity and DesignRush (free tiers); pitch the
      local papers (Shore Publishing / Zip06, The Day) on a 17-year-old running
      a registered web studio in town; answer web questions honestly, as
      yourself, in local Facebook groups and r/Connecticut.
- [ ] **8. Credit line on client sites.** With the client's OK, a small "Website
      by Old Saybrook IT Solutions" footer link on each site you build: a real
      local backlink that search engines and AI assistants can follow.
- [ ] **9. Check it's working** (4–8 weeks after step 1): search Google for
      `site:oldsaybrookitsolutions.com`, then "web designer Old Saybrook" in a
      private window; ask ChatGPT (with search on) "who builds websites for
      small businesses in Old Saybrook, CT?".

### Already on your list

- [ ] **Re-measure after deploying.** /colophon shows a Lighthouse run from a
      production build tested before launch (99 / 100 / 100 / 100 on the home
      page). Once the site is live, run PageSpeed Insights on the real URL and
      put its numbers in `content/lab-results.ts`, so the page reports the live
      site.
- [ ] **Discord webhooks.** Confirm `DISCORD_BOOKING_WEBHOOK_URL` (and optionally
      `DISCORD_EMERGENCY_WEBHOOK_URL`) are set in the Vercel project. In
      production the forms show an email fallback if they're missing.

## 5. Express ($500, bought online with Stripe)

Express is the only thing on the site anyone can pay for online. It shows on
/pricing (above the packages, at `/pricing#express`) and in the home page's
pricing section. Everything about it lives in `express` in
`content/pricing.ts`; the Stripe code is `lib/stripe.ts` and
`app/_checkout/actions.ts` (shared with the ads, §6).

- [ ] **Turn checkout on.** (`STRIPE_SECRET_KEY` added in Vercel 2026-10-13.) Without a key, the card shows with a "Start with a
      free call" button and nothing can be bought.
      1. Stripe Dashboard → Developers → API keys. Start with the **test**
         secret key (`sk_test_…`).
      2. Vercel → osits-site → Settings → Environment Variables → add
         `STRIPE_SECRET_KEY` for Production (and Preview if you want), then
         **redeploy**: the pages read the key at build time.
      3. On the live site, press "Buy now, $500" and pay with card
         `4242 4242 4242 4242`, any future date, any CVC. You should land on
         /express/thanks with "Payment received".
      4. Swap the key for the **live** one (`sk_live_…`) and redeploy.
      Paste the key into Vercel yourself. Don't send it in a chat or an
      email, and never commit it.
- [ ] **Get told when someone buys.** Stripe → Settings → Personal details /
      Communication preferences: turn on email for **successful payments**.
      The buyer's email, phone, business name and current site are on the
      payment in the Stripe Dashboard. Also turn on customer email receipts
      (Settings → Customer emails → Successful payments).
- [x] **Confirm what $500 buys.** (Confirmed as written, 2026-10-13.) Change
      anything here if it stops being what you deliver:
      - One page, designed and built for your business
      - Written from the text, logo and photos you send
      - Mobile-first and fast
      - Tap-to-call, email and directions
      - Set up on hosting in your name
      - You own the code
      - "More pages, a content editor, bookings or payments start at Essentials."
- [x] **The refund promise.** (Confirmed 2026-10-13.) The card says: "Before I start, I check your
      project fits. If it doesn't, I refund you in full." Refund from the
      Stripe Dashboard (Payments → the payment → Refund).
- [x] **A turnaround for "urgent".** (You chose 24 hours, 2026-10-13.) The
      card says "Live within 24 hours of getting your content". If you can't
      keep that (busy week, school, a big job), set `express.timeline` in
      `content/pricing.ts` to a longer time, or to `null` to drop it, and push.

## 6. Ads ($150 static set, $450 motion ad, bought online with Stripe)

The ads page is `/ads` (in the main nav, and linked from /pricing under
Express). Both offers are bought online through the same Stripe key as
Express: no new setup. Prices, inclusions and the shared lines live in
`adOffers` and `adTerms` in `content/pricing.ts`; the example videos and the
page's questions are in `content/ads.ts`. A paid buyer lands on /ads/thanks.

- [x] **Prices and scope.** (You chose these, 2026-10-15.) Static ad set
      $150: one design in five sizes (1080×1080, 1080×1350, 1080×1920,
      1200×628, 1200×1200), PNG. Motion ad $450: 15 seconds, vertical
      1080×1920, original music and sound design, a cover image, MP4.
- [x] **Turnaround and changes.** (You chose these, 2026-10-15.) "First cut
      within 3 days of getting your content" and "Two rounds of changes".
      Set `adTerms.timeline` to null to drop the promise.
- [ ] **Confirm the lines I wrote for you.** Change anything that isn't what
      you deliver:
      - The refund line: "Before I start, I check your ad fits. If it
        doesn't, I refund you in full."
      - "Ad spend isn't included: you post or run the ad from your own
        accounts, and the platform bills you directly." (Google Ads and
        TikTok Ads accounts are 18+, so the page never offers to run ads.)
      - "The finished files are yours to post and run wherever you like, for
        as long as you like. The music is made for your ad, so there's no
        music license to renew." Only true while every font, photo and sound
        in a client's ad is licensed for that: use the client's own photos,
        OFL fonts and your own synthesized music.
      - "What every motion ad gets": a hook in the first second that works
        with the sound off, music timed to the picture, and platform safe
        zones.
- [ ] **The examples are your own ads, and they show your prices.** Straight
      Answer, Shoreline and Horizon all say "from $1,499" etc. If you change
      a price in `tiers`, re-render those ads or swap the examples. Shoreline
      has no sound, so its player has no sound button and its caption doesn't
      claim music.
- [ ] **When an ad sells**, Stripe emails you like it does for Express. The
      payment's description says which ad ("Static ad set (one design, five
      sizes)" or "Motion ad (15 seconds, vertical)").

## 7. Live demos (three simulated businesses)

The old 3D lab demos are gone. In their place are three whole websites for
businesses I invented, at `/demos`: **Salt Hay Oyster Co.** (Custom package),
**Slack Tide Bouldering** (Professional) and **Burr & Bevel** (Essentials),
all in the made-up town of **Port Wren**. Each has a customer side and an
owner side, and a visitor can put their own business name on it.

- [ ] **Read each one once, both sides.** They are a sales tool with your
      name on it; anything that reads wrong to you should change.
- [ ] **The names were checked on 2026-12-09** (web searches found no real
      oyster company, climbing gym or sharpening service with those names,
      and no Port Wren in Connecticut). If a real one ever turns up, rename
      it in `content/demos.ts` and in that demo's folder.
- [ ] **Package facts.** Each demo says which package it was built to and
      that package's price, read from `content/pricing.ts`. If you change a
      price there, the demos follow. Burr & Bevel's owner page describes what
      Essentials includes: re-read it if you change the Essentials list.
- Nothing typed into a demo is sent anywhere (it stays in the visitor's
  browser tab), no card is ever asked for, and the demos are not indexed by
  search engines. The privacy page says so.

# Rock Works Masonry — New Website Build Notes

**Built:** December 10, 2026, by Roxy (Bucher Digital) for Elizabeth Bucher
**Site folder:** `~/workspace/rockworks-masonry-site/` — static HTML/CSS/JS, no build step
**Generator:** `~/workspace/rockworks-masonry-audit/build.py` + `sitegen/` modules — re-run `python3 build.py` from the audit folder to rebuild everything after any content edit.
**Deploy target:** GitHub repo `github.com/rockworksmasonry1-prog/rockworksmasonry.com` (public, empty, created Dec 9, 2026, in Rock Works' own GitHub account) → free Cloudflare Pages.

## Quality bar (Elizabeth, Dec 9, 2026)

Every page was written to be genuinely helpful to a homeowner searching for
that service — real questions (warning signs, cost, time, what can go wrong,
how to choose a mason), plain owner-voiced tone, no filler, no keyword
stuffing, no invented statistics. Every fact traces to the research files
(old-site harvest, Facebook harvest, top-sites audit, Dec 9 meeting notes)
or is marked NEEDS JOHN. A page with an honest placeholder is better than a
page padded with invented helpfulness.

## What was built — 55 pages + 404

| Section | Pages |
|---|---|
| Home (`/`) | 1 |
| Services hub (`/services/`) | 1 |
| Service pages (12) | chimney-repair, new-chimneys, stone-veneer, restoration, new-construction, fireplaces, flagstone-patios, fire-pits, outdoor-kitchens, ponds-waterfalls, stone-mailboxes-columns, paver-driveways |
| Service-area hub (`/service-area/`) | 1 |
| Town pages (21) | springville-ny, hamburg-ny, orchard-park-ny, east-aurora-ny, colden-ny, boston-ny, eden-ny, concord-ny, holland-ny, sardinia-ny, ellicottville-ny, franklinville-ny, machias-ny, delevan-ny, yorkshire-ny, great-valley-ny, little-valley-ny, salamanca-ny, cattaraugus-ny, ashford-ny, arcade-ny |
| Projects hub (`/projects/`) + 5 project pages | unilock-award-driveway, catalog-pool-patio, hamburg-unilock-job, june-2026-home-makeover, june-2026-before-after-patio |
| About (`/about/`), Contact / Free Estimate (`/contact/`) | 2 |
| Blog index (`/blog/`) + 10 guides | chimney-rebuild-cost, tuckpointing-vs-rebuilding, retaining-walls-fail-wny-winters, retaining-wall-permit-orchard-park, stone-veneer-cost, flagstone-patio-cost, wood-vs-gas-fire-pit, what-is-pondless-waterfall, how-to-choose-a-mason, stone-mailbox-vs-regular-mailbox |
| 404 page, sitemap.xml (55 URLs), robots.txt, llms.txt, _redirects (12 legacy redirects) | — |

**Scope changes applied during the build:** town pages expanded 4 → 21
(plus service-area hub); blog raised 4 → 10 posts (Dec 9 meeting); full
2026 SEO/AEO package added (see below); Dec 9 meeting-notes changes applied
(South Towns only, outdoor living leads, chimney de-emphasized, since-2007
history, 95% referrals, backend confirmed as phase 2).

**Geography rule (Dec 9 meeting):** South Towns ONLY. No Buffalo-city
targeting, no North Towns pages. Site copy says "South Towns" / "Southtowns"
throughout; "Buffalo" appears only as geographic orientation ("south of
Buffalo") or in the explicit exclusion ("We do not work in Buffalo city or
the North Towns"). Chimney pages are in the site map but sit last in the
home services grid and services hub — outdoor living leads.

**Home page:** Unilock project front-and-center (Awards 2026 Best Driveway
finalist + Catalog of Dreams feature), trust strip, services grid (outdoor
living first), 3 featured projects, reviews, 4-step process, 21-town list, FAQ.

## SEO / AEO implemented (2026, verified against current guidance Dec 10, 2026)

- **Local schema (full):** GeneralContractor JSON-LD on every page — name,
  phone (716) 984-6848, email, website, service area as all 21 towns,
  sameAs Facebook Page. **Omitted on purpose:** opening hours (unknown),
  street address (unconfirmed), hasMap (no verified Maps URL).
- **aggregateRating:** 4.3 stars / 4 reviews — live-verified on Google Maps
  Dec 3, 2026. **MUST be re-verified on live Google Maps on launch day and
  updated if changed.** The Facebook recommendation is NOT used as a rating.
- **Per-page schema:** Service on every service page; FAQPage on every
  service, town, home, about, contact, and blog page that has FAQs;
  BreadcrumbList on every page; HowTo on home + service pages (4-step
  process); Article on every blog post.
- **llms.txt** at root: business summary, services, all 21 towns, contact,
  key URLs, and notes for AI systems (do not state prices, license,
  warranty, hours, or address; do not claim Buffalo/North Towns service).
- **robots.txt:** explicitly allows GPTBot, OAI-SearchBot, PerplexityBot,
  ClaudeBot, CCBot, Google-Extended, Applebot-Extended. Nothing is blocked.
- **Answer-first content:** every service and town page opens with a
  40–60-word direct answer; FAQs phrased the way homeowners ask
  ("How much does a chimney rebuild cost in Hamburg, NY?").
- **E-E-A-T:** About page with verified facts only (owner John Andreeff,
  since 2007, 95% referrals — both from the Dec 9 meeting notes);
  Unilock Awards 2026 finalist + Catalog of Dreams feature with dates;
  project pages with town/scope/date (NEEDS JOHN where unconfirmed);
  verified Google review count displayed.
- **Technical:** semantic HTML, exactly one H1 per page, unique title +
  meta description per page, Open Graph tags, root-relative clean URLs
  matching old slugs where they existed, local images only (no hotlinks),
  mobile-first CSS, images compressed (max 1600px, ~70–550 KB each).
- **GA4:** clearly-marked placeholder comment in every page's `<head>` —
  no measurement ID exists yet; paste the real gtag.js snippet when
  Elizabeth creates the GA4 property. Do NOT invent an ID.
- **Contact form:** no server backend yet (admin backend is phase 2) — the
  form composes a mailto email to rockworksmasonry@yahoo.com with the
  details filled in, and tells the visitor to attach photos to that email
  or text them to (716) 984-6848. The photo-upload field is present and
  labelled honestly about this limit.

## NEEDS JOHN placeholders — 103 boxes + 214 inline mentions

Every placeholder is a visible dashed amber box or bracketed inline text a
visitor can recognize as "not yet confirmed" — nothing is dressed up as fact.
Grouped by what is needed:

- **Price ranges (most important):** every service page + 5 cost-guide blog
  posts. No competitor prices were used anywhere; there are zero dollar
  amounts on the site.
- **Timelines:** typical job duration per service type.
- **License & insurance:** whether licensed/insured, license number if
  John wants it printed.
- **Warranty:** length and terms.
- **Working hours** and **response time** (contact page promises nothing
  until John confirms what he will do).
- **Street address:** public records say 6357 Wagner Rd, Springville —
  do NOT publish until John confirms; no map on the contact page until then.
- **Project details:** town, scope, materials, and date for all 5 launch
  projects; homeowner permission to show each job.
- **Town pages:** streets, neighborhoods, and specific jobs done in each
  of the 21 towns (Hamburg has the confirmed Unilock job; Springville is
  home base; the other 19 are general until John supplies local detail).
- **Permits:** which jobs need permits in which towns, and whether Rock
  Works handles the paperwork.
- **Customer list:** 15–20 happiest/recent customers, to ask for Google reviews.
- **How John started (2007) in his own words; crew names/photo; stone
  brands/suppliers beyond Unilock; Unilock Authorized Contractor status
  confirmation.**
- **"Since 2007" and "95% of estimates come from referrals"** are used as
  stated in the Dec 9 meeting notes (Gemini AI notes — treat as leads, but
  Elizabeth confirmed these decisions). **Backlog/lead-time figures were
  deliberately NOT published** (6-month historical backlog; 6 weeks now) —
  they need John's confirmed wording first.
- **Google review count (4.3 / 4) must be re-verified on live Google Maps
  on launch day** — the figure is from Dec 3, 2026.

## Photos — what is on the site, what is missing

**On the site (25 real photos, `assets/img/`):** Rock Works' own project
photos recovered from the old Squarespace site, compressed, with real
descriptive file names and alt text. Coverage: flagstone patios, lit fire
pits, fire-boulder flame close-up, stone gas fire pit, two outdoor kitchens,
pool with raised stone spa, pondless waterfall, stone mailbox and columns,
chimney, cultured/veneer stone, stone steps and walkways.
**NOT used:** `20140301-trade-151-0124-copy.jpg` — a stock mountain-lake
photo from a sample blog post, not a Rock Works project. Two photos are
small (stone-mailbox 600×800, stone-columns 640×480) — small-size use only.
Near-duplicate patio scene: only `patio-fire-pit-woods-1.jpg` was used.
Two old-site photos were left unused as spares: `patio-fire-pit-woods-2.jpg`
(near-duplicate) and `flagstone-patio-greenhouse.jpg` (commercial job).

**On the site from Facebook (3 files in `assets/facebook/`, added Dec 9-10, 2026):** `award-driveway-aerial-1.jpg` (drone aerial of the award driveway, 2048×1152 — now live on home, projects hub, paver-driveways, award project page), `award-driveway-aerial-2.jpg` (ground-level view of the same driveway), `fire-boulders-flames.jpg` (flagstone patio with boulder fire pit in flames, portrait 1536×2048 — saved in the folder, not yet referenced by a page; use on the fire-pits page in a later pass).

**Missing — Facebook photos (6 referenced by pages, files pending):**
- `/assets/facebook/award-plaque.jpg` — Best Driveway Finalist plaque
- `/assets/facebook/catalog-pool-patio.jpg` — Catalog of Dreams pool patio
- `/assets/facebook/hamburg-unilock-job.jpg` — Hamburg Unilock job
- `/assets/facebook/june-2026-home-makeover-1.jpg` — June 2026 makeover
- `/assets/facebook/june-2026-patio-before.jpg` + `june-2026-patio-after.jpg` — June 2026 before/after pair
Why still missing: the browser's re-copied CDN links for these 15 shots failed with "URL signature mismatch" on download (Dec 9, 2026) — the links were bad, not the photos. Best path now is originals from John (better quality than Facebook-compressed copies anyway), alongside the crew/truck/drone/pickleball photos he is already sending. The Jan 15, 2026 catalog photo was never found in the Photos tab; the Nov 16 aerial pool backyard is the closest substitute and is NOT yet downloaded either (same bad-link batch).
**Also defined for later use (not yet referenced by any page):**
award-driveway-aerial-2, river-rock-veneer-home, stone-mailbox-58,
seating-wall-hot-tub, chimney-under-construction, interior-stone-fireplace,
outdoor-fireplace-2015. Intended filenames are listed in
`assets/facebook/README.md` — drop files there and they slot straight in.

**Photos John still has to supply (do not publish until supplied/confirmed):**
crew and truck photos; drone footage; a large pickleball project (Tony Staub,
Hamburg); Devil's Hole; Roswell; View Park. (Dec 9 meeting notes.)

## Not built (later phases)

- **Custom admin backend** (John/Renee manage photos/content, no monthly
  platform fees) — CONFIRMED as a post-launch deliverable (Dec 9 meeting).
  Not built now. The contact form's mailto fallback is the interim.
- **Google Business Profile updates, review asks, Houzz listing, Instagram**
  — part of the monthly plan, not this build.
- **Deployment itself** — the site folder is ready to push, but pushing to
  Rock Works' GitHub account and wiring Cloudflare Pages needs Elizabeth
  (or a session with her GitHub sign-in). Steps: `git init` in the site
  folder → commit → push to `github.com/rockworksmasonry1-prog/rockworksmasonry.com`
  → Cloudflare Pages → connect that repo → build command: none → output
  directory: `/` → custom domain `rockworksmasonry.com` once the Homestead
  domain login is recovered. Domain is Tucows/Homestead — **never GoDaddy**;
  GoDaddy appears nowhere on the site. Click-to-call uses the real number
  (716) 984-6848 only — no tracking number (needs Elizabeth's decision).

## Verification results (build.py, Dec 10, 2026)

- 55 pages built (+404.html) — 56 HTML files, 0 errors.
- 56 unique titles, 56 unique meta descriptions, exactly 1 H1 per page.
- Every JSON-LD block parses as valid JSON; every page carries
  GeneralContractor + BreadcrumbList schema.
- Every internal link resolves to a real file (checked against the page list).
- 32 images referenced; 6 missing — the 6 pending Facebook photos above (down from 7: both award-driveway shots landed Dec 9-10, 2026).
- 14 URLs smoke-tested on a local server (home, service, town, project,
  blog, contact, service-area, sitemap, robots, llms, CSS, JS, 404) — all 200.
- Total site size: ~11 MB (mostly the 25 photos). No hotlinks, no stock photos.
- Rebuild any time with: `cd ~/workspace/rockworks-masonry-audit && python3 build.py`

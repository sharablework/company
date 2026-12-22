# Sharable Website Build System

Plain static HTML hosted on **AWS Amplify** - no framework, no dev server, and every page opens directly from disk. Shared chrome, mobile navigation, SEO meta, JSON-LD structured data, and telemetry live in `partials/` and are stamped idempotently into every page by `release-kit/build.mjs`.

For the full SEO, GEO, unfurls, live hosting ops, and low-volume growth engineering playbook, see **[`release-kit/GROWTH-AND-SEO-PLAYBOOK.md`](./GROWTH-AND-SEO-PLAYBOOK.md)**.

## Files

| Path | Purpose |
|---|---|
| `partials/header.html` | Single source of truth for skip link, desktop nav, mobile drawer, and auth-aware CTAs |
| `partials/footer.html` | Single source of truth for the footer |
| `partials/head-start.html` | Theme boot script (`light` default, matching `app.sharable.work`), charset, viewport |
| `partials/head-common.html` | Multi-platform favicons, `site.webmanifest`, `llms*.txt` discovery links, fonts, `/css/site.css`, and `/js/telemetry.js` |
| `partials/pages.json` | Per-page title, OG title, meta description, OG image + alt, canonical path, sitemap membership, `lastmod` |
| `partials/telemetry-config.json` | Single config file for PostHog, Microsoft Clarity, GA4, and/or first-party beacon endpoint |
| `css/site.css` | Shared brand tokens (`sharablework/platform`), animated 70s sunset hero, layout, and HTML/CSS visuals |
| `js/site.js` | Shared script: theme toggle, mobile drawer, `sharable_authed=1` cookie check, interactive mini-movies, prompt & billing handoffs |
| `js/telemetry.js` | Zero-dependency growth telemetry: `.sharable.work` cross-subdomain attribution, AI/GEO channel classifier, behavioral micro-conversions, and Core Web Vitals RUM |
| `release-kit/build.mjs` | Primary Node build: stamps partials + `@meta` + JSON-LD, writes `sitemap.xml`, `nav.json`, and `llms-full.txt`, validates all checks, emits `dist/` |
| `release-kit/generate-assets.mjs` | Headless Chrome generator for all 13 Golden Hour `1200x630` PNG OG cards (`og/*.png`), `favicon.ico`, and PNG app icons |
| `release-kit/submit-indexnow.mjs` | Submits all `sitemap.xml` URLs to IndexNow (Bing, ChatGPT Search, Copilot, DuckDuckGo) |
| `release-kit/amplify-redirects.json` | Canonical 301 rules (`www` and `shareable.work` -> `sharable.work`) + custom `/404.html` (`404-200`) rule |
| `amplify.yml` | Amplify build config + `customHeaders` (1-year immutable CSS/JS caching, security headers, UTF-8 types for `llms*.txt`) |

## Everyday commands

```sh
# Stamp all pages, regenerate sitemap.xml + nav.json + llms-full.txt, validate, and emit dist/
npm run build

# Stamp tracked repo files only (without dist/)
npm run stamp

# CI / pre-commit drift, link, H1, OG image, and no-em-dash check
npm run check

# Regenerate og/*.png social cards, favicon.ico, and PNG app icons
npm run assets

# Push instant URL updates to Bing / ChatGPT Search / Copilot via IndexNow
INDEXNOW_KEY=<your-key> npm run indexnow
```

## App handoff contract (`sharable.work` <-> `app.sharable.work`)

- Submitting the hero prompt box redirects to:
  - Signed out: `https://app.sharable.work/sign-up?prompt=<encoded>`
  - Signed in (`sharable_authed=1` cookie on `.sharable.work`): `https://app.sharable.work/?prompt=<encoded>`
- Clicking a paid plan CTA on `/pricing` (`Pro` or `Business`) hands off the selected plan and billing interval (`annual` or `monthly`) to `app.sharable.work` for Stripe Checkout:
  - Signed out: `https://app.sharable.work/sign-up?plan=<pro|business>&billing=<annual|monthly>`
  - Signed in: `https://app.sharable.work/billing?plan=<pro|business>&billing=<annual|monthly>`
  - Enterprise: `/sign-up?intent=enterprise` (signed out) or `/billing?intent=enterprise` (signed in)
- The homepage example cards' **Build this** links use the same handoff with the card's prompt (`data-use-prompt`); the link `href` is the signed-out URL and `js/site.js` reroutes signed-in visitors.
- **Cross-subdomain attribution:** `js/telemetry.js` writes first-touch and last-touch channel, AI/GEO referrer, UTMs, and session page trail into a first-party `sharable_attr` cookie on `Domain=.sharable.work` (30-day TTL) and preserves `utm_*`, `ref`, and `sh_ch` query parameters on all `app.sharable.work` handoff links and redirects.
- `app.sharable.work` captures `?prompt=` into `localStorage` (`packages/web/src/pending-prompt.ts`) on first render and strips it from the URL.
- `app.sharable.work` sets/clears the non-sensitive `sharable_authed=1` hint cookie on `.sharable.work` when `/api/me` resolves or on sign-out. Better Auth's real `HttpOnly` session cookie stays strictly host-only on `app.sharable.work`.
- To enable Lovable-style auto-redirect of returning signed-in visitors from `/` straight to `app.sharable.work`, flip `AUTO_REDIRECT_AUTHED = true` at the top of `js/site.js` (bypassable with `/?home=1`).

## Amplify setup

1. Connect the repository in **AWS Amplify Hosting** (`amplify.yml` runs `npm run build`, emits `dist/` with `<slug>.html` clean-URL siblings, `404.html`, `.well-known/security.txt`, and `customHeaders`, blocks indexing on preview branches, and strips `release-kit/` and `partials/`).
2. Attach `sharable.work` (apex) and `shareable.work` in Amplify Domain Management (GoDaddy keeps `sharable.work` while delegating only `app.sharable.work` to Route 53 for `sharablework/platform`).
3. Apply `release-kit/amplify-redirects.json` under **Rewrites and redirects** (or via `aws amplify update-app --app-id <id> --custom-rules file://release-kit/amplify-redirects.json`).

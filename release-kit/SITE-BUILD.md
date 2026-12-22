# Sharable Website Build System

Plain static HTML hosted on **AWS Amplify** - no framework, no dev server, and every page opens directly from disk. Shared chrome, mobile navigation, and SEO meta live in `partials/` and are stamped idempotently into every page by `release-kit/build.py`.

## Files

| Path | Purpose |
|---|---|
| `partials/header.html` | Single source of truth for desktop nav, mobile drawer, and auth-aware CTAs |
| `partials/footer.html` | Single source of truth for the footer |
| `partials/head-start.html` | Theme boot script (`light` default, matching `app.sharable.work`), charset, viewport |
| `partials/head-common.html` | Favicons, Inter + JetBrains Mono fonts, and `/css/site.css` |
| `partials/pages.json` | Per-page title, meta description, canonical path, sitemap membership, `lastmod` |
| `css/site.css` | Shared brand tokens (`sharablework/platform`), animated 70s sunset hero, layout, and HTML/CSS visuals |
| `js/site.js` | Shared script: theme toggle, mobile drawer, `sharable_authed=1` cookie check, prompt handoff |
| `release-kit/build.py` | Stamps partials + `@meta`, writes `sitemap.xml` and `nav.json`, validates all links |
| `release-kit/amplify-redirects.json` | Canonical redirect rules (`www` and `shareable.work` → `sharable.work` 301s) |

## Everyday commands

```sh
# Stamp all pages, regenerate sitemap.xml + nav.json, validate
python3 release-kit/build.py

# CI / pre-commit drift check
python3 release-kit/build.py --check

# Mark a page updated (bumps lastmod) or release a staged page into sitemap.xml
python3 release-kit/build.py --touch /pricing
python3 release-kit/build.py --release /how-it-works
```

## App handoff contract (`sharable.work` ↔ `app.sharable.work`)

- Submitting the hero prompt box redirects to:
  - Signed out: `https://app.sharable.work/sign-up?prompt=<encoded>`
  - Signed in (`sharable_authed=1` cookie on `.sharable.work`): `https://app.sharable.work/?prompt=<encoded>`
- Clicking a paid plan CTA on `/pricing` (`Pro` or `Business`) hands off the selected plan and billing interval (`annual` or `monthly`) to `app.sharable.work` for Stripe Checkout:
  - Signed out: `https://app.sharable.work/sign-up?plan=<pro|business>&billing=<annual|monthly>`
  - Signed in: `https://app.sharable.work/billing?plan=<pro|business>&billing=<annual|monthly>`
  - Enterprise: `/sign-up?intent=enterprise` (signed out) or `/billing?intent=enterprise` (signed in)
- The homepage example cards' **Build this** links use the same handoff with the card's prompt (`data-use-prompt`); the link `href` is the signed-out URL and `js/site.js` reroutes signed-in visitors.
- `app.sharable.work` captures `?prompt=` into `localStorage` (`packages/web/src/pending-prompt.ts`) on first render and strips it from the URL.
- `app.sharable.work` sets/clears the non-sensitive `sharable_authed=1` hint cookie on `.sharable.work` when `/api/me` resolves or on sign-out. Better Auth's real `HttpOnly` session cookie stays strictly host-only on `app.sharable.work`.
- To enable Lovable-style auto-redirect of returning signed-in visitors from `/` straight to `app.sharable.work`, flip `AUTO_REDIRECT_AUTHED = true` at the top of `js/site.js` (bypassable with `/?home=1`).

## Amplify setup

1. Connect the repository in **AWS Amplify Hosting** (`amplify.yml` runs `build.py`, copies `<slug>/index.html` → `<slug>.html` for clean `200` URLs without trailing slashes, blocks indexing on preview branches, and strips `release-kit/` and `partials/`).
2. Attach `sharable.work` (apex) and `shareable.work` in Amplify Domain Management (GoDaddy keeps `sharable.work` while delegating only `app.sharable.work` to Route 53 for `sharablework/platform`).
3. Apply `release-kit/amplify-redirects.json` under **Rewrites and redirects** (or via `aws amplify update-app --app-id <id> --custom-rules file://release-kit/amplify-redirects.json`).

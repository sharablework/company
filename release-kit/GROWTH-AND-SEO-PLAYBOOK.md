# Sharable Growth Engineering, SEO, GEO & Telemetry Playbook

Single source of truth for search discovery (SEO), AI-engine discovery (GEO), social unfurls, live hosting hygiene, telemetry instrumentation, and low-volume growth engineering workflows on `sharable.work`.

---

## 1. Architecture Overview (What Ships Automatically on Every Build)

Running `npm run build` (`node release-kit/build.mjs --out dist`) and `npm run check` keeps every discovery, unfurl, and telemetry surface synchronized from `partials/`:

| Surface | Source of Truth | Output / Behavior |
|---|---|---|
| **Page Meta & Unfurls** | `partials/pages.json` + `og/*.png` | Stamps `<title>`, canonical URL, `<meta name="description">`, `max-image-preview:large`, `og:image*` (`1200x630` PNG), `twitter:card=summary_large_image`, `twitter:site=@sharablework` into every page. |
| **OG Social Cards & Icons** | `release-kit/generate-assets.mjs` | Renders 13 Golden Hour `1200x630` PNG cards in `og/` plus `favicon.ico` (16/32/48), `images/favicon-48.png`, `images/favicon-96.png`, `images/apple-touch-icon.png` (180), `images/icon-192.png`, `images/icon-512.png`, and `site.webmanifest`. Run `npm run assets` to regenerate. |
| **Structured Data (JSON-LD)** | `release-kit/build.mjs` (`buildJsonLd`) | Emits `@graph` JSON-LD on all 25 indexable pages: `Organization` (PNG logo + `sameAs` + `"Shareable"` alternateName), `WebSite`, `SoftwareApplication` (with pricing offers & features), `WebPage`, `BreadcrumbList`, `TechArticle`, `ItemList` (guides), and `FAQPage` (auto-extracted from visible `.confidence-strip` copy on `/` and `/pricing`). |
| **GEO (AI Crawlers & LLMs)** | `llms.txt`, `release-kit/build.mjs`, `robots.txt` | `llms.txt` gives AI agents a concise index + pricing snapshot; `llms-full.txt` (auto-generated on every build) gives a complete single-file Markdown digest of all 25 canonical pages; `robots.txt` explicitly welcomes `OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Applebot-Extended`, and `DuckAssistBot`. |
| **Caching, Security & 404** | `amplify.yml`, `404.html`, `.well-known/security.txt` | 1-year `immutable` caching for versioned `/css/*` and `/js/*`, long caching for `/images/*` and `/og/*`, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), branded `404.html`, and RFC 9116 `security.txt`. |
| **Site Telemetry** | `partials/telemetry-config.json` + `js/telemetry.js` | Stamped into `partials/head-common.html` on every page; zero-dependency defer-loaded tracker with cross-subdomain attribution, AI channel classification, behavioral micro-conversions, and Core Web Vitals RUM. |

### Guardrails Enforced by `npm run check`
- Every page on disk matches `partials/pages.json` (and vice versa).
- Every indexable page has non-empty `title`, `description`, and an `og:image` file that exists on disk.
- Every page has exactly one `<h1>` inside `<main>`.
- Every internal link and `#anchor` resolves to a real page/file/ID.
- `sitemap.xml`, `nav.json`, `llms-full.txt`, and `404.html` are up to date.
- Zero em dashes (`—` / `&mdash;`) anywhere in pages, metadata, partials, or `llms*.txt`.

---

## 2. Step-by-Step Launch & Ops Checklist (In Order)

Follow these steps sequentially after reviewing and merging the SEO/GEO/Telemetry PR.

### Step 1: Merge & Deploy the PR
1. Review and squash-merge the PR into `main` on `github.com/sharablework/company`.
2. Confirm AWS Amplify finishes building and deploying `main` (`amplify.yml` builds `dist/` and applies `customHeaders` automatically).
3. Smoke-check live headers:
   ```sh
   curl -sI https://sharable.work/css/site.css | grep -iE 'cache-control|referrer-policy|x-frame-options'
   curl -sI https://sharable.work/og/default.png | grep -iE 'http/|content-type|cache-control'
   curl -sI https://sharable.work/llms-full.txt | grep -iE 'http/|content-type'
   ```

### Step 2: Fix Live Domain Redirects & Custom 404 (AWS Amplify + GoDaddy)
Before this fix, `https://www.sharable.work/` served `200` duplicate content alongside `https://sharable.work/`, bad paths returned plain-text `404`, and `https://shareable.work/` redirected to insecure `http://sharable.work`.

1. **Apply `release-kit/amplify-redirects.json` in AWS Amplify:**
   - **Option A (AWS Console):** Open **AWS Amplify -> your app -> Hosting -> Rewrites and redirects -> Manage redirects -> Open text editor**, paste the contents of `release-kit/amplify-redirects.json`, and click **Save**.
   - **Option B (AWS CLI):**
     ```sh
     aws amplify update-app \
       --app-id <AMPLIFY_APP_ID> \
       --custom-rules file://release-kit/amplify-redirects.json
     ```
2. **Fix `shareable.work` in GoDaddy (or attach it in Amplify):**
   - **Best option:** Attach `shareable.work` in **AWS Amplify -> Domain management** (pointing DNS to Amplify's CNAME/ALIAS) so Amplify terminates HTTPS and runs the path-preserving 301 rules in `amplify-redirects.json`.
   - **Quickest alternative (GoDaddy Forwarding):** In GoDaddy DNS -> Forwarding for `shareable.work`, change the destination from `http://sharable.work` to **`https://sharable.work`** (Permanent 301, Forward with path).
3. **Verify live redirects & 404:**
   ```sh
   curl -sI https://www.sharable.work/pricing | grep -iE 'http/|location:'
   # Expect: HTTP/2 301 -> https://sharable.work/pricing

   curl -sI https://shareable.work/ | grep -iE 'http/|location:'
   # Expect: 301 -> https://sharable.work/ (HTTPS, not HTTP)

   curl -sI https://sharable.work/does-not-exist-check | grep -iE 'http/|content-type:'
   # Expect: HTTP/2 404 with content-type: text/html
   ```

### Step 3: Verify Search Engines & Instant Indexing (Google + Bing/ChatGPT Search)
1. **Google Search Console (https://search.google.com/search-console):**
   - Add **Domain property** `sharable.work` and verify via DNS TXT record in GoDaddy.
   - Go to **Sitemaps** and submit `https://sharable.work/sitemap.xml`.
   - Use **URL Inspection -> Request Indexing** on the 6 highest-value pages: `/`, `/product`, `/pricing`, `/security`, `/compare/lovable`, `/docs`.
2. **Bing Webmaster Tools (https://www.bing.com/webmasters) - critical for GEO:**
   - ChatGPT Search and Microsoft Copilot heavily draw from Bing's web index.
   - Sign in and click **Import from Google Search Console** (takes 30 seconds).
   - Confirm `https://sharable.work/sitemap.xml` is submitted.
3. **Set up IndexNow (instant indexing on future deploys):**
   - Generate a 32-char hex key:
     ```sh
     openssl rand -hex 16
     ```
   - Save that exact key string inside `<KEY>.txt` in the repo root, add `<KEY>.txt` to `PUBLIC_ROOT_FILES` in `release-kit/build.mjs`, deploy, then run:
     ```sh
     INDEXNOW_KEY=<KEY> npm run indexnow
     ```
   - Expect `HTTP 200` or `HTTP 202` submitting all 25 sitemap URLs to Bing, ChatGPT Search, Copilot, DuckDuckGo, Yandex, and Seznam simultaneously.

### Step 4: Validate Social Unfurls & Rich Results
Paste `https://sharable.work/`, `https://sharable.work/pricing`, and `https://sharable.work/compare/lovable` into:
- **OpenGraph.xyz** (`https://www.opengraph.xyz/`) - verifies `og:image` `1200x630` card, title, and description.
- **LinkedIn Post Inspector** (`https://www.linkedin.com/post-inspector/`) - clears LinkedIn's link cache.
- **Slack** - paste in a private DM to yourself to confirm the Golden Hour card unfurls cleanly.
- **Google Rich Results Test** (`https://search.google.com/test/rich-results`) - verifies `Organization`, `SoftwareApplication`, `BreadcrumbList`, and `FAQPage` schemas pass with zero errors.

### Step 5: Set Up Telemetry (PostHog + Microsoft Clarity)
1. **Create a free PostHog project (https://posthog.com - US Cloud):**
   - Copy your Project API Key (`phc_...`).
   - *(Strongly recommended for developer & IT traffic)* Configure a **first-party reverse proxy** (e.g., `https://t.sharable.work` via CloudFront or Cloudflare Worker proxying to `https://us.i.posthog.com` and `/static/*` to `https://us-assets.i.posthog.com`). 30-50% of developers and IT buyers visiting `/platform`, `/security`, and `/docs/api` block direct `posthog.com` requests.
2. **Create a free Microsoft Clarity project (https://clarity.microsoft.com):**
   - Add `https://sharable.work`, copy the short Project ID (e.g. `p9x8abc123`).
   - Gives unlimited free session replays, scroll heatmaps, and rage/dead-click recordings.
3. **Drop IDs into `partials/telemetry-config.json`:**
   ```json
   {
     "posthogKey": "phc_YOUR_KEY_HERE",
     "posthogHost": "https://t.sharable.work",
     "clarityId": "YOUR_CLARITY_ID",
     "ga4Id": "",
     "endpoint": "",
     "cookieDomain": ".sharable.work",
     "debug": false
   }
   ```
   *(If you haven't set up the `t.sharable.work` proxy yet, leave `posthogHost` as `"https://us.i.posthog.com"` to start collecting immediately.)*
4. **Build, verify locally, and ship:**
   ```sh
   npm run build && npm run check
   ```
   Open any page with `?telemetry_debug=1` (e.g. `https://sharable.work/?utm_source=chatgpt.com&telemetry_debug=1`) and inspect DevTools Console for `[sharable:telemetry]` events. Confirm live events appear in PostHog **Activity -> Live events**.

### Step 6: Close the Attribution Loop in `app.sharable.work` (`sharablework/platform`)
Because `js/telemetry.js` writes a first-party cookie on `Domain=.sharable.work` (`sharable_attr`) AND appends `utm_*` + `sh_ch` to every `app.sharable.work` handoff URL, `app.sharable.work` can tie every workspace sign-up and Stripe trial back to its exact acquisition channel and marketing journey:

1. **Read `sharable_attr` cookie on sign-up in `sharablework/platform`:**
   JSON shape stored in `sharable_attr`:
   ```json
   {
     "aid": "shv_...",
     "first_channel": "ai_search",
     "first_detail": "chatgpt.com",
     "first_landing": "/compare/lovable",
     "first_ref": "chatgpt.com",
     "first_utm": { "utm_source": "chatgpt.com" },
     "first_seen": "2026-12-21T18:00:00Z",
     "last_channel": "ai_search",
     "last_detail": "chatgpt.com",
     "last_landing": "/compare/lovable",
     "last_ref": "chatgpt.com",
     "last_utm": { "utm_source": "chatgpt.com" },
     "last_seen": "2026-12-21T18:02:15Z",
     "last_page": "/pricing",
     "trail": ["/compare/lovable", "/pricing"]
   }
   ```
2. **Persist onto the User / Workspace record** (`first_channel`, `first_detail`, `first_landing`, `last_channel`, `journey_trail`) when creating an account.
3. **Use the same PostHog project inside `app.sharable.work`** and call `posthog.identify(userId, { email_domain, plan, first_channel, first_landing, journey_trail })` after auth so anonymous marketing sessions automatically stitch to signed-in app behavior and Stripe revenue.

---

## 3. Complete Telemetry Event Schema (`js/telemetry.js`)

Every event automatically attaches these base properties:
`path`, `page_group` (`home|product|platform|security|integrations|pricing|compare|docs|other`), `title`, `channel`, `channel_detail`, `first_channel`, `first_landing`, `referrer_host`, `is_authed`, `theme`, `viewport` (`mobile|tablet|desktop`), `pages_in_session`.

### Channel Classification Rules (`channel`)
| `channel` | Matches |
|---|---|
| `ai_search` | Referrer or `utm_source` from `chatgpt.com`, `chat.openai.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`, `you.com`, `phind.com`, `kagi.com`, `meta.ai`, `grok.com`, `mistral.ai` |
| `organic_search` | Google, Bing, DuckDuckGo, Yahoo, Ecosia, Brave Search, Startpage, Yandex, Baidu, Qwant |
| `developer_community` | GitHub, Hacker News, Lobsters, Dev.to, Stack Overflow, npm, Product Hunt, Reddit, AlternativeTo, MCP registries (`mcp.so`, `smithery.ai`, `glama.ai`) |
| `social` | X/Twitter (`t.co`, `x.com`), LinkedIn (`lnkd.in`), Bluesky, Threads, YouTube, Slack, Discord, Facebook, Instagram |
| `paid` | `gclid`, `fbclid`, `msclkid`, `li_fat_id`, or `utm_medium` matching `cpc/ppc/paid/display/sponsored` |
| `email` | `utm_medium` = `email` or `newsletter` |
| `referral` | Any other external domain |
| `direct` | No external referrer and no UTM/click IDs |

### Events Emitted
| Event | Source | Key Properties | Why Growth Eng Needs It |
|---|---|---|---|
| `page_viewed` | `telemetry.js` | `utm_source`, `utm_medium`, `utm_campaign`, `journey_trail` | Channel + landing page mix (including AI search share) |
| `scroll_depth` | `telemetry.js` | `depth_pct` (`25`, `50`, `75`, `100`) | Spots exactly where readers drop off on long pages |
| `page_engaged` | `telemetry.js` | `engaged_seconds`, `max_scroll_pct`, `interactions_count`, `journey_trail` | Separates 2-second bounces from genuine 60s+ evaluators |
| `cta_clicked` | `telemetry.js` | `cta_text`, `cta_href`, `placement`, `destination` (`app` / `internal`), `plan`, `journey_trail` | Shows which CTA placement and multi-page path converts |
| `outbound_clicked` | `telemetry.js` | `link_text`, `link_host`, `link_href`, `placement` | Tracks GitHub clicks (`platform` vs `scanner` vs `connectors`) |
| `prompt_focused` | `site.js` | (base props) | Measures hero prompt box invitation rate |
| `prompt_idea_accepted` | `site.js` | `idea_index`, `trigger` (`tab` / `tap_hint`) | Shows which rotating prompt ideas resonate |
| `prompt_submitted` | `site.js` | `source`, `char_count`, `word_count`, `used_suggested_idea`, `is_authed` | Highest-intent homepage signal (privacy-safe: no raw prompt text) |
| `example_card_interacted` | `site.js` | `card_id` (`booking`, `expenses`), `action` | Measures interactive widget curiosity |
| `example_card_build_clicked` | `site.js` | `card_id` (`pipeline`, `booking`, `expenses`, `portal`, `inventory`) | Reveals which starter use-case drives app creation |
| `studio_interacted` | `site.js` | `action` (`mode_switch`, `swatch`, `reorder`, `block_select`, `trail_pick`), `value` | Measures View / Edit / 4-floor Inspect engagement |
| `stage_interacted` | `site.js` | `stage` (`slack`), `action` | Measures Slack mini-movie interaction |
| `pricing_billing_toggled` | `site.js` | `cycle` (`annual` / `monthly`) | Pricing sensitivity signal |
| `integrations_filtered` | `site.js` | `category` | Shows which connector categories buyers look for |
| `docs_code_copied` | `docs.js` | `lang` | Developer adoption & API evaluation signal |
| `docs_search_used` | `docs.js` | `query_len`, `results_count` | Spots zero-result doc searches (content gaps!) |
| `docs_guide_completed` | `docs.js` | `guide_slug`, `completed_count` | Learning path completion funnel |
| `theme_toggled` | `site.js` | `next_theme` | UX preference signal |
| `rage_click` | `telemetry.js` | `tag`, `id`, `text` | Instant UI bug / unclickable-element detector at low volume |
| `web_vitals` | `telemetry.js` | `lcp`, `inp`, `cls`, `fcp`, `ttfb` + `*_rating` (`good` / `needs_improvement` / `poor`) | Real-user performance monitoring across mobile & desktop |
| `js_error` | `telemetry.js` | `message`, `source`, `line` | Catches browser regressions immediately |

### Debugging & Opt-Out
- **Enable console debug mode:** Append `?telemetry_debug=1` to any URL (persists in `localStorage`; disable with `?telemetry_debug=0`).
- **Opt out of tracking:** `localStorage.setItem('sharable_telemetry_optout', '1')`.

---

## 4. Low-Volume Growth Engineering Operating Playbook

When weekly traffic is under a few thousand visits, skip classical A/B tests and run these 4 high-leverage habits instead:

### 1. Real-Time Slack `#growth-signals` Alerts (PostHog Actions -> Slack Webhook)
Alert only on high-intent or friction events (never raw pageviews):
- `prompt_submitted` - someone typed an app idea and crossed into `app.sharable.work`.
- `cta_clicked` where `destination = "app"` - shows `plan`, `placement`, `channel`, and `journey_trail`.
- `rage_click` - immediate UX friction alert with element text + link to session replay.
- `js_error` - immediate broken-script alert.

### 2. Four Core PostHog Dashboards
1. **Channel & GEO Acquisition:** Weekly unique visitors and `cta_clicked (destination=app)` broken down by `channel` and `channel_detail` - watch `ai_search` (`chatgpt.com`, `perplexity.ai`, `claude.ai`) and `developer_community` (`github.com`, `news.ycombinator.com`, `reddit.com`).
2. **Homepage Micro-Funnel:** `page_viewed (/)` -> `scroll_depth (50%)` or `prompt_focused` -> `prompt_submitted` or `cta_clicked (destination=app)`.
3. **Comparison & Pricing Conversion:** Engaged time (`engaged_seconds >= 30`) and `app` CTA click-through rate per page (`/compare/lovable`, `/compare/base44`, `/compare/v0`, `/compare/retool`, `/compare/replit`, `/pricing`).
4. **Site Health & Core Web Vitals:** 75th-percentile `lcp`, `inp`, `cls`, `ttfb` grouped by `page_group` and `viewport`, plus `rage_click` and `js_error` counts.

### 3. Weekly 20-Minute Replay Review (PostHog or Clarity)
Once a week, growth engineering watches **10-15 filtered session replays**:
- 5 sessions that clicked into `app.sharable.work` (what convinced them?).
- 5 sessions with `engaged_seconds >= 45` on `/pricing` or `/compare/*` that did **not** sign up (what objection went unanswered?).
- All `rage_click` sessions from the past 7 days (fix every one of them).

### 4. Monthly GEO Citation Check (15 Minutes)
Run 10 buyer-intent prompts in ChatGPT (with Search), Perplexity, Claude, and Google AI Overviews, and log whether Sharable is cited and accurately described:
- *"What is a good alternative to Lovable for internal business apps that IT will approve?"*
- *"AI app builder with Slack integration and MCP support without token pricing"*
- *"Internal app builder like Retool without per-viewer seat pricing"*
- *"How to audit Lovable or Supabase apps for missing RLS policies"*
- *"Self-hostable low-code internal app builder with SSO and SCIM"*

Update `llms.txt`, comparison pages, or docs whenever an AI engine misses a key differentiator or cites stale pricing, then run `npm run build` and `INDEXNOW_KEY=... npm run indexnow`.

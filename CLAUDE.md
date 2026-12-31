# Guidance for AI sessions working on sharable.work

## Architecture & build

- Plain static HTML hosted on **AWS Amplify**, synced with `sharablework/platform` (`app.sharable.work`) via Approach 1 (subdomain handoff).
- Shared chrome lives in `partials/` (`header.html` includes both the desktop nav and mobile drawer; `footer.html`; `head-start.html`; `head-common.html`). Never hand-edit inside `<!-- @partial:... -->` or `<!-- @meta -->` markers.
- Always run `npm run build` (`node release-kit/build.mjs --out dist`) after editing any partial, `partials/pages.json`, `partials/telemetry-config.json`, CSS/JS, or adding/removing a page, and verify with `npm run check` (`node release-kit/build.mjs --check`). Run `npm run assets` to regenerate `og/*.png` cards and PNG favicons.
- Full SEO, GEO (`llms.txt` / `llms-full.txt`), unfurl, Amplify redirect, and growth telemetry documentation lives in `release-kit/GROWTH-AND-SEO-PLAYBOOK.md`.

## Brand & visuals

- **Palette ("Golden Hour" modern-70s gradient system - full spec in `BRAND-PALETTE.md`):** warm paper `#fffbf8` (light) / `#160c1a` (dark), ink `#280f32`, berry action `#a8329b` (`#b844ab` dark), bright 5-petal accents (`#ff5c8a`, `#ffc45e`, `#2ccdf5`, `#22d98a`, `#5d2182`), animated 70s sunset hero, and luminous pastel-to-pastel gradient stages (75% airy light stages + 25% glowing magenta-sunset anchors on Slack & Closing CTA) with soft plum-tinted shadows rather than heavy black borders. Prefer subtle gradients over flat solid blocks.
- **Typography:** `Plus Jakarta Sans` (700/800) for display headings (`h1, h2, h3`), `Inter` for body copy, `JetBrains Mono` for URLs and code.
- **Visuals are pure HTML/CSS/SVG - no PNG screenshots.** Every animated visual must make one clear point, stay flat and crisp, and respect `@media (prefers-reduced-motion: reduce)` with a clear static frame.
- Use `sharable-marketing-brief.md` as the source of truth for positioning, voice, and page-by-persona guardrails:
  - **Partner-friendly tone:** Lovable, v0 (Vercel), Bolt, Replit, Cursor, and Supabase are ecosystem partners, not targets. Never imply their apps are unsafe, fragile, or "shadow IT" - frame Sharable strictly as the additive enterprise layer that helps their apps get approved company-wide. Frame `scan.sharable.work` neutrally as a pre-launch readiness check for any web or Postgres-backed app (and never lead with it in the homepage hero).
  - **One primary persona per page:** Homepage (`/`) speaks to non-technical first-time business users in warm plain English (zero developer acronyms like RLS, PKCE, `@sharablework/client`, or D24) - selling the symbiotic story simply: keep your Lovable/v0/Bolt app and make it ready for work, or start fresh with zero code; `/product` explains *how* one safe engine powers both paths positively; `/platform` speaks to developers/architects (`@sharablework/client`, OAuth 2.1 PKCE, REST/MCP, Fair Source); `/security` speaks to IT & CISO leaders; `/integrations` lists connected tools (including Lovable/v0/Bolt and in-place Supabase connect); `/compare/*` houses `Sharable + Lovable/v0/Replit` pairing guides and `Sharable vs. Retool/Base44` comparisons.
  - Say **reusable building blocks** and **self-documenting apps** (avoid "no-code magic" or "AI writes all your code").
  - Say **agent-aware** and **MCP-ready** (avoid "autonomous AI employees").
  - Say **guardrails without bottlenecks** / **policy-based sharing**.
  - Say **transparent, fixed service pricing** with **zero token math**.
  - **Brand mark:** **4B Outward Share Petals** (`images/sharable-icon.svg`, `favicon.svg`, `images/sharable-lockup-light.svg`, `images/sharable-lockup-dark.svg`) - four pure-vector teardrop petals with a transparent negative-space center spark.
- **No em dashes:** Never use long em dashes (`—` or `&mdash;`) anywhere on pages, metadata, or copy - use a normal dash (` - `) instead. Enforced automatically by `npm run check`.
- Keep sections uncluttered: no small eyebrow headers above headings, one job per section, short sentences that help the reader decide.

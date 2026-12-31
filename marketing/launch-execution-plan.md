# Sharable Launch Execution Plan (Phase 0 + 6-Week Zero-Budget Rollout)

Concrete, sequenced execution plan turning [`marketing/zero-budget-growth-playbook.md`](./zero-budget-growth-playbook.md) and our website/GitHub/scanner monitoring audit into a 6-week launch program with a **$350 hard cash cap**.

> **How to work this plan:** Every phase has clear ownership (**Agent** = code, docs, scripts, copy, analysis; **Steve** = accounts, DNS, outreach clicks, video filming, final publishing), concrete deliverables, and an **Exit Gate** before moving to the next wave.

---

## Success Metrics & North-Star Dashboard (PostHog Project `836522`)

Everything funnels into one PostHog project so we can track end-to-end conversion across **Website (`sharable.work`) -> Scanner (`scan.sharable.work`) -> Product (`app.sharable.work`) -> GitHub (`github.com/sharablework`)**:

| Funnel Stage | Primary KPI | 6-Week Launch Target | Source |
| :--- | :--- | :--- | :--- |
| **Top of Funnel (Discovery)** | Weekly unique visitors across `sharable.work` + `scan.sharable.work` + GitHub repos | 15,000+ cumulative uniques | PostHog + GitHub daily cron |
| **Trojan Horse Engagement** | Public scans run via `scan.sharable.work`, API, CLI & GitHub Action | 1,000+ scans; 500+ GitHub stars (`scanner` + `platform`) | Scanner API/Web events + npm + GitHub |
| **AI / Agent Distribution** | Weekly visits from `ai_search` + MCP installs/invocations | Cited in 6+/10 target buyer prompts across ChatGPT/Perplexity/Claude | PostHog `ai_search` + monthly GEO check |
| **Activation** | Free workspaces created with at least 1 shared app | 300+ workspaces; 100+ shared apps | `app.sharable.work` `posthog.identify` |
| **Revenue & Partners** | Paying Pro/Business workspaces + active agency partners | 15-30 paying teams; 10+ active agency affiliates | Stripe + `first_channel` attribution |

---

## Phase 0: Monitoring, Attribution & Release Readiness (Days 1-4 | $0 - $20)

**Goal:** Eliminate every blind spot found in the audit before spending a single hour driving traffic.

### 0.1 Close the `app.sharable.work` Attribution Stitch (`sharablework/platform`)
- **Owner:** Agent (PR) + Steve (review/deploy)
- [ ] Add PostHog SDK to `packages/web` using the same PostHog project (`phc_xKSgdMT2zY5W8qBHCTpjee7HfKhHBjNFRPew765zqiYZ`).
- [ ] Read the `.sharable.work` `sharable_attr` cookie and `sh_ch` / `utm_*` query params on sign-up; persist `first_channel`, `first_detail`, `first_landing`, `last_channel`, and `journey_trail` on the user/workspace record.
- [ ] Call `posthog.identify(userId, { email_domain, plan, first_channel, first_landing })` on auth and emit `workspace_created`, `app_created`, `app_shared`, and `scanner_handoff_landed` (on `/migrate?handoff=...`).

### 0.2 Deploy & Instrument the Scanner (`sharablework/scanner`)
- **Owner:** Agent (PR) + Steve (Amplify/Lambda deploy + DNS)
- [ ] Deploy `apps/web` + `apps/api` to **`https://scan.sharable.work`** (and update `/security` CTA on `sharable.work` to link directly to `https://scan.sharable.work` for zero-friction public scans).
- [ ] Instrument `apps/web` with PostHog (`site_surface: 'scanner'`) tracking `scanner_scan_started`, `scanner_scan_completed` (`source_kind`, `platform`, `grade`, `critical_count`, `high_count`), `scanner_report_shared`, and `scanner_handoff_clicked` (strictly zero URLs, repo names, tokens, or PII).
- [ ] Instrument `apps/api` with lightweight server-side PostHog capture (`distinct_id: 'scanner-api'`) logging anonymous aggregate scan volume, platform mix, grade distribution, and rule IDs.
- [ ] Keep CLI & GitHub Action **100% free of silent phone-home telemetry**; append `?utm_source=scanner_cli` / `?utm_source=scanner_action` to links in Markdown and terminal reports.

### 0.3 Upgrade Website Telemetry & Ad-Blocker Proxy (`sharablework/company`)
- **Owner:** Agent (code PR) + Steve (Cloudflare Worker / CloudFront DNS for `t.sharable.work`)
- [ ] Stand up a first-party PostHog reverse proxy at `https://t.sharable.work` and update `partials/telemetry-config.json` -> `posthogHost` so dev/IT ad-blockers stop dropping 30-50% of telemetry.
- [ ] Update `js/telemetry.js`:
  - Add `/manifesto` to `pageGroup()`.
  - Add `pulsemcp.com`, `cursor.directory`, `raycast.com`, `saashub.com`, `stackshare.io`, `g2.com`, `hashnode.com`, and `hackernoon.com` to `DEV_HOSTS`.
  - Decorate links to `scan.sharable.work` with `sharable_attr` UTMs alongside `app.sharable.work`.

### 0.4 GitHub Daily Metrics Archival & Initial Releases (`sharablework/*`)
- **Owner:** Agent (workflow PR) + Steve (secrets/release clicks)
- [ ] Add a daily scheduled GitHub Action (`.github/workflows/metrics-snapshot.yml`) pulling 14-day `views`, `uniques`, `clones`, `referrers`, `popular/paths`, `stargazers_count`, `forks_count`, and npm weekly downloads across `platform`, `scanner`, `connectors`, and `company`, pushing daily snapshots to PostHog so traffic never expires after 14 days.
- [ ] Tag `v0.1.0` releases on `scanner`, `platform`, and `connectors`.
- [ ] Publish `sharablework/scanner` to **GitHub Marketplace** (Security + Code quality categories) and publish `@sharablework/*` packages to **npm**.

### 0.5 External Dashboards & Listening Alerts (Manual Setup)
- **Owner:** Steve ($0 - $20)
- [ ] Verify **Google Search Console** + **Bing Webmaster Tools** (`sitemap.xml` submitted) and run `npm run indexnow`.
- [ ] Configure PostHog Slack `#growth-signals` webhook alerts (`prompt_submitted`, `cta_clicked` to `app`, `scanner_handoff_clicked`, `rage_click`, `js_error`).
- [ ] Add free uptime checks (UptimeRobot or Better Stack using `GET` requests) for `sharable.work`, `app.sharable.work`, and `scan.sharable.work`.
- [ ] Set up **F5Bot** ($0) or **Syften** ($20/mo) real-time alerts to Slack for: `"Lovable"` (`security`/`broke`/`tokens`/`credits`), `"Retool"` (`expensive`/`per user`/`alternative`), `"Supabase"` (`RLS`/`exposed`/`leaked`), `"Airtable interfaces"`, and `"MCP dashboard"`.

**Phase 0 Exit Gate:** Test click `https://sharable.work/?utm_source=phase0_test` -> `scan.sharable.work` -> `app.sharable.work` sign-up appears stitched end-to-end in PostHog; daily GitHub cron logs successfully; `v0.1.0` live on GitHub Marketplace & npm.

---

## Phase 1: Wave 1 - Ally Scanner, Before/After Code-Cut Benchmark & Pain-Sniper Routine (Week 1 | $0)

**Goal:** Spark massive developer, vibe-coder, and IT discovery as an **ally (not a hostile competitor)** to Lovable, v0, Bolt, Cursor, and Supabase using `sharablework/scanner` + our open Before/After benchmark repo.

- **Owner:** Agent (code + drafts) & Steve (posting + live replies)
- [ ] **Publish Open Benchmark Repo (`sharablework/lovable-enterprise-benchmark`):** Show the exact same real-world Lovable CRM/approvals app **Before** (standalone Lovable + Supabase: 4,500+ lines of fragile auth/RLS/Edge Function glue, Grade F scan, dumb Slack links) vs. **After** (same Lovable UI + Sharable backend: in-place Supabase lockdown, 60%+ less generated backend code, Grade A scan, SAML SSO, live Salesforce sync, interactive Slack Work Object approvals, and D24 App MCP). Film a crisp 90-second raw screen-recording of the diff.
- [ ] **Dual-Mode Scanner Handoff & PR Scorecard (`sharablework/scanner`):** Ship durable S3 report store, published `npx @sharablework/scanner` CLI, and dual-mode Report Card CTA (**Path A:** *Keep your Lovable/v0 frontend - lock down your backend in Sharable* / **Path B:** *Rebuild on zero-code blocks*).
- [ ] **Wave 1 Community Launches:** Publish value-first ally posts (leading with `sharablework/scanner` + the Before/After code-cut benchmark):
  - **Show HN** (Tuesday/Wednesday morning PT)
  - **r/Supabase**, **r/lovable**, **r/vibecoding**, **r/cursor** (staggered 24-48h apart, tailored per subreddit rules)
  - **X (`@sharablework`)** launch thread with the 90-second Before/After diff clip
- [ ] **Opt-In "Vibe-Code ER" Live Audit Threads (x2):** Run one thread on X and one in r/lovable or r/Supabase offering free passive security audits + 5-minute in-place backend lockdown demos for the first 25 opt-in URLs (keeping their exact frontend).
- [ ] **Awesome-List PR Blitz:** Submit clean PRs to `lyqht/awesome-supabase`, `paragonie/awesome-appsec`, `sbilly/awesome-security`, `analysis-tools-dev/static-analysis`, `open-source-labs/awesome-low-code`, and `awesome-claude-code`.
- [ ] **Start Daily 15-Minute Pain-Sniper Habit:** Respond fast and helpfully to F5Bot/Syften alerts for `"Lovable"` (`SSO`/`security`/`RLS`/`Salesforce`/`Slack`), `"v0"` (`auth`/`backend`/`enterprise`), `"Retool"` (`expensive`/`per user`), and `"Supabase"` (`RLS`/`exposed`).

**Phase 1 Exit Gate:** `scanner` live on npm + GitHub Marketplace, Before/After benchmark repo live, 50+ public scans logged, active community feedback informing Phase 2.

---

## Phase 2: Wave 2 - "State of Vibe-Coded Security (2026)" Data Stunt (Week 2 | $0)

**Goal:** Generate earned media, backlinks, and viral dev/security social shares with original data.

- **Owner:** Agent (batch runner script, anonymized analysis, report page, press pitches) & Steve (ethical review, press/creator outreach, publishing)
- [ ] **Run Strictly Passive, Zero-PII Study:** Run `sharablework/scanner` in read-only passive mode across 500-1,000 publicly showcased demo/template apps. Store **only aggregate statistics** (no PII, no exploit details, no naming/shaming individual small builders; responsible private notice if any serious exposure is spotted).
- [ ] **Publish Interactive Report Page:** Ship `/reports/vibe-coded-security-2026` (or `/security/report-2026`) on `sharable.work` with pure HTML/CSS/SVG charts (Golden Hour style), clear methodology, remediation checklist, and dual CTAs (*Run the free Apache-2.0 scanner* / *Build on governed blocks*).
- [ ] **Press & Newsletter Outreach (15-20 targeted pitches):** Send crisp 5-sentence data pitches with exclusive chart embeds to reporters at *The Register*, *404 Media*, *BleepingComputer*, *TechCrunch*, *TLDR Sec*, and *Console.dev*.
- [ ] **Dev YouTube Commentary Pitches (10 targets):** Send clean 1-page stat summaries to Fireship, Theo (t3.gg), Primeagen, NetworkChuck, Matt Wolfe, and similar creators (framing as a security story for their audience, not a sponsorship pitch).
- [ ] **Community & Syndication Distribution:** Share on Hacker News, r/cybersecurity, r/netsec, r/programming, LinkedIn, and X; cross-post canonical summaries to Dev.to, Hashnode, and HackerNoon.

**Phase 2 Exit Gate:** Report live, 15+ press/creator pitches sent, canonical syndication published, and IndexNow triggered (`npm run indexnow`).

---

## Phase 3: Wave 3 - Bot-Friendly & AI-Agent Ecosystem Blitz + GEO Consensus (Week 3 | $0)

**Goal:** Make AI assistants, coding agents, and community bots recommend and launch Sharable organically.

- **Owner:** Agent (directory entries, bot MVP, video scripts, community drafts) & Steve (account submissions, recording 5 quick videos, server outreach)
- [ ] **Agent Skills, v0 & MCP Registry Blitz:** Submit Sharable's `connect-frontend` Agent Skill (`@sharablework/client` + OAuth 2.1 PKCE), Builder MCP, and App MCP to:
  - `modelcontextprotocol/servers`, `punkpeye/awesome-mcp-servers`, `wong2/awesome-mcp-servers`
  - **Smithery, Glama, mcp.so, PulseMCP**, **Vercel Marketplace** (for v0 inline connect cards + Provider Agent Skill)
  - **Claude Code Skills / Connectors**, **ChatGPT Custom GPTs/Actions**, **Cursor Directory**, **Raycast Extensions**
- [ ] **Third-Party GEO Consensus Directories:** Create complete, factual profiles on **AlternativeTo** (tagged as an enterprise backend/governance layer for Lovable, v0, Bolt, Cursor, and as a Retool/Base44 alternative), **SaaSHub**, **StackShare**, **G2**, and **There's An AI For That**. Submit free tips to *Ben's Bites*, *TLDR AI*, and *The Rundown AI*.
- [ ] **5 Keyword-Targeted YouTube Demos (3 mins each):** Record crisp screen-shares optimized for both humans and LLM transcript ingestion:
  1. *"Keep Lovable, cut 60% of the code: adding SSO, PII masking & Slack approvals in 5 minutes"*
  2. *"Give your v0 or Cursor app a governed backend + D24 App MCP in 3 minutes"*
  3. *"Retool alternative for governing AI-built apps with unlimited users and no SSO tax"*
  4. *"How to scan Lovable & Supabase apps for missing RLS in 30 seconds (Apache-2.0)"*
  5. *"Skip custom UIs: build a Slack-ready approval app on Sharable blocks in 2 minutes"*
- [ ] **Community Utility Bot MVP (Discord & Slack):** Ship a small open-source bot supporting `/scan <url>` and `/make-app <prompt>`; offer it politely to moderators of 10-15 AI-builder, Supabase, and ops communities.
- [ ] **Wave 3 Community Posts:** Launch the MCP story on **r/ClaudeAI**, **r/ChatGPT**, and **r/LocalLLaMA**.

**Phase 3 Exit Gate:** Listed in 8+ MCP/software directories, 5 YouTube videos live, and baseline GEO citation score recorded across 10 buyer prompts.

---

## Phase 4: Wave 4 - Product Loops, Sidecar Tools & Agency/Outreach Engine (Week 4 | $0)

**Goal:** Turn Sharable itself into a viral loop and recruit our first 50 real-world champions and agency partners.

- **Owner:** Agent (TCO calculator page, template specs, outreach scripts, platform badge PR) & Steve (building/publishing templates, sending DMs)
- [ ] **Upgrade Free-Tier Badge (`sharablework/platform`):** Change the passive Free badge into **`Built with Sharable · Remix this app in 10s ->`** linking to a one-click clone flow with attribution preserved.
- [ ] **Ship Interactive TCO Calculator (`sharablework/company`):** Build `/tools/tco-calculator` (pure HTML/CSS/JS, Golden Hour design) comparing 12-month cost of Lovable credit burn + Retool per-viewer seats vs. Sharable flat pricing, with a screenshot-ready summary card.
- [ ] **Publish 5 "SaaS-Killer" + 10 Slack-First Cloneable Templates:** Seed high-utility free templates (*Quick Expense Approver, Deal-Desk Sign-Off, Client Portal Sign-Off, Inventory Low-Stock PO, Vendor Tracker, Team Lunch Poll, On-Call Handoff*) and launch the pack to **r/smallbusiness**, **r/Entrepreneur**, **r/operations**, **r/agencies**, and **IndieHackers**.
- [ ] **"I Already Locked It Down For You" 50 Cold-DM Sprint (Stripe Collison Playbook):** Identify 50 founders, ops leads, or engineers posting on X, LinkedIn, Reddit, or operator Slacks asking how to add SSO, Slack, Salesforce, or security to a Lovable/v0/Cursor app (or venting about shadow IT). Lock down or wire a working Sharable backend demo in 5 minutes and DM the live link.
- [ ] **"Vibe-Code Rescue" Agency & Fractional CTO Arbitrage (30-50 DMs):** Recruit **Lovable, Bolt, v0, and Cursor agencies**, Upwork "fix my Lovable app" consultants, and RevOps/Airtable freelancers with: Free Business workspace + **40% recurring affiliate rev-share** + featured spot in a **"Sharable Certified Builders"** directory so they can turn client prototypes into SSO + Slack + Salesforce production apps in an hour.
- [ ] **Recruit 5-10 Paid Design Partners (50-500 Employee Companies):** Target Series A-C startups and mid-market IT/RevOps leads who already have employees building Lovable/v0/Cursor prototypes. Close 5-10 design partners at $500-$1,500/mo (or $10K-$20K/yr) with white-glove onboarding to fund SOC 2 Type II and publish 3 flagship case studies ahead of scaling the $30K+/yr Enterprise Governance tier.
- [ ] **Zero-Cash Bounties:**
  - Launch **"Wall of Cancelled SaaS"** gallery (1 year Pro free for first 25 verified replacement stories tagging `@sharablework`).
  - Open 6-8 **"Build a Connector, Get Lifetime Pro"** bounty issues in `sharablework/connectors` (Linear, Notion, Jira, QuickBooks, Xero, Zendesk) and post to Dev.to & r/opensource.

**Phase 4 Exit Gate:** TCO calculator live, 15+ cloneable templates published, 50 personalized cold DMs sent, 5-10 agency partners onboarded.

---

## Phase 5: Creative Production & Micro-Creator Wave (Week 5 | $330 Spend)

**Goal:** Produce reusable flagship creative assets and prime a coordinated creator wave ahead of Product Hunt.

- **Owner:** Agent (scripts, carousel copy, creator brief, live-rebuild scripts) & Steve (filming raw clips, hiring editor, contracting creators, sending live rebuilds)
- [ ] **45-Second Founder Launch Video ($150):**
  - Script & film raw iPhone + screen-capture clips (*"Keep your gorgeous Lovable or v0 frontend -> run `npx @sharablework/scanner`, lock down Supabase in-place, delete 60% of fragile auth/RLS code -> Golden Hour payoff: SAML SSO, live Salesforce sync, paste link in Slack, click Approve, and query safely from Claude via MCP"*).
  - Hire a short-form motion editor on Upwork/X (**$150**) for crisp cuts, sound design, and kinetic captions.
- [ ] **Manifesto Carousel & Contributor Sticker Pack ($30):**
  - Convert `sharable.work/manifesto` into an 8-slide LinkedIn/X carousel.
  - Order limited-run Golden Hour sticker pack (**$30**) for the first 30 scanner contributors and early IT champions.
- [ ] **Micro-Creator Bounty Wave ($150):**
  - Contract **5-6 micro-creators (2k-15k followers)** across YouTube, TikTok, Reels, and X (**$25-$30 base each** + performance bonus + **40% recurring affiliate**).
  - Hand each creator one of 3 sharp hooks (*I cut 60% of a Lovable app's backend code and added SSO + Slack approvals in 5 minutes*, *Scanning 5 viral Lovable apps with an Apache-2.0 scanner*, *Give your v0/Cursor app an MCP server + Slack Work Objects*).
- [ ] **10-15 Personalized "Live Rebuild" Replies ($0):** Rebuild apps complained about by mid-tier builders (20k-150k followers) in 5-10 minutes and reply publicly with a 45-second video + live Sharable link.

**Phase 5 Exit Gate:** Launch video mastered, 5+ micro-creators scheduled for Week 6, Product Hunt listing assets & hunter/supporter list locked.

---

## Phase 6: Wave 5 - Main Launch Day & Post-Launch Compounding Loop (Week 6+ | $0)

**Goal:** Convert 5 weeks of accumulated stargazers, scanner users, agencies, and creators into a top Product Hunt launch and durable weekly growth engine.

- **Owner:** Together
- [ ] **Product Hunt Launch Day (Tuesday or Wednesday 12:01am PT):**
  - Publish Sharable with the 45-second founder launch video, Golden Hour gallery visuals, and a clear founder comment telling the architectural story.
  - Notify the warm email list, scanner users, agency partners, and GitHub stargazers collected during Phases 1-5 (authentic feedback requests, never upvote begging).
  - Coordinate simultaneous drops of the 5-6 micro-creator videos and X/LinkedIn founder launch thread.
- [ ] **No-SSO-Tax & Unlimited-Viewer IT/DevOps Push:** Share Sharable's Fair Source + SAML/SCIM-included Business plan ($99/mo) across anti-SSO-tax discussions (`sso.tax`), r/selfhosted, r/sysadmin, and r/devops.
- [ ] **Lock In the Weekly 45-Minute Compounding Cadence:**
  - **15 min:** PostHog + Clarity session replay review (5 sign-ups, 5 high-intent bounces on `/pricing` & `/compare/*`, all `rage_click` events).
  - **15 min:** Review unified PostHog dashboard (Website + Scanner + GitHub daily snapshots + `app.sharable.work` activations by `first_channel`).
  - **15 min (monthly):** Re-run the 10-prompt GEO citation audit across ChatGPT, Perplexity, Claude, and Google AI Overviews; update `llms.txt` / comparisons and run `npm run indexnow`.

---

## Budget Ledger ($350 Cap)

| Phase | Item | Planned Cost | Status |
| :--- | :--- | :--- | :--- |
| Phase 0 | Syften (1 month) - or $0 with F5Bot | $20 | Pending |
| Phase 5 | Short-form video editor (45s founder launch video) | $150 | Pending |
| Phase 5 | 5-6 Micro-creator base bounties (+ 40% recurring affiliate) | $150 | Pending |
| Phase 5 | Contributor Golden Hour sticker pack + postage | $30 | Pending |
| All | Paid search / paid social ads | $0 | Deferred |
| **Total** | | **$350** | |

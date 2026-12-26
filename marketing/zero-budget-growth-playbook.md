# Sharable Zero-Budget Growth Playbook ($0 - $350 Total Spend)

A robust set of high-leverage, low-cash growth strategies borrowed from hyper-growth software companies (Wiz, HubSpot, Clay, Loom, Vercel, Tally, Cal AI, PostHog, and Stripe) and adapted directly to **Sharable** (`sharable.work`).

> **Scope note:** This playbook builds on top of the technical SEO/GEO, telemetry, and GitHub discovery foundations already documented in [`release-kit/GROWTH-AND-SEO-PLAYBOOK.md`](../release-kit/GROWTH-AND-SEO-PLAYBOOK.md) and [`release-kit/github-discovery-playbook.md`](../release-kit/github-discovery-playbook.md). Voice and positioning guardrails follow [`sharable-marketing-brief.md`](../sharable-marketing-brief.md).

---

## Core Principle: Don't Buy Attention You Can Engineer

With a total marketing budget of a few hundred dollars, **do not spend money on Google, LinkedIn, or Meta ads**. Paid acquisition burns $300-$500 in 48 hours with zero compounding equity.

Instead, lean into **Sharable's three built-in unfair distribution advantages**:

1. **`sharablework/scanner` (Apache-2.0)** - A free, standalone security scanner aimed straight at the loudest pain point in software right now: exposed Postgres tables, missing RLS, and leaked keys in vibe-coded apps (Lovable, Bolt, v0, Replit, Base44, Supabase).
2. **Native Slack unfurls + Free-tier badge** - Every shared link inside a team Slack or external client workflow is a live product demo.
3. **MCP-native + No SSO Tax + Unlimited Paid App Users** - Sharp, concrete wedges for AI-agent ecosystems, IT/security leaders, and teams burned by Retool per-viewer seats or Lovable token billing.

---

## Playbook 1: Earned Media & Data Journalism Stunts ($0, Highest Ceiling)
*Borrowed from: **Wiz, Snyk, OkCupid (OkTrends), HubSpot Website Grader***

Tech journalists, security newsletters, and YouTube dev commentators (Fireship, Theo, Primeagen, NetworkChuck) constantly look for **original data on timely controversies**. Vibe-coded app security is one of the highest-engagement stories in software.

### 1A. Publish *"The State of Vibe-Coded App Security (2026)"*
- **The Play:** Run `sharablework/scanner` in **strictly passive, read-only, zero-PII mode** across 500-1,000 publicly showcased demo/template apps from Lovable, Bolt, v0, and Replit showcases. Publish **anonymized, aggregate statistics only**, following responsible private disclosure for any sensitive findings.
- **The Headline:** *"We passively audited 1,000 public vibe-coded apps. X% exposed open Postgres tables or client-side auth bypasses."*
- **Target Outlets:** TechCrunch, *The Register*, *404 Media*, *BleepingComputer*, *TLDR Sec*, Hacker News, r/cybersecurity, r/netsec, and dev YouTube channels.
- **Conversion Bridge:** At the end of the report, offer two non-pushy next steps: run the free Apache-2.0 scanner on your own apps (`github.com/sharablework/scanner`), or build on governed building blocks where this class of bug is prevented by design (`sharable.work`).

### 1B. Opt-In *"Vibe-Code ER"* Live Audit Threads
- **The Play:** Post on X, r/lovable, r/vibecoding, and r/Supabase: *"Drop your live Lovable/Bolt/Supabase app URL below - I'll run a free passive security & shareability audit on the first 25 apps right now and reply with exact RLS fixes."*
- **Why It Works:** Indie builders want free eyeballs and feedback, driving high reply counts that trigger platform algorithms. Because participation is **100% opt-in**, it avoids ethical pushback while demonstrating deep domain authority in public.

### 1C. Claim the **"No SSO Tax"** & Unlimited-Viewer Wedge
- **The Play:** Sharable Business ($99/mo annual) includes **SAML/OIDC SSO + SCIM 2.0 with no enterprise SSO surcharge**, and paid tiers include **unlimited app users**.
- **Execution:** Submit/position Sharable in anti-SSO-tax discussions (around `sso.tax`, r/sysadmin, r/devops, Hacker News) and Retool-alternative threads. IT leaders strongly amplify transparent vendors that refuse to gate basic security behind custom enterprise quotes.

---

## Playbook 2: Bot-Friendly Places & AI-Agent Distribution
*Borrowed from: **PayPal on eBay, Airbnb on Craigslist, Zapier's integration matrix***

In 2026, AI agents, MCP registries, community bots, and AI search engines are the primary under-monetized distribution channels.

### 2A. Own MCP Registries & Agent Marketplaces
- **Targets:** Smithery, Glama, mcp.so, PulseMCP, Claude Connectors/Plugins, ChatGPT Custom GPTs/Actions, Cursor Directory, Raycast Extensions, GitHub Marketplace, and npm (`@sharablework/*`).
- **Agent-Friendly Metadata Trick:** Write tool descriptions around **user intent triggers** that LLMs match on, not corporate taglines - e.g., *"Use this tool whenever a user wants to turn a spreadsheet, conversation, API response, or agent workflow into a live, shareable web app, dashboard, approval form, or interactive Slack card."* That makes Claude, ChatGPT, and coding agents recommend and invoke Sharable automatically.

### 2B. Ship Free Community Utility Bots (Discord & Slack)
- **The Play:** Release a lightweight open-source bot for AI-builder, Supabase, indie-hacker, and ops Discord/Slack servers:
  - `/scan <url>` - runs `sharablework/scanner` and posts a clean pass/fail security card inline.
  - `/make-app <prompt>` - spins up a live Sharable preview link that unfurls natively.
- **Why It Works:** Community moderators ban self-promo links, but welcome genuinely useful utility bots. Every slash command puts `Powered by Sharable (Apache-2.0)` in front of the whole channel.

### 2C. Weaponize the **GitHub Action PR-Comment Loop**
*Borrowed from: **Vercel Preview Comments, Codecov, Dependabot, Snyk***
- **The Play:** Ensure `sharablework/scanner`'s GitHub Action leaves a clean, readable security scorecard comment on Pull Requests and offers a copy-paste **Shields.io README badge** (`RLS Checked by Sharable | 0 Issues`).
- **Compounding Effect:** Every public repository that enables the Action becomes an evergreen distribution surface for every contributor and code reviewer who views a PR or README.

### 2D. Seed Third-Party Consensus for AI Search (GEO Beyond `llms.txt`)
AI assistants (ChatGPT Search, Perplexity, Claude, Google AI Overviews) triangulate `llms.txt` against **independent third-party sources**. Prioritize the highest-weight crawl surfaces:
1. **YouTube Transcripts:** Record five crisp 3-minute screen-share walkthroughs titled around exact buyer queries (*"Sharable vs Lovable: Why vibe-coded apps break at work"*, *"Give Claude a governed app inside Slack via MCP"*, *"Retool alternative with unlimited app users"*). Spoken transcripts are heavily indexed by AI engines.
2. **Comparison & Software Directories:** Submit complete, accurate profiles on **AlternativeTo** (linked as an alternative to Lovable, Base44, Retool, v0, Replit, and Airtable Interfaces), **SaaSHub**, **StackShare**, **G2**, **Product Hunt**, and **There's An AI For That**.
3. **Developer Syndication:** Cross-post engineering deep-dives and security teardowns to **Dev.to, Hashnode, HackerNoon, and Medium** with `rel="canonical"` pointing to `sharable.work`.

### 2E. Real-Time Intent-Listening Alerts ($0 - $19/mo)
- **The Play:** Configure **F5Bot** (free), **Syften** (~$19/mo), or a small RSS/webhook script to alert Slack within minutes whenever someone mentions high-intent pain across Reddit, HN, Bluesky, and X:
  - `"Lovable"` + (`"broke"` OR `"security"` OR `"tokens"` OR `"credits"` OR `"IT blocked"`)
  - `"Retool"` + (`"too expensive"` OR `"per user"` OR `"alternative"`)
  - `"Supabase"` + (`"RLS"` OR `"exposed"` OR `"leaked"`)
  - `"Airtable interfaces"` + (`"limit"` OR `"pricing"`)
  - `"give Claude a UI"` OR `"MCP dashboard"`
- **Engagement Rule:** Reply within 15 minutes as a helpful founder. Deliver a full, useful technical answer first; reference the free scanner or Sharable only where it directly solves the poster's problem.

---

## Playbook 3: Product-as-Distribution (Built-In Viral Loops)
*Borrowed from: **Hotmail, Loom, Tally, Typeform, Framer, Slack***

### 3A. Turn the Free-Tier Badge Into a **"Remix This App"** Loop
- The Free plan already carries a Sharable badge (removed on Pro). Upgrade that badge from passive branding into an interactive growth hook: **`Built with Sharable · Remix this app in 10s ->`**.
- **Precedent:** Tally grew to millions of users primarily through its clean *"Made with Tally"* footer pill; Framer scaled through one-click template remixes.

### 3B. Seed **Slack-First Micro-Apps** Inside Real Workspaces
- **The Play:** Build and give away 10 tiny, immediately useful Slack-ready apps (*Quick Expense Approver, Deal-Desk Sign-Off, Team Lunch Poll, On-Call Handoff, Client Feedback Triage, Vendor PO Alert*).
- **Viral Mechanism:** One operator drops a link into a 40-person company Slack -> the Golden Hour card unfurls natively -> 39 teammates click **Approve** right inside Slack without creating an account. This is the same intra-company loop that powered Loom, Linear, Polly, and Donut.

### 3C. Build 3 Standalone Sidecar Micro-Tools (Engineering-as-Marketing)
*Borrowed from: **Veed.io, Ahrefs Free Tools, HubSpot Grader***
1. **`scan.sharable.work` Grade Card:** Paste a URL -> get an instant A-F security report card with a shareable summary image and a one-click *"Fix in Sharable"* path.
2. **Vibe-Code & Retool Real TCO Calculator:** Interactive page on `sharable.work` with team-size and monthly-edit sliders comparing Lovable credit burn and Retool per-viewer seats against Sharable's flat $24/mo Pro plan. Designed to be screenshotted and shared on LinkedIn and X.
3. **Zero-Signup CSV-to-App Playground:** Drop any spreadsheet or CSV onto a landing page without signing up -> immediately get a live, shareable, Slack-ready Sharable app you can claim with one click.

---

## Playbook 4: Zero-Budget Influencer & Creator Arbitrage
*Borrowed from: **Clay, Notion, Cal AI, Arc Browser, Raycast***

Skip $5,000+ sponsorships with macro influencers. Use three creator mechanics that work at $0-$300:

### 4A. Agency & Fractional Ops Arbitrage ($0 Upfront - Highest B2B ROI)
- **How Clay & Notion scaled:** They mobilized freelance ops consultants and agencies as an unpaid salesforce and content engine.
- **The Offer:** Recruit 30-50 freelance **Airtable, Make, n8n, Zapier, RevOps, and Fractional COO consultants** on LinkedIn and X. Give them:
  1. A **free Business workspace** for their own agency.
  2. **40% recurring affiliate revenue share** on every client workspace they bring.
  3. A **featured profile in a "Sharable Certified Builders" directory**.
- **Why They Promote You:** Sharable lets them deliver a $2,500-$5,000 client internal app in under an hour. Their own LinkedIn posts and YouTube tutorials showing off what they built become your free top-of-funnel.

### 4B. Micro-Creator Performance Bounties ($150 - $250 Total)
- **The Play:** Partner with **5-8 small creators (2k-15k followers)** on YouTube, TikTok, Reels, and X covering vibe coding, Claude MCP, n8n automations, and indie SaaS.
- **Deal Structure:** **$25-$40 flat base + performance bonus ($10 per 10,000 views, capped) + 40% recurring affiliate**.
- **Proven Angles to Hand Them:**
  - *"I scanned 5 popular Lovable apps for security holes - here's what I found."*
  - *"Stop burning tokens moving buttons: the building-block AI app platform."*
  - *"I gave Claude a real team app inside Slack using MCP in 3 minutes."*

### 4C. Personalized **"Live Rebuild"** Outreach to Mid-Tier Creators ($0)
- **The Play:** Watch builders/creators (20k-150k followers on X/YouTube) who complain publicly about a broken AI-generated app, an Airtable limitation, or a Retool bill.
- **Execution:** Don't pitch. Spend 10 minutes rebuilding *their exact app* in Sharable, record a 45-second video showing it unfurling in Slack and working via MCP, and reply/DM the live link: *"Saw you wrestling with [X] yesterday - rebuilt it in Sharable in 6 mins with Slack approvals and governed blocks. Feel free to steal it."*

---

## Playbook 5: Discussion Forums, Communities & The 5-Wave Launch Stack
*Borrowed from: **Supabase, PostHog, Ahrefs, Basecamp***

### 5A. Don't Launch Once - Run the **5-Wave Launch Stack** (6-8 Weeks)
Each wave targets a distinct audience and grows your GitHub stars, email list, and social proof so Wave 5 lands with real momentum:

| Wave | Timing | Asset / Hook | Primary Channels |
| :--- | :--- | :--- | :--- |
| **Wave 1** | Week 1 | `sharablework/scanner` (Apache-2.0 CLI + GitHub Action) | Hacker News, r/Supabase, r/lovable, r/vibecoding, r/webdev, GitHub Marketplace |
| **Wave 2** | Week 2 | *"State of Vibe-Coded Security (2026)"* Data Report | Tech press, AppSec newsletters, r/cybersecurity, r/netsec, dev YouTube channels |
| **Wave 3** | Week 3 | Sharable Builder & App MCP (Give Claude/ChatGPT a governed UI + Slack) | r/ClaudeAI, r/ChatGPT, r/LocalLLaMA, MCP registries, AI newsletters (*Ben's Bites, TLDR AI, The Rundown*) |
| **Wave 4** | Week 4 | *"Free SaaS-Killer Template Pack"* (5 one-click ops apps) | r/smallbusiness, r/Entrepreneur, r/operations, r/agencies, IndieHackers, LinkedIn ops groups |
| **Wave 5** | Weeks 5-6 | **Main Sharable Launch** (Product Hunt + Founder Video + Creator Wave) | Product Hunt, X, LinkedIn, email list & GitHub stargazers collected from Waves 1-4 |

### 5B. High-Value Reddit & Forum Framing (Zero Spam)
Never post *"Check out my startup."* Lead with architecture, benchmarks, or free artifacts:
- **r/selfhosted & r/sysadmin:** *"Why we built a Fair Source internal app engine using deterministic YAML + Postgres RLS instead of generating React code (and included SSO/SCIM without an enterprise tax)."*
- **r/smallbusiness & r/operations:** *"Turned a messy 14-tab vendor/inventory spreadsheet into an app our team approves directly inside Slack - sharing the free cloneable template."*
- **r/SaaS & r/Entrepreneur:** *"Honest cost & upkeep breakdown: building the same internal ops app in Lovable, Retool, and reusable YAML blocks over 6 months."*

### 5C. High-Trust Operator Slacks & Discords
Join and contribute meaningfully inside **RevOps Co-op, Wizards of Ops, IndieWorldwide, Supabase Discord, n8n Discord, Make Community, and Shopify Partners Slack**. Answer *"how do I build a quick tracker/portal for my team?"* threads by dropping a live, customized Sharable prototype built for their exact question.

---

## Playbook 6: Asymmetric & Guerrilla Campaigns
*Borrowed from: **Stripe ("Collison Installation"), Dropbox, PostHog, Salesforce ("No Software")***

### 6A. "I Already Built It For You" Cold-DM Outreach (Stripe Collison Playbook)
- Find 50 SMB founders, agency owners, or ops leads venting on X, LinkedIn, or Reddit about spreadsheets or clunky internal tools.
- Spend 5 minutes building their exact workflow in Sharable with their brand colors and realistic sample data, then send the live link: *"Saw your post about tracking vendor POs in Sheets - threw together a working version with Slack approvals in 4 mins. Totally free to use if it saves you a headache."*
- Cold pitches convert at ~1%. **"I already built your exact app"** converts at 25-40% and creates vocal advocates.

### 6B. "Wall of Cancelled SaaS" Bounty ($0 Cash)
- Publish a public gallery page: *"Apps That Replaced a SaaS Bill."*
- Offer **1 full year of Sharable Pro free** to the first 25 users who build a Sharable app that replaces a paid tool (Retool, Airtable, Typeform, Monday, etc.), share a public X/LinkedIn post tagging `@sharablework`, and allow their anonymized template to be cloned.
- Yields 25 authentic case studies, 25 social posts, and 25 cloneable templates for $0 cash.

### 6C. The $150 Founder Launch Video (PostHog / Ramp / Warp Style)
- Shoot raw iPhone + clean screen-recording clips around a sharp 45-second script:
  - *Setup:* "Friday 4pm: you vibe-code an internal app in 10 minutes. Monday 9am: 40,000 lines of mystery code, a surprise token bill just to move a button, and IT shutting it down over exposed customer data."
  - *Payoff (Golden Hour cut):* "Or describe it once, paste it in Slack, click Approve. Your work, sharable."
- Hire a strong short-form motion editor for **$150** to add tight pacing, sound design, and kinetic captions. Pin on X, LinkedIn, YouTube Shorts, and Product Hunt.

### 6D. Amplify `sharable.work/manifesto` + Contributor Sticker Pack (~$30-$40)
- Repurpose [`sharable.work/manifesto`](../manifesto/index.html) into a punchy 8-slide LinkedIn/X carousel (*"40,000 Lines of Mystery Code vs. Reusable Building Blocks"*).
- Mail a limited-run Golden Hour sticker pack (~$30-$40 via StickerMule + stamps) to the first 30 developers or IT leaders who star `sharablework/scanner` and share a real story of rescuing a shadow-IT or vibe-coded app.

### 6E. "Build a Connector, Get Lifetime Pro" Open-Source Bounty ($0 Cash)
- Use [`sharablework/connectors`](https://github.com/sharablework/connectors) (Apache-2.0) to run a contributor bounty on GitHub, Dev.to, and r/opensource: ship a verified TypeScript connector (Linear, Notion, Jira, QuickBooks, Xero, Zendesk, Pipedrive) -> receive **Lifetime Sharable Pro** + contributor spotlight.
- Every shipped connector creates a new integration page, new SEO surface, and a new ecosystem community to announce into.

---

## Budget Allocation: How to Spend $350 Total

| Spend | Allocation | Expected Leverage |
| :--- | :--- | :--- |
| **$150** | Short-form video editor (Upwork / X) for the 45-second founder launch video | Reusable flagship asset across Product Hunt, X, LinkedIn, YouTube Shorts, and homepage/outreach |
| **$150** | Micro-creator bounties (5 creators @ $30 base + view bonus + 40% recurring affiliate) | Seeds third-party demos, social proof, and YouTube transcripts for AI search |
| **$20** | 1 month of **Syften** (or $0 using **F5Bot** + custom RSS script) | Real-time high-intent listening across Reddit, HN, X, and Bluesky |
| **$30** | Contributor sticker pack / minor domain or utility costs | Fuels open-source word-of-mouth and sidecar micro-tools |
| **$0** | Paid search / paid social ads | Explicitly deferred until organic messaging and conversion funnels are proven |

---

## Candidate Priority Matrix (Input for Execution Planning)

Use this scoring table to select and sequence initiatives into an execution plan:

| ID | Initiative | Playbook | Effort | Cash Cost | Time to First Signal | Compounding Value | Key Dependency |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **G1** | Scanner GitHub Action PR scorecard + README badge | 2C | Low | $0 | 1 week | Very High | `sharablework/scanner` release |
| **G2** | *"State of Vibe-Coded Security (2026)"* data report | 1A | Medium | $0 | 1-2 weeks | Very High | Passive scanner batch run + methodology |
| **G3** | Opt-in *"Vibe-Code ER"* audit threads (X / Reddit) | 1B | Low | $0 | 24 hours | High | Live `scan.sharable.work` or CLI |
| **G4** | MCP registry & agent directory blitz | 2A | Low | $0 | 1-2 weeks | Very High | Public Builder/App MCP endpoints |
| **G5** | F5Bot / Syften pain-sniper Slack alerts | 2E | Very Low | $0-$20 | 24 hours | Medium-High | Slack webhook + response templates |
| **G6** | 5 keyword-targeted YouTube demos + directory listings | 2D | Low | $0 | 2-4 weeks | Very High (GEO) | Screen recorder + script list |
| **G7** | "I Already Built It For You" 50 cold-DM sprint | 6A | Medium | $0 | 48 hours | High (early users) | Fast workspace creation flow |
| **G8** | Agency & Fractional Ops affiliate outreach (50 DMs) | 4A | Low-Med | $0 | 1-2 weeks | Very High | Affiliate tracking + Business trial codes |
| **G9** | Free-tier badge -> *"Remix this app in 10s"* upgrade | 3A | Medium | $0 | 2-4 weeks | Very High (PLG) | `sharablework/platform` change |
| **G10** | 10 free Slack-first micro-apps + 5 SaaS-killer templates | 3B / 5A | Medium | $0 | 1-2 weeks | Very High | Shareable public template gallery |
| **G11** | Interactive TCO Calculator (Lovable/Retool vs. Sharable) | 3C | Low-Med | $0 | 1 week | High (SEO + social) | Static page in `sharablework/company` |
| **G12** | $150 Founder Launch Video + Manifesto carousel | 6C / 6D | Medium | $150 | 1 week | High | Script + raw clips + editor hire |
| **G13** | Micro-creator bounty wave (5-8 small creators) | 4B | Medium | $150 | 1-2 weeks | High | Affiliate link + creator brief |
| **G14** | Discord & Slack `/scan` + `/make-app` utility bot | 2B | Medium | $0 | 2-3 weeks | High | Bot hosting + server outreach |
| **G15** | "Wall of Cancelled SaaS" + Connector contributor bounties | 6B / 6E | Low | $0 | 2-4 weeks | High | Landing section + GitHub bounty issues |
| **G16** | Wave 5 Product Hunt & coordinated launch day | 5A | High | $0-$30 | Launch day | High | Waves 1-4 audience & stargazers |

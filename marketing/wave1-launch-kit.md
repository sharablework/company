# Wave 1 Launch Kit: Scanner, PR Scorecard & Community Rollout

Ready-to-paste copy, timing schedule, F5Bot pain-sniper setup, and verified awesome-list gates for **Phase 1 (Wave 1)** of [`marketing/launch-execution-plan.md`](./launch-execution-plan.md).

All live URLs are verified and instrumented in PostHog (`sharable.work` -> `t.sharable.work`, `scan.sharable.work`, `app.sharable.work`, and GitHub daily metrics cron):
- **Hosted Web Scanner:** `https://scan.sharable.work`
- **GitHub Repo & Marketplace Action (`v0.2.0`):** `https://github.com/sharablework/scanner`
- **Platform Repo:** `https://github.com/sharablework/platform`
- **Security & IT Page:** `https://sharable.work/security`

---

## 1. Wave 1 Posting Schedule (Launching Tuesday, Jan 5, 2027)

Do not launch into the Dec 25 - Jan 2 holiday dead zone. Use Dec 26 - Jan 4 to build and verify every pre-launch asset, then kick off **Tuesday, Jan 5, 2027** when engineers, ops leads, and IT buyers return with Q1 focus. Stagger posts by 24-48 hours so you can reply fast to every comment without tripping Reddit spam filters.

| Date | Time (PT) | Channel | Goal |
| :--- | :--- | :--- | :--- |
| **Tue, Jan 5** | 8:30 AM | **Show HN** + **X Launch Thread** | Technical feedback, GitHub stars, live scans |
| **Wed, Jan 6** | 9:00 AM | **r/Supabase** | Value-first RLS/PostgREST scanner adoption + real user testimonials |
| **Thu, Jan 7** | 9:30 AM | **r/lovable** + **X Opt-In "Vibe-Code ER" Thread** | High-volume opt-in scans, viral replies, demo conversions |
| **Fri, Jan 8** | 9:00 AM | **r/vibecoding** (or **r/webdev**) | GitHub Action PR Scorecard & README badge installs |
| **Mon, Jan 11** | 10:00 AM | **Reddit Opt-In Audit Thread** + **Awesome-List PRs** | Use Jan 5-8 user testimonials to unlock `awesome-supabase` & other lists |

*Turn on **Syften** (Section 4) right now during the holiday week so you can tune out noise and catch early January complaints the moment people return to work.*

---

## 2. Ready-to-Paste Community Launch Posts

### 2A. Show HN (Technical, Architectural, Zero Hype)

- **URL:** `https://github.com/sharablework/scanner` *(or submit as a text post with both links)*
- **Title:**
  > Show HN: Open-source (Apache-2.0) security scanner + PR scorecard for Lovable/Supabase apps
- **First Comment (post immediately after submitting):**
  > Hi HN - I'm Steve, founder of Sharable (`https://sharable.work`).
  >
  > Over the last few months we kept watching the same failure mode repeat at companies trying AI app builders (Lovable, Bolt, v0, Replit, Cursor): an ops lead builds a genuinely useful internal UI in an afternoon, then IT shuts it down because it shipped with an exposed Supabase PostgREST table, missing Postgres RLS, a client-only admin check, or a leaked key.
  >
  > We open-sourced our standalone security scanner under **Apache-2.0** so anyone can audit a live URL, local directory, ZIP export, GitHub repo, or Lovable workspace (`npx @sharablework/scanner --lovable` works on Lovable Free & Pro via localhost OAuth, no enterprise key required) before sharing an app with real users:
  >
  > - Live zero-signup web scanner (with built-in vulnerable demo app): https://scan.sharable.work?utm_source=hn&utm_medium=community&utm_campaign=wave1_showhn
  > - GitHub repo, CLI & Marketplace Action (`v0.2.0`): https://github.com/sharablework/scanner
  >
  > Technical details:
  > - **Zero PII stored:** Live probes are strictly read-only/passive against PostgREST & GoTrue metadata/headers; we never dump customer rows or store credentials.
  > - **3 inspection layers:** Passive live probes + static SQL/RLS/Edge Function/client-bundle/sourcemap parsing + optional read-only live DB drift checks via Lovable MCP.
  > - **CI native:** Emits SARIF 2.1.0 for GitHub Code Scanning and posts an update-in-place Pull Request Security Scorecard comment (`comment-on-pr: "true"`).
  >
  > (Context on why we built it: our core platform, https://github.com/sharablework/platform, acts as the governed enterprise backend underneath AI-built apps - letting teams keep their Lovable/v0/Cursor UI, lock down Supabase in-place with zero data migration, delete fragile auth/RLS code via `@sharablework/client` + OAuth 2.1 PKCE, and inherit SAML SSO, PII masking, Slack Work Objects, and an App MCP server - or build directly on zero-code blocks on the same data plane. You can use the scanner forever without touching Sharable.)
  >
  > Would love candid feedback from AppSec / Postgres folks here: what Supabase or AI-generated failure modes are we missing that we should add as rules next?

---

### 2B. r/Supabase (Value-First, Zero Pitchiness)

- **Title:**
  > I open-sourced a free (Apache-2.0) security scanner & GitHub Action for Supabase / Lovable / Bolt apps (RLS, PostgREST, SARIF + PR scorecard)
- **Body:**
  > A lot of Supabase-backed apps built with Lovable, Bolt, v0, or Replit ship fast with the anon key in the browser and a missing RLS policy, an overly permissive `USING (true)` rule, or an unauthenticated Edge Function.
  >
  > We open-sourced our standalone scanner under **Apache-2.0** so you can audit a live URL, local folder, ZIP, or GitHub repo in seconds - locally via CLI, in CI via GitHub Actions, or in the browser:
  >
  > - **GitHub (Apache-2.0 CLI & Action `v0.2.0`):** https://github.com/sharablework/scanner
  > - **Try in browser (includes a demo vulnerable app):** https://scan.sharable.work?utm_source=reddit&utm_medium=community&utm_campaign=wave1_supabase
  >
  > What it checks:
  > - Passive zero-PII PostgREST & GoTrue checks (never reads or stores user rows)
  > - Static SQL migration, RLS policy, `config.toml`, Edge Function, and client bundle/sourcemap analysis
  > - Outputs terminal table, JSON, Markdown, **SARIF 2.1.0** (GitHub Code Scanning), and an optional update-in-place **PR Security Scorecard comment**
  >
  > Happy to add rules for any Postgres/RLS/Edge Function footguns you have hit in production - issues and PRs welcome.

---

### 2C. r/lovable (Helpful, Non-Adversarial, Free & Pro Friendly)

- **Title:**
  > Free open-source security check for Lovable apps before you share them (works on Free & Pro, zero PII stored)
- **Body:**
  > Shipping fast in Lovable is awesome, right up until you realize a Supabase table didn't get an RLS policy or a client-side admin check can be bypassed before you share the URL with real users.
  >
  > We built and open-sourced (Apache-2.0) a quick passive scanner specifically for Lovable / Bolt / v0 / Supabase apps:
  >
  > - **Web scanner (paste a live URL, ZIP, or GitHub repo):** https://scan.sharable.work?utm_source=reddit&utm_medium=community&utm_campaign=wave1_lovable
  > - **Open-source CLI + GitHub Action:** https://github.com/sharablework/scanner
  >
  > It gives you a plain-English A-F security grade, explains each risk in normal language (plus technical evidence if you toggle it on), and gives exact SQL/code fixes you can copy right back into your project. The CLI also supports `--lovable` via localhost OAuth so it works on **Lovable Free & Pro**, not just Business/Enterprise.
  >
  > Nothing is stored and no customer rows are ever read. Hope it saves a few people from an ugly launch-day surprise - let me know if it flags anything confusing on your app!

---

### 2D. r/vibecoding & r/webdev (PR Scorecard & CI Angle)

- **Title:**
  > Built an open-source GitHub Action that drops an A-F Security Scorecard comment on every PR for vibe-coded / Supabase apps (Apache-2.0)
- **Body:**
  > If you are shipping AI-assisted web apps (Lovable, Bolt, v0, Replit, Cursor + Supabase), the scariest part is accidentally pushing a migration without Row Level Security or exposing a key in a client bundle.
  >
  > We just published **`sharablework/scanner@v0.2.0`** on GitHub Marketplace (Apache-2.0):
  >
  > - Drop it into `.github/workflows/` with `comment-on-pr: "true"` and it posts (and updates in-place on new commits) an A-F Security Scorecard with severity counts, file/line locations, and copy-paste remediation steps.
  > - Also uploads SARIF 2.1.0 straight to GitHub Code Scanning.
  > - Or test any URL/repo in 10 seconds with zero setup at https://scan.sharable.work?utm_source=reddit&utm_medium=community&utm_campaign=wave1_vibecoding
  >
  > Repo: https://github.com/sharablework/scanner
  >
  > Curious what other automated guardrails people are running in CI for AI-generated codebases?

---

### 2E. X (`@sharablework`) 5-Post Launch Thread

- **Post 1 (Hook + screenshot/GIF of the `scan.sharable.work` Grade F demo card):**
  > Vibe-coding an internal app takes 20 minutes.
  >
  > Realizing you left a Postgres table wide open with missing RLS takes one angry Slack message from IT.
  >
  > Today we're launching the **Sharable Security Scanner** (Apache-2.0) - live in your browser, CLI, and GitHub Marketplace.
  >
  > Try it free (no login): https://scan.sharable.work?utm_source=x&utm_medium=social&utm_campaign=wave1_launch

- **Post 2 (What it catches):**
  > Paste any Lovable, Bolt, v0, Replit, or Supabase URL, ZIP, or GitHub repo (or run `npx @sharablework/scanner --lovable`).
  >
  > In ~10 seconds it checks:
  > - Exposed PostgREST tables & missing RLS
  > - Permissive `USING (true)` policies
  > - Client-side-only admin/auth checks
  > - Leaked API keys & unauthenticated Edge Functions
  >
  > Strictly passive & read-only. Zero PII stored.

- **Post 3 (PR Scorecard viral loop + screenshot of a Grade A / Grade F PR comment):**
  > Even better: drop `sharablework/scanner@v0.2.0` into GitHub Actions with `comment-on-pr: "true"`.
  >
  > Every pull request gets a clean, updated-in-place A-F Security Scorecard + SARIF alerts in GitHub Code Scanning + an optional README badge.
  >
  > Repo (Apache-2.0): https://github.com/sharablework/scanner

- **Post 4 (Works on Lovable Free & Pro):**
  > On Lovable Free or Pro?
  >
  > The CLI supports `--lovable` via localhost OAuth so you can run full static + read-only RLS introspection locally without needing an enterprise API key.

- **Post 5 (Soft bridge to Sharable):**
  > You can use the scanner forever for free, zero strings attached.
  >
  > And when you're tired of babysitting 40,000 lines of generated code, check out Sharable (`https://sharable.work`) - governed, reusable building blocks with RLS, Slack approvals, and MCP built in.
  >
  > No mystery code. No token anxiety.

---

## 3. Two Opt-In "Vibe-Code ER" Live Audit Threads

### 3A. X Opt-In Thread (High Reply Volume)
> Built a Lovable, Bolt, v0, Replit, or Supabase app and want a second pair of eyes before sharing it with users?
>
> Drop your public URL below. I'll run a free passive security & shareability audit on the first 25 apps right now and reply with your A-F grade + exact SQL/auth fixes.
>
> (Strictly read-only passive checks via our Apache-2.0 scanner - if I spot anything sensitive I'll DM it privately instead of replying publicly.)

### 3B. Reddit Opt-In Thread (r/lovable or r/vibecoding)
- **Title:**
  > Free passive security & RLS audits for the first 20 apps dropped in this thread (Lovable / Bolt / v0 / Supabase)
- **Body:**
  > Offering to run quick, read-only passive security checks (exposed PostgREST tables, missing RLS, leaked client keys, auth checks) on the first 20 live public URLs people drop here using our open-source Apache-2.0 scanner (`https://scan.sharable.work?utm_source=reddit&utm_medium=community&utm_campaign=vibe_er`).
  >
  > Rules so everyone stays safe:
  > - Only drop **your own** public demo/staging/live URL.
  > - If I find anything critical or potentially exposing real user data, I will **DM you privately** instead of posting details publicly.
  > - For clean or non-sensitive findings, I'll reply with your grade and the exact SQL/code fix to harden it.

### 3C. Opt-In Reply Template
- **Clean / Minor Findings (Public Reply):**
  > Audited! **Grade [B / A] ([Score]/100)** - no open tables or leaked keys spotted on the public surface.
  > One small hardening tweak: [1-sentence concrete tip].
  > Full breakdown you can re-run anytime: `https://scan.sharable.work`
- **Critical / High Exposure (PRIVATE DM ONLY - never post publicly):**
  > Hey! Ran the passive check from the thread and spotted a **[Critical/High]** issue on `[table/endpoint]` - keeping this in DM so nobody else sees it.
  > **What's exposed:** [1 concise sentence, zero user data accessed]
  > **Quick SQL fix:** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY; ...`
  > Happy to re-check once you apply that so you know it's locked down!

---

## 4. Syften Pain-Sniper Configuration (Exact Native Syften Syntax)

Connect Syften to your Slack channel, open **Setup -> Communities** (or your Filters editor), paste the block below directly into the filter box, and click **Save Filters**.

> **Syften syntax notes:** Each line is a separate filter (`OR`). Spaces on a line mean `AND`. Quotes match exact phrases. `NOT` excludes words. `*` is a prefix/suffix wildcard. `//` lines are comments. `$accept: "..."` runs Syften's AI noise filter before pinging Slack.

```text
// --- 1. BRAND & REPO WATCH (always notify, no AI filter) ---
sharable.work
shareable.work
sharablework

// --- 2. VIBE-CODE & SUPABASE SECURITY PAIN (lead with scan.sharable.work) ---
lovable rls NOT hiring
lovable security NOT hiring $accept: "true if someone is asking about or complaining about security, auth, leaked keys, or data exposure in a Lovable app"
lovable expos* NOT hiring $accept: "true if discussing exposed database tables, API keys, or security risks in Lovable"
lovable leak* NOT hiring $accept: "true if discussing leaked keys, PII, or security issues in Lovable"
supabase rls leak* NOT hiring
supabase rls expos* NOT hiring
supabase "row level security" bypass*
supabase postgrest expos*
"vibe cod*" security NOT hiring $accept: "true if someone is concerned about shipping vibe-coded apps safely at work or passing IT/security review"
"vibe cod*" "shadow IT"

// --- 3. LOVABLE / BOLT / V0 / BASE44 TOKEN & MAINTENANCE WALL ---
lovable token* NOT hiring $accept: "true if someone is frustrated with Lovable token/credit burn, unpredictable bills, or maintenance"
lovable credit* expensive NOT hiring
lovable broke* NOT hiring $accept: "true if someone says their Lovable app broke in production or is hard to maintain for a team"
lovable alternative* NOT hiring
base44 alternative* NOT hiring
base44 credit* NOT hiring
bolt.new alternative* "internal tool*"
v0.dev "internal tool*" NOT hiring

// --- 4. RETOOL / AIRTABLE SEAT TAX & SSO TAX PAIN ---
retool alternative* NOT hiring
retool pricing NOT hiring $accept: "true if someone is complaining about Retool pricing or per-user/viewer seat costs"
retool "per user" NOT hiring
"airtable interfaces" alternative*
"airtable interfaces" pricing
"airtable interfaces" limit*
"sso tax" "internal tool*"

// --- 5. MCP & AGENT UI / SLACK APP DEMAND ---
mcp "internal tool*" NOT hiring
mcp "slack app" NOT hiring
"mcp server" dashboard NOT hiring $accept: "true if someone wants a UI, dashboard, or business app that Claude/ChatGPT/agents can operate via MCP"
claude "internal tool*" slack NOT hiring
```

### Quick Setup Tips in Syften
- **Exclude yourself:** Add `NOT author:your_reddit_username` on any line (or globally in Syften settings) so your own replies don't trigger alerts.
- **Slack routing:** If you only have one `#pain-sniper` Slack channel connected, leave `$tag:` off so every filter routes to that channel. If you later split into `#pain-security` and `#pain-competitors`, append `$tag: security` or `$tag: competitors` to the end of each line and bind tags to channels in Syften's Slack settings.
- **Tuning week (Dec 26 - Jan 4):** Watch alerts for 3-4 days; if any line gets noisy, tighten its `$accept: "true if ..."` rule or add `NOT <noisyword>`.

### Golden Rules for Pain-Sniper Replies
- Reply within 15-30 minutes while the thread is hot.
- Answer the person's actual technical question completely in 3-5 sentences **first** (so the comment stands on its own even without a link).
- Disclose you built it (`"Full disclosure: I built..."`). Never pretend to be a random user.
- Lead with the free Apache-2.0 scanner (`scan.sharable.work`) on security threads, and Sharable (`sharable.work/compare/retool` or `/compare/lovable`) only when someone explicitly asks for an alternative.

---

## 4B. Pre-Launch Holiday Build-Ahead Sprint (Dec 26 - Jan 4)

Use the quiet holiday week to ship all high-leverage engineering, directory, and creative assets ahead of **Tue, Jan 5** so launch week is 100% execution and conversation:

- [ ] **Build Interactive TCO Calculator (`/tools/tco-calculator` on `sharable.work`)** - Lovable credit burn + Retool per-viewer seats vs. Sharable flat $24/mo Pro, with screenshot-ready summary card.
- [ ] **Upgrade Free-Tier Badge (`sharablework/platform`)** - Change passive Free badge into `Built with Sharable · Remix this app in 10s ->`.
- [ ] **Pre-Register Silent Directories (Safe Before Jan 5):** Submit `sharable.work` & MCP listings to **Glama** (unlocks `awesome-mcp-servers`!), **Smithery**, **mcp.so**, **PulseMCP**, **AlternativeTo**, **SaaSHub**, **StackShare**, and **G2** so review queues clear before launch week.
- [ ] **Build Wave 2 Passive Study Runner & Report Page Skeleton** - Prepare the strictly passive, zero-PII batch audit script and `/security/report-2026` page template so Wave 2 drops cleanly on **Tue, Jan 12**.
- [ ] **Draft Creative Pack:** Lock the 45-second founder launch video script, 8-slide `sharable.work/manifesto` carousel copy, 5 short (3-min) YouTube scripts, and Agency/Cold-DM outreach templates.
- [ ] **Tune Syften Alerts:** Watch `#pain-sniper` for 3-5 days and trim any noisy keywords before Jan 5.

---

## 5. Verified Awesome-List & Directory Queue (Eligibility Audited)

We checked live repo status and `CONTRIBUTING.md` rules across every target so zero PRs get auto-closed:

| Target Repository | Stars | Active? | Exact Gate / Requirement | When to Submit |
| :--- | ---: | :--- | :--- | :--- |
| **`sbilly/awesome-security`** | 15,290 | Yes | Clean Markdown entry under AppSec / Static Analysis (`sharablework/scanner`, Apache-2.0) | **Ready Now (Wave 1)** |
| **`hesreallyhim/awesome-claude-code`** | 60,761 | Yes | Repo >=14 days old with active commits (`sharablework/platform` qualifies!) - **submit via GitHub Issue**, 1 resource only | **Ready Now (Wave 1/3)** |
| **`lyqht/awesome-supabase`** | 490 | Yes | Requires **real user testimonial links** (X/Reddit/LinkedIn from non-creators) + `npx awesome-lint` pass | **Right after Day 2 r/Supabase replies** |
| **`punkpeye/awesome-mcp-servers`** | 99,594 | Yes | Requires **`glama.ai/mcp/servers` listing + backlink badge** in `README.md` first (remote-only -> `awesome-remote-mcp-servers`) | **Wave 3 (after Glama listing)** |
| **`modelcontextprotocol/servers`** | 93,183 | Yes | Community server PR under official MCP format | **Wave 3** |
| **`analysis-tools-dev/static-analysis`** | 14,980 | Yes | Auto-closes unless >=6 months old, **20+ stars**, and **>1 human contributor** (YAML in `data/tools/`) | **Post-Launch (after 20+ stars & 2nd contributor)** |
| ~~`paragonie/awesome-appsec`~~ | 7,175 | **Archived** | Skip (read-only) | Skipped |
| ~~`appcypher/awesome-mcp-servers`~~ | 5,870 | **Archived** | Skip (read-only) | Skipped |
| ~~`open-source-labs/awesome-low-code`~~ | - | **404** | Skip (removed) | Skipped |

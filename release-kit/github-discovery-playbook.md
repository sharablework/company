# Sharable GitHub & Ecosystem Discovery Playbook

A practical, copy-paste playbook for making Sharable easy to discover across GitHub, npm, MCP directories, awesome lists, and developer communities - especially for teams evaluating or auditing **Lovable, Base44, v0, Retool, Replit, Bolt, and Supabase**.

---

## 1. Two-Minute GitHub UI Finishers (Things the API Cannot Click)

1. **Verify `sharable.work` domain on the GitHub Org (green "Verified" badge):**
   - Go to **https://github.com/organizations/sharablework/settings/domains**
   - Add `sharable.work` and add the TXT record to DNS.
   - Instant credibility boost for IT & security reviewers.
2. **Pin your 4 repositories on `github.com/sharablework` in order:**
   - Recommended pin order:
     1. `platform` (the main engine)
     2. `scanner` (the competitor-adjacent discovery magnet)
     3. `connectors` (the easiest Apache-2.0 contributor on-ramp)
     4. `company` (docs, comparisons & brand)
3. **Upload the 4 Golden Hour Social Preview cards (`1280x640` PNGs):**
   - `platform`: https://github.com/sharablework/platform/settings
   - `scanner`: https://github.com/sharablework/scanner/settings
   - `connectors`: https://github.com/sharablework/connectors/settings
   - `company`: https://github.com/sharablework/company/settings
4. **Update personal profile fields on `steve-sharablework` (needs `user` token scope or 15 seconds in UI):**
   - Either run:
     ```sh
     gh auth refresh -h github.com -s user
     gh api -X PATCH user \
       -f name="Steve Dubois" \
       -f company="@sharablework" \
       -f blog="https://sharable.work" \
       -f twitter_username="sharablework" \
       -f bio="Founder at @sharablework. Building reusable, governed business apps for humans and AI agents (MCP) - no mystery code, no token anxiety."
     ```
   - Or paste those exact fields at **https://github.com/settings/profile**.
5. **Publish `sharablework/scanner` to GitHub Marketplace:**
   - After merging the `action.yml` PR on `sharablework/scanner`, go to **Releases -> Draft a new release** (`v0.1.0`), check **"Publish this Action to the GitHub Marketplace"**, pick **Security** + **Code quality** categories, and publish.
   - Anyone searching GitHub Marketplace for `lovable`, `supabase`, `rls`, `vibe coding`, `sarif`, or `security scanner` will now see Sharable directly in Marketplace results.

---

## 2. Awesome Lists & Official Registries (Copy-Paste PR Entries)

Submit small, polite PRs following each repo's contribution guidelines. Lead with technical value and exact licenses (`Apache-2.0` vs. `FSL-1.1-ALv2`).

### A. Official MCP Registry & Awesome MCP Lists
- **Targets:**
  - `modelcontextprotocol/servers` (Community Servers)
  - `punkpeye/awesome-mcp-servers`
  - `appcypher/awesome-mcp-servers`
  - `wong2/awesome-mcp-servers`
- **Entry:**
  ```markdown
  - [Sharable](https://github.com/sharablework/platform) - Builder MCP and per-app App MCP servers for governed business apps built from reusable YAML building blocks, with OAuth 2.1, row-level security, and human-in-the-loop write proposals.
  ```

### B. Awesome Self-Hosted / Low-Code / Internal Tools
- **Targets:**
  - `awesome-selfhosted/awesome-selfhosted` (check license rules - Fair Source / FSL-1.1-ALv2 may belong in `awesome-low-code` / `awesome-internal-tools` rather than strict OSI-only lists; `sharablework/scanner` and `sharablework/connectors` are pure `Apache-2.0`!)
  - `open-source-labs/awesome-low-code` & low-code/internal-tool directories
  - `alternativeTo.net` listings (submit Sharable as an alternative to **Lovable**, **Base44**, **Retool**, **v0**, **Replit**, and **Airtable Interfaces** - huge SEO + LLM training pickup!)
- **Entry:**
  ```markdown
  - [Sharable](https://github.com/sharablework/platform) - AI-native business app platform built on reusable, self-documenting building blocks (YAML + Postgres RLS + Slack + MCP). Fair Source (`FSL-1.1-ALv2`) core with Apache-2.0 SDKs, connectors, and CLI.
  ```

### C. Awesome Supabase & Awesome AppSec / Security Scanners (Competitor-Adjacent Goldmine!)
- **Targets:**
  - `lyqht/awesome-supabase` / Supabase community tools
  - `paragonie/awesome-appsec` / `sbilly/awesome-security` / `analysis-tools-dev/static-analysis`
  - `awesome-claude-code` / Claude plugin directories (for Sharable's Claude plugin!)
- **Entry (for `sharablework/scanner` - 100% Apache-2.0!):**
  ```markdown
  - [Sharable Security Scanner](https://github.com/sharablework/scanner) - Free Apache-2.0 CLI, Web UI, and GitHub Action that audits vibe-coded apps (Lovable, Bolt, v0, Replit, Base44 & Supabase) for missing Postgres RLS policies, exposed PostgREST tables, client-side auth bypasses, and leaked keys, with SARIF output for GitHub Code Scanning.
  ```

---

## 3. Ready-to-Post Community Launch Copy

### A. Show HN (Technical, Architectural, Zero Hype)
> **Title:** Show HN: Sharable - Reusable YAML building blocks (not raw AI code) for internal apps + Apache-2.0 vibe-code security scanner
>
> **Body:**
> Hi HN - I'm Steve, founder of Sharable (https://sharable.work).
>
> We kept seeing the same pattern at companies trying AI app builders (Lovable, Base44, v0, Replit): an ops manager builds a great demo in an afternoon, then IT shuts it down because it is 40,000 lines of unowned code with missing Postgres RLS policies, leaked API keys, or unpredictable token costs.
>
> We built two things to attack both sides of that problem:
>
> 1. **Sharable Security Scanner (Apache-2.0):** https://github.com/sharablework/scanner - A standalone CLI, Web UI, and GitHub Action (with SARIF output) that audits Lovable, Bolt, v0, Replit, and Supabase apps for exposed PostgREST endpoints, missing RLS, client-side auth checks, and leaked secrets. You can run it locally or in CI without touching Sharable.
> 2. **Sharable Platform (Fair Source FSL-1.1-ALv2 core + Apache-2.0 SDKs/connectors/CLI):** https://github.com/sharablework/platform - Instead of dumping raw code per app, Claude/ChatGPT/Codex or our visual editor assembles apps from maintained, self-documenting building blocks exported to deterministic YAML. Every app ships with Postgres RLS, policy-based sharing (e.g., mask PII for external guests without blocking the app), Slack unfurls/approvals, and an App MCP server with human-in-the-loop write proposals.
>
> I'd love candid feedback on the architecture, the YAML metadata model, and what security rules we should add next to the scanner.

### B. r/Supabase & r/lovable (Value-First Scanner Post - Never Pitchy!)
> **Title:** I built a free, open-source (Apache-2.0) security scanner + GitHub Action for Lovable / Bolt / Supabase apps (RLS, PostgREST, SARIF)
>
> **Body:**
> A lot of Lovable and Supabase apps ship fast with an anon key in the browser and a missing RLS policy or permissive PostgREST table.
>
> We open-sourced our standalone scanner under Apache-2.0 so anyone can check a live URL, local folder, ZIP, or GitHub repo before sharing an app with real users:
>
> - Repo: https://github.com/sharablework/scanner
> - Passive zero-PII PostgREST/GoTrue checks + static SQL/RLS/Edge Function rules
> - Lovable MCP support (works on Free & Pro via localhost OAuth)
> - Outputs terminal table, JSON, Markdown, or SARIF 2.1.0 for GitHub Code Scanning
>
> Happy to add rules for whatever failure modes you have run into in production - PRs and issues welcome!

### C. X (`@sharablework`) Launch Thread Opener
> We just made Sharable's GitHub home public - and open-sourced our standalone Security Scanner for Lovable, Bolt, v0, Replit & Supabase apps (Apache-2.0).
>
> Run it as a CLI or drop it into GitHub Actions for SARIF alerts in 30 seconds:
> github.com/sharablework/scanner
>
> And if you are ready for business apps built from governed, reusable blocks instead of mystery code:
> github.com/sharablework/platform

---

## 4. Ongoing GitHub Growth Habits (15 Minutes / Week)

- **Tag real releases (`v0.1.0`, `v0.2.0`...) with crisp GitHub Release notes** on `platform`, `scanner`, and `connectors` - watchers get notified and GitHub search ranks active releases higher.
- **Publish `@sharablework/*` packages to npmjs.com** once `NPM_TOKEN` / OIDC Trusted Publishing is wired - all 10 Apache-2.0 packages now carry discovery `keywords` and `homepage` links back to GitHub and `sharable.work`.
- **Keep 5-8 fresh `good first issue` issues open** in `connectors` and `scanner` (and label them `hacktoberfest` in October).
- **Turn real customer questions into GitHub Discussions Q&A** on `sharablework/platform` so Google and AI search index the answers directly.

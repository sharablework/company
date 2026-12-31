# Sharable - Product Marketing Brief & Messaging Hierarchy

> **Note on spelling:** You own both `sharable.work` and `shareable.work`. This brief uses **Sharable** and `sharable.work` as the primary brand spelling, with `shareable.work` redirecting cleanly.

---

## Part 1: Product Marketing Brief

### 1. Executive Summary
**Sharable** (`sharable.work`) is the **governed enterprise backend and data plane for AI-built apps** (Lovable, v0, Bolt, Cursor, Claude Code) - with reusable zero-code building blocks built on the exact same engine.

First-wave AI app builders made it effortless to generate great UIs fast, but fragile to ship at work: every app generates thousands of lines of brittle auth, Postgres RLS, Edge Functions, webhooks, and connector glue that LLMs silently break on iteration 20 and IT refuses to approve. Sharable takes a symbiotic approach: **keep your Lovable, v0, Bolt, or Cursor frontend** and offload identity, SAML/OIDC SSO, SCIM 2.0, Postgres RLS, runtime PII masking, live Salesforce/Snowflake/Supabase connectors, native Slack Work Objects, and D24-hardened App MCP to one governed data plane via `@sharablework/client` and OAuth 2.1 PKCE - cutting over half the generated code. And for the 80% of everyday operational trackers and approvals where nobody wants to own a frontend repo at all, assemble screens directly from Sharable's maintained, YAML-backed building blocks on the exact same data plane.

Where AI app builders excel at custom frontends, Sharable owns the **enterprise layer underneath** - making your work sharable on the web, in Slack, and with AI agents.

---

### 2. The Market Problem & Opportunity
Business operators are caught between three frustrating options:
1. **The "Vibe-Coding Wall":** AI code generators (like Lovable) produce impressive demos fast, then break down in real companies. The output is a black box of raw code with weak security, unpredictable token costs, no data governance, and no easy way to hand off, audit, or maintain as the business changes.
2. **SaaS Sprawl & Platform Gaps:** Small and midsize businesses run on core tools like Shopify, Stripe, Airtable, email, calendars, and Slack - but constantly hit gaps between them. Teams end up duct-taping five subscriptions together or paying for bloated enterprise software (like Salesforce) just to manage simple workflows.
3. **The IT Bottleneck:** Non-technical teams have clear operational problems and zero coding background. When they build shadow tools, IT shuts them down over security and compliance risks (like customer data or SSNs leaking onto the public web).

**The Opportunity:** Own the space between fragile AI demos and heavy enterprise software - a "software factory" for everyday business apps that non-technical people can build by conversation, teams can use inside Slack or on their phones, AI agents can operate via MCP, and IT can actually say yes to.

---

### 3. Category Positioning & Competitive Differentiation

| Dimension | AI Code Generators (e.g., Lovable) | Traditional No-Code (e.g., Bubble, Airtable) | Enterprise Platforms (e.g., Salesforce, Palantir) | **Sharable (`sharable.work`)** |
| :--- | :--- | :--- | :--- | :--- |
| **What it builds** | Mountains of custom code | Manual drag-and-drop screens & schemas | Heavy, consultant-built systems | **Reusable, self-documenting building blocks** |
| **Maintenance** | Breaks easily; you fix the code | Manual upkeep as UI/needs evolve | Expensive admins & dev cycles | **Platform-maintained & auto-upgraded over time** |
| **AI & Agents** | Uses AI to write code | Bolted-on AI features | Locked-in proprietary agents | **BYO-LLM to build + MCP-ready & agent-aware out of the gate** |
| **Slack & Sharing** | Basic web URL; manual integrations | Clunky embeds or third-party glue | Complex setup | **Slack-ready out of the box (unfurls, interactive views, Slack Lists)** |
| **Mobile / App Store** | Web-only or painful wrappers | Separate workarounds | Custom mobile builds | **Responsive mobile web today + 3 native iOS/Android & App Store paths (coming soon)** |
| **Security & IT Trust** | Shadow IT risk; opaque code | Basic permissions | Strong, but slow and rigid | **Built-in governance, lineage, policy-based sharing & open-standard YAML** |
| **Pricing** | Unpredictable token burn | Per-seat creep | High license + consulting fees | **No token anxiety - transparent, fixed pricing for services used** |

**Positioning Statement:**
> For teams and companies shipping AI-built apps in Lovable, v0, Bolt, Cursor, or Claude Code - and business operators who need governed internal tools - **Sharable** is the neutral enterprise data and workflow plane underneath them. Keep your custom AI frontend and cut fragile backend code in half with `@sharablework/client`, OAuth 2.1 PKCE, in-place Supabase lockdown, SSO/SCIM, PII masking, Salesforce/Snowflake sync, native Slack Work Objects, and D24-hardened App MCP - or skip custom code altogether with Sharable's reusable building blocks on the exact same governed data plane.

---

### 4. Target Personas

#### Primary Persona: The Non-Technical Business Builder (Line of Business)
* **Who they are:** Ops managers, team leads, marketing/sales/finance operators, chiefs of staff - smart about their business, zero coding background.
* **What they want:** A clean, branded internal app to replace messy spreadsheets, fill gaps between tools, or run a recurring workflow - today, not next quarter.
* **What blocks them:** Code intimidates them, AI demos break when real teammates use them, and IT blocks anything that looks insecure.
* **What wins them over:** "Just describe what you need - or build it right from Claude or ChatGPT - and get a polished app your whole team can actually use in Slack and on mobile."

#### Secondary Persona A: The SMB Ops Leader ("Palantir for SMB")
* **Who they are:** Founders, COOs, and general managers at small-to-midsize companies running on Shopify, Stripe, Airtable, email, calendars, Slack, and meeting transcripts.
* **What they want:** One connected home for scattered business data and a practical way to retire expensive or clunky legacy software.
* **What blocks them:** Buying another niche SaaS tool for every gap; data trapped in silos; painful migrations.
* **What wins them over:** Automatic data linking without schema design, declarative pipelines for emails/transcripts/core tools, and a **"surround and replace"** path to migrate off legacy platforms smoothly.

#### Secondary Persona B: The Aspiring Entrepreneur
* **Who they are:** Solo founders and indie operators building apps to run their company - or building an app *as* their company.
* **What they want:** A fast, credible path from idea to real web and App Store product with payments, SMS, email, and user logins built in.
* **What blocks them:** Unpredictable token costs, App Store submission headaches, and stitching together auth/payments/messaging from scratch.
* **What wins them over:** Built-in services (payments, SMS, email, identity), predictable total cost of ownership, and turnkey App Store publishing (from instant container to full white-label).

#### Critical Enabler / Gatekeeper: IT & Security Leaders
* **Who they are:** IT directors, security leads, and engineering managers who get asked to approve - or rescue - business-built tools.
* **What they care about:** Data leaks, rogue API calls, compliance (PII/SSNs), vendor lock-in, and maintainability.
* **What wins them over:** Enforced connectivity layer (no rogue direct HTTP calls), data governance & lineage, policy-based publishing (restrict external sharing without blocking internal work), lightweight behind-the-firewall local runtime agent, open-standard YAML definitions, and an open-source core you can self-host.

---

### 5. Core Product Architecture & Commercial Pillars

1. **Reusable Building Blocks, Not Mystery Code:** Apps are composed of maintained, well-designed primitives (rich field types like payments, file uploads with previews, dashboards, and even containerized custom views) that improve automatically as Sharable ships updates.
2. **Self-Documenting by Design:** Every component explains *why* it exists - with concise summaries that expand as you drill in - readable by humans in the UI, readable by AI agents, and backed by open-standard YAML files for clean Dev/IT handoff.
3. **BYO-LLM & Headless Agent-Readiness (MCP):** Build inside Sharable or orchestrate app building directly from Claude, ChatGPT, Codex, or Gemini. Every app is **MCP-ready out of the gate**, meaning any AI agent can read, update, and operate your app safely - without locking you into a proprietary agent.
4. **Native Distribution Everywhere:**
   * **Slack-ready out of the box:** Rich record unfurls, interactive views, and Slack Lists support.
   * **3-Tier Native Mobile & App Store Distribution (Coming Soon):**
     1. *Instant Native:* Run as a native iOS/Android app inside Sharable's pre-approved container.
     2. *Managed Store App:* Fixed-fee App Store & Google Play submission and approval handled by Sharable (published under Sharable).
     3. *White-Label Store App:* Higher fixed-fee submission published under the customer's own developer account.
5. **Effortless Connected Data & Migrations:**
   * Simple tables with **automatic linked data** (no manual join tables or schema diagrams - tag a field as an Account and it connects, with usage/frequency context surfaced to your LLM).
   * Connectors for SMB infrastructure (Shopify, Stripe, Airtable, etc.) + declarative ingestion for email, calendar, Slack, and meeting transcripts.
   * **Local Runtime Agent:** Lightweight behind-the-firewall agent (over WebSockets) to connect local files and on-prem databases securely.
   * **Surround & Replace Migrations:** Build a Sharable app around an existing legacy tool, pull in the data and rules, and turn the old tool off when you're ready.
6. **Built-In Services, Open-Source Trust & Predictable Pricing:**
   * Built-in Payments, SMS, Email, and Identity/Auth.
   * Policy-based governance: IT sets guardrails (e.g., SSNs stay internal-only), while Sharable **never blocks the app** from being shared safely.
   * Open-source engine (free to self-host for your own/company use under a non-compete license) + secure hosted cloud.
   * **No token pricing:** Pay predictable, transparent rates for the services you actually use so TCO is easy to calculate.

---

### 6. Voice, Tone & Visual Playbook

Use this filter on every headline, landing page section, email, and ad before it ships:

| Voice Principle | What It Sounds Like (Do) | What It Avoids (Don't) |
| :--- | :--- | :--- |
| **Confident, never cocky** | "Build apps that hold up on Monday morning - not just in a demo." | "We destroy every other AI builder on the market." |
| **Playful, slightly whimsical** | "Code is great. A 40,000-line pile of mystery code for a team tracker? Less great." | "OMG say bye-bye to boring spreadsheets!! 🚀🎉" |
| **Short, punchy, consumer-warm** | "Paste it in Slack. Approve right there." | Long 3-sentence paragraphs explaining what the animation already shows. |
| **Intelligent, not condescending** | "Every app is MCP-ready out of the box, so Claude or ChatGPT can update it for you." | "You probably don't know what MCP is, so don't worry your head about it." |
| **Friendly, never insincere** | "Fixed rates for what you turn on. Zero token math." | "We are SO thrilled and honored to empower your incredible journey!" |
| **Helpful, never overbearing** | "Start with one workflow. Connect the rest when you're ready." | "STOP wasting thousands right now - click here before it's too late!" |

#### Writing & Punctuation Rules
* **Never use long em dashes (`—` or `&mdash;`):** Always use a normal dash (` - `) instead. This is enforced automatically by `npm run check`.
* **Let the visual do the explaining:** Aim for **4-6 word headlines** and **one punchy sentence (12-18 words)** per section. Avoid small eyebrow headers above headings.
* **Use human, memorable sample data:** Ground mockups in relatable small-business moments (*"12oz Ceramic Mugs · 14 left"*, *"Catering · $640"*, *"Agency Guest (no peeking at budget)"*, *"Expense sheet nobody opens"*) instead of generic corporate placeholders.

#### Visual, Palette & Brand Mark Direction (Full Spec: `BRAND-PALETTE.md`)
* **"Golden Hour" Modern-70s Gradient System:** Bring 1970s sunset warmth into a bright, airy, consumer-app aesthetic. Prefer subtle sunlit gradients over flat solid blocks: warm paper canvas (`#fffbf8` light / `#160c1a` dark), deep plum ink (`#280f32`), vibrant 5-petal accents (`#ff5c8a`, `#ffc45e`, `#2ccdf5`, `#22d98a`, `#a8329b`), soft plum-tinted floating shadows (never heavy black outlines), and `Plus Jakarta Sans` (700/800) display headings with optional tilted highlight pills.
* **75/25 Page Rhythm:** Keep ~75% of every page in airy pastel-to-pastel sunlit gradients (`Sky -> Mint`, `Sun -> Peach -> Rose`, `Blush -> Lilac`, `Mint -> Sky`, `Orchid -> Sky -> Peach`), punctuated by 1-2 glowing magenta-sunset anchor bands (e.g., the Slack Unfurl spotlight and Closing CTA).
* **Brand Mark ("Outward Share Petals" - 4B):** Four symmetric pure-vector teardrop petals (`images/sharable-icon.svg`, `favicon.svg`, `images/sharable-lockup-light.svg`, `images/sharable-lockup-dark.svg`) forming a genuinely transparent negative-space spark at the center - clean at 16px favicon scale and bold as an App Store tile.
* **Slack-Style Animated Mini-Movies:** Every major visual is a pure HTML/CSS/SVG looping + clickable 3-beat silent film (Setup -> Action -> Payoff) triggered on scroll via `IntersectionObserver` and showing a complete static payoff frame under `prefers-reduced-motion: reduce`.

---

## Part 2: Messaging Hierarchy

### Level 1: Brand Promise & Tagline

* **Primary Tagline:** **Your work, sharable.**
* **Supporting Line:** Build business apps you can actually share - with your team, in Slack, on mobile, and with your AI.
* **Domain Story (`sharable.work`):** Other AI builders are about the code. Sharable is about getting your work into the hands of the people - and agents - who need it.

---

### Level 2: Elevator Pitches

* **One-Liner (15 words):**
  > Sharable turns plain-English ideas into secure, maintainable business apps ready for Slack, mobile, and AI.
* **Short Pitch (35 words):**
  > Sharable is the AI-native app platform for business teams. Instead of generating fragile piles of code, it assembles governed, self-documenting building blocks - giving you apps that work in Slack, on mobile, and with your AI agents right out of the box.
* **Standard Boilerplate (70 words):**
  > Sharable (`sharable.work`) helps non-technical teams turn everyday workflows into polished, secure business apps - without writing or maintaining a line of code. Powered by reusable building blocks and open standards, every Sharable app is documented for humans and AI, governed for IT, and ready to share anywhere: on the web, inside Slack, on the App Store, and through MCP with Claude, ChatGPT, Codex, or Gemini. No mystery code. No surprise token bills. Just your work, sharable.

---

### Level 3: The 5 Messaging Pillars

#### Pillar 1: Built to last, not just demo
* **Core Claim:** Reusable, maintained building blocks beat a pile of fragile AI-generated code.
* **Why It Matters:** Anyone can generate a prototype now. Business teams need tools that still work next month, improve over time, and make sense when someone new opens them.
* **Proof Points:**
  * Constructed from well-architected, reusable low-code primitives - not raw spaghetti code.
  * Automatically patched and upgraded as Sharable improves its components.
  * Self-documenting UI explains *why* every part exists, with deeper detail on click.
  * Backed by open-standard definitions (YAML) for clean, painless Dev/IT handoff if ever needed.
* **Sample Copy:** *"AI code generators hand you a pile of code and wish you luck. Sharable builds your app from maintained blocks that stay sharp, stay documented, and upgrade themselves over time."*

#### Pillar 2: Ready everywhere your team works
* **Core Claim:** Sharing shouldn't require rebuilding your app for every channel.
* **Why It Matters:** An app people have to bookmark and remember to visit dies in a week. Real adoption happens where your team already lives.
* **Proof Points:**
  * **Slack-ready out of the gate:** Automatic rich record previews/unfurls, interactive views, and Slack Lists support.
  * **Web + Native Mobile / App Store:** Instant native mobile access in Sharable's pre-approved container, or turnkey App Store publishing (managed or white-label) for a fixed fee.
  * **Share via email and SMS** with built-in messaging services.
* **Sample Copy:** *"Drop a record into Slack and it unfurls like it belongs there. Open it on a phone and it feels native. Put it on the App Store without learning Xcode."*

#### Pillar 3: Build from your AI. Run with your AI.
* **Core Claim:** Every Sharable app is agent-aware from day one - using the AI you already trust.
* **Why It Matters:** You shouldn't be locked into one vendor's AI or stuck copying data between ChatGPT and your operational tools.
* **Proof Points:**
  * **Bring Your Own LLM:** Build and orchestrate apps right from Claude, ChatGPT, Codex, or Gemini - or use Sharable's visual interface.
  * **MCP-ready out of the box:** Every app is headless and self-documented for AI agents, so your agents know how to read, update, and run workflows inside your app immediately.
  * Give agents a structured, governed home for their work - and get back a sharable dashboard or app.
* **Sample Copy:** *"We don't force you into our AI. Build your app from Claude or Codex, and hand your favorite agents an MCP-ready workspace they already know how to use."*

#### Pillar 4: Safe to share. Easy for IT to approve.
* **Core Claim:** Built-in governance and open-source transparency turn shadow IT into approved software.
* **Why It Matters:** Business teams hate being blocked; IT hates blind spots. Sharable solves both.
* **Proof Points:**
  * Built-in identity, data governance, and data lineage.
  * **Policy-based sharing (never blocked):** IT can set rules - like keeping SSNs internal-only - without shutting down the app.
  * Enforced connectivity layer (no rogue direct HTTP calls).
  * Lightweight local runtime agent connects safely to local files and behind-the-firewall databases.
  * Open-source engine you can self-host, or run on Sharable's secure hosted cloud.
* **Sample Copy:** *"IT sets the guardrails - like keeping sensitive customer data internal - and your team keeps shipping. No backdoors, no mystery code, and an open-source core you can inspect or host yourself."*

#### Pillar 5: Connected to your business, priced without surprises
* **Core Claim:** Pull your real business data together - and replace bloated tools - without token anxiety.
* **Why It Matters:** Small and midsize businesses don't need another data silo or an unpredictable AI bill every time they tweak a screen.
* **Proof Points:**
  * **Automatic linked data:** Build simple tables without designing schemas or join tables; relate accounts, emails, calendars, Slack messages, and meeting transcripts automatically.
  * **Core SMB connectors:** Fill the gaps around Shopify, Stripe, Airtable, and more.
  * **Surround & Replace migrations:** Build a Sharable app around an existing legacy tool, bring over the data and rules, and retire the old subscription on your timeline.
  * **Built-in services, fixed TCO:** Payments, SMS, email, and auth included - pay transparently for the services you use, not tokens burned while building.
* **Sample Copy:** *"Stop paying enterprise prices for half a workflow - or paying per token just to move a column. Connect your data, surround the tools you've outgrown, and know exactly what you'll pay."*

---

### Level 4: Persona-Specific Messaging Matrix & Page Architecture

Every page on `sharable.work` speaks to **one primary persona** so visitors never feel like the site is talking past them. Competitive framing ("vibe-coded demos", "40,000 lines of mystery code", token anxiety) lives on dedicated **Comparison (`/compare/*`)**, **Security & IT (`/security`)**, and **Pricing (`/pricing`)** pages - never as the Homepage lead.

| Page | Primary Persona | Core Job of the Page |
| :--- | :--- | :--- |
| **`/` (Homepage)** | Non-technical business user / novice | Sell the symbiotic story in warm plain English (zero developer acronyms like RLS, PKCE, SDK, or D24): keep the Lovable, v0, or Bolt screens you love and let Sharable handle sign-in, live data, Slack, and safe sharing underneath - or start fresh in plain English with ready-made blocks. Route visitors naturally to persona pages. |
| **`/product`** | Curious / evaluative business user | Answer *"How does one engine power both paths?"* positively: custom Lovable/v0 front ends + reusable auto-upgraded blocks, Visual Design Mode, 4-floor Inspect, dedicated data governance vault, BYO-AI, upcoming mobile tiers, and Surround & Replace. |
| **`/platform`** | Developer / technical architect (shared by business user) | Answer *"How is it architected and extended?"*: `@sharablework/client` browser SDK, OAuth 2.1 PKCE, REST & Admin APIs, Builder & App MCP servers, Declarative REST & TypeScript Connector/Extension SDKs, canonical YAML & GitHub sync, and Fair Source $0 self-hosting. |
| **`/security`** | IT & Security leader | Answer *"How do we let teams vibe-code safely?"*: one Postgres RLS data plane underneath Lovable, v0, Bolt, Cursor, and zero-code blocks, SAML SSO & SCIM 2.0, policy-based publishing & PII masking, 3D Inspect & lineage, Fair Source self-hosting, and the Apache-2.0 Lovable/Supabase scanner. |
| **`/integrations`** | Business user or ops lead checking stack fit | Show how Sharable pairs with Lovable/v0/Bolt/Cursor, locks down Supabase in-place, and connects CRM, warehouses, commerce, Slack, AI assistants, and private services - plus a public form to request new integrations. |
| **`/pricing`** | Ready-to-try builder, founder, or budget owner | Clear, predictable flat workspace plans ($0 / $24 / $99 / Enterprise Governance) with unlimited internal users, built-in SSO & SCIM, zero token math, and fixed-rate services. |
| **`/compare/*`** | Existing Lovable, v0, Replit, Retool, or Base44 users (ads, search, referrals) | Symbiotic pairing guides (`Sharable + Lovable`, `Sharable + v0`, `Sharable + Replit`) plus honest head-to-head comparisons (`Sharable vs. Retool`, `Sharable vs. Base44`) and the 12-Month TCO Calculator. |

| Persona | Core Pain | Lead Hook | Proof Points to Highlight | Primary CTA |
| :--- | :--- | :--- | :--- | :--- |
| **Non-Technical Business Builder** | "I want a great app my team will actually use - without spending weeks building or babysitting it." | **Build it. Share it.** | Concrete example apps, automatically beautiful design, instant web & Slack sharing, native mobile, AI-agent ready, live business data. | *Start building free* |
| **SMB Ops Leader** | "Our data is split across Salesforce, Shopify, Stripe, Airtable, and spreadsheets - and legacy tools cost a fortune." | **All your business data, one sharable app - without the enterprise price tag.** | Live/synced connectors, auto-linked data, Surround & Replace migrations, local runtime agent. | *Browse integrations* |
| **Aspiring Entrepreneur** | "I want to launch a real web and mobile app with payments and logins - without surprise token bills." | **Go from idea to web and App Store - with predictable costs from day one.** | Built-in payments/SMS/email/auth, 3-tier App Store publishing, no token charges, clean TCO. | *Start building free* |
| **Developer / Architect** | "Business teams want fast apps, and we need clean APIs, SDKs, open standards, and behind-the-firewall connectivity." | **Open standards, governed APIs, and an extensible runtime.** | REST Data & Admin APIs, Builder & App MCP, Connector/Extension SDKs, Local Runtime Agent, YAML spec, open-source core. | *Explore API docs* |
| **IT & Security Leader** | "Business teams are shipping vibe-coded apps with zero governance, leaked PII, and unreadable code." | **Give your business teams an app builder you can actually sign off on.** | Shared building blocks (no mystery code), SSO/SCIM, policy-based publishing, lineage & 3D Inspect, open-source self-host, Lovable-app scanner. | *Inspect security & IT* |

---

### Level 5: Website Copy Blueprint (Homepage)

The Homepage speaks directly to a **non-technical business user / novice**. Assume zero developer background - never lead with acronyms like RLS, PKCE, SCIM, or npm package names on `/`. Sell the symbiotic idea simply and warmly: keep the Lovable, v0, or Bolt screens you love and let Sharable handle the hard parts underneath, or start fresh in plain English with ready-made blocks.

#### 1. Hero Section
* **Headline:** **Supercharge your AI apps.**
* **Subheadline:** Love building in Lovable, v0, or Bolt? Sharable handles the hard parts underneath - company sign-in, live data, Slack, and safe sharing. Or build a new app right here in plain English.
* **Interactive Prompt Box:** Single focused call to action with cycling plain-English app ideas (`Tab` to accept, `Enter` to start on `app.sharable.work`), plus a warm link below to check an existing Lovable app in 10 seconds (`scan.sharable.work`).

#### 2. Two Simple Ways to Start (Below the Fold)
* **Headline:** **Keep the tools you love. Or start right here.**
* **Two Bento Tiles:** Left tile (*Already built in Lovable, v0, or Bolt?*) routes to `/compare/lovable`; right tile (*Starting fresh? Skip the code.*) routes to `/product`.

#### 3. Dedicated Golden Hour Story Stages (5 Looping + Clickable Mini-Movies)
Each superpower gets its own sunlit gradient stage (breaking layout rhythm between centered showcase and alternating splits, with Slack as the glowing magenta-sunset anchor):
1. **Use it. Tweak it. Peek inside (`Sky -> Mint` centered):** Interactive View / Edit / 4-floor Inspect studio stage - explaining in plain English that both connected Lovable screens and ready-made Sharable blocks share the same calm foundation.
2. **Your AI gets a seat at the table (`Warm Paper`):** User asks AI for help tracking customers and following up on Rukmini's deal next week -> AI builds a shared CRM -> drops in Rukmini's live Contact + Opportunity card -> user celebrates with raised hands (`🙌`).
3. **Native iOS & Android - Coming soon (`Mint -> Sky`):** Preview of upcoming native mobile check-in with push notification + branded App Store / Google Play listing (`GET -> OPEN`).
4. **Paste it in Slack. Approve right there (`Glowing Sunset Anchor`):** Maya pastes a link -> card springs open -> cursor clicks **Approve** -> flips to `Approved` with Slack List sync and party reaction (works for Lovable and Sharable apps alike).
5. **Plays nice with your live data (`Orchid -> Sky -> Peach`):** Two-way data ping-pong showing Salesforce, Sheets, Airtable, Stripe, or the database behind a Lovable app staying in sync both ways.

#### 4. What You Can Build (Animated Example Apps Showcase)
* **Headline:** **Apps your team will actually open.**
* **Subheadline:** Start with a sentence. Steal one of these.
* **Visuals:** 5 bright Golden Hour pure HTML/CSS/SVG animated mini-story cards (live Salesforce pipeline close, client booking slot + SMS confirmation, one-tap expense approval -> Finance sync, Harbor branded client portal sign-off, 12oz mug low-stock alert -> auto vendor PO) with one-click prompt launch. Positioned right above Fair Questions as a concrete inspiration helper before visitors scroll off the page.

#### 5. Fair Questions Strip (Short Answers, Human Wit)
* **Role:** Quietly answer the four practical novice questions (*Can I keep my Lovable or v0 app?*, *Is our data safe for IT?*, *What does it cost?*, *Do I need IT to start?*) in warm plain English, routing visitors to `/compare/lovable`, `/security`, `/pricing`, and `scan.sharable.work`.

#### 6. Final CTA Band (Glowing Sunset Anchor)
* **Headline:** **Your work, sharable.**
* **Subheadline:** Make your Lovable or v0 app ready for the whole company - or build a new one in five minutes.
* **Primary CTA:** `Start free` · **Secondary CTA:** `Check an existing app` (`https://scan.sharable.work`)

---

### Level 6: Campaign Angles & Ready-to-Run Ad Copy

#### Campaign Angle 1: "Keep Lovable. Add the enterprise layer." (Symbiotic Supercharge / Launch Video & Social)
* **LinkedIn / X Post Ad:**
  > **Headline:** Keep your Lovable or v0 UI. Delete 60% of the fragile backend code.
  > **Body:** Lock down Supabase in-place with zero data migration, wire `@sharablework/client` + OAuth 2.1 PKCE, and instantly inherit SAML SSO, PII masking, live Salesforce & Snowflake connectors, interactive Slack approvals, and a prompt-injection-hardened App MCP server - or build on zero-code blocks on the same data plane.
  > **CTA:** Scan & lock down free at `scan.sharable.work`
* **Google Search Ad:**
  > **H1:** Enterprise Layer for Lovable & v0 | **H2:** Cut Code + Add SSO, Slack & MCP | **H3:** Free Scanner - Sharable.work
  > **Description:** Keep your custom AI frontend and offload auth, Postgres RLS, PII masking, Salesforce sync, and Slack approvals to one governed backend. Start free.

#### Campaign Angle 2: "Apps your AI agents can actually use" (AI-Native / GEO / Tech-Savvy Operators)
* **Social / Newsletter Ad:**
  > **Headline:** Give Claude and ChatGPT a real place to put their work.
  > **Body:** Build your app directly from your favorite LLM - or in our visual editor. Every Sharable app is MCP-ready and self-documented for agents from day one, so AI can update records, run workflows, and hand your team a polished, sharable dashboard.
  > **CTA:** See how MCP-ready apps work

#### Campaign Angle 3: "Surround & Replace" (SMB Ops / High-Intent SaaS Replacement)
* **LinkedIn Ad:**
  > **Headline:** Paying enterprise prices for 20% of a tool? Surround it, then replace it.
  > **Body:** Connect your Stripe, Shopify, Airtable, emails, and transcripts into one clean Sharable app - no schema design required. Bring your data and rules over at your own pace, keep your team working in Slack, and cancel the legacy contract when you're ready.
  > **CTA:** Plan your migration

#### Campaign Angle 4: "From Idea to App Store Without the Headache" (Entrepreneurs / Indie Builders)
* **Instagram / X / Meta Ad:**
  > **Headline:** Web app today. App Store next week. Zero token anxiety.
  > **Body:** Payments, SMS, email, and user logins built in. Predictable, fixed service pricing. Run natively on mobile right away - or let us handle App Store approval under your own brand for a flat fee.
  > **CTA:** Launch on `sharable.work`

#### Campaign Angle 5: Open-Source & Community Launch (Reddit / Hacker News / Product Hunt / GEO Seeding)
* **Community Framing Title:** *Show HN / r/selfhosted: I built an open-source, building-block alternative to AI code generators - apps ship with YAML specs, Slack unfurls, and MCP built in*
* **Tone Rule:** Lead with the architectural insight (why reusable, documented primitives + enforced connectivity layers beat raw LLM code dumps for internal business apps), invite feedback and contributions, and link directly to the open-source repo and live architecture docs.

---

### Level 7: Messaging Guardrails & Decisions to Lock Before Launch

**Always Say / Never Say:**
* **Say** "reusable building blocks" and "self-documenting apps" → **Avoid** "no-code magic" or "AI writes all your code."
* **Say** "agent-aware" and "MCP-ready" → **Avoid** promising "autonomous AI employees" (you give users apps their *own* agents can operate).
* **Say** "guardrails without bottlenecks" / "policy-based sharing" → **Avoid** heavy compliance jargon on the main hero.
* **Say** "transparent, fixed service pricing" → **Avoid** "free forever" if services like SMS/payments/App Store carry fees.

**4 Quick Decisions to Finalize Before Launching the Site:**
1. **Brand Spelling Standard:** Confirm **Sharable** (`sharable.work`) vs. **Shareable** (`shareable.work`) as the single canonical spelling in logos, copy, and App Store listings (with the other redirected).
2. **Open-Source License Naming:** Decide how to describe the source-available / non-compete license clearly (e.g., "Source-Available" or "Fair-Source" rather than OSI "Open Source") so technical communities on Reddit/HN respect the transparency and don't push back on wording.
3. **Exact Packaging & Fixed Fees:** Lock the specific numbers for the 3 mobile/App Store tiers and built-in service bundles (payments take rate or flat fee, SMS/email/identity tiers) so the pricing page delivers on "easy-to-calculate TCO."
4. **First 3 Hero Connectors:** Pick the 2–3 flagship ecosystems to spotlight at launch (e.g., Slack + Shopify/Stripe + Airtable, plus email/transcripts) so ad campaigns stay sharply focused rather than sounding like "connects to everything."

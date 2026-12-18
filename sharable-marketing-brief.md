# Sharable — Product Marketing Brief & Messaging Hierarchy

> **Note on spelling:** You own both `sharable.work` and `shareable.work`. This brief uses **Sharable** and `sharable.work` as the primary brand spelling, with `shareable.work` redirecting cleanly.

---

## Part 1: Product Marketing Brief

### 1. Executive Summary
**Sharable** (`sharable.work`) is an AI-native business app platform that lets non-technical teams build, secure, and share real operational apps—without generating a pile of unmaintainable code.

First-wave AI app builders made it easy to generate a prototype, but hard to trust it at work. They hand business users mountains of fragile code that IT won't approve, teammates can't maintain, and AI agents can't safely operate. Sharable takes a different approach: every app is assembled from **well-architected, reusable, automatically maintained building blocks**, documented in open standards, governed by design, and ready to work everywhere out of the box—on the web, on mobile (including the App Store), inside Slack, and through AI agents via MCP.

Where code-first AI builders focus on shipping code, Sharable focuses on **making your work sharable**.

---

### 2. The Market Problem & Opportunity
Business operators are caught between three frustrating options:
1. **The "Vibe-Coding Wall":** AI code generators (like Lovable) produce impressive demos fast, then break down in real companies. The output is a black box of raw code with weak security, unpredictable token costs, no data governance, and no easy way to hand off, audit, or maintain as the business changes.
2. **SaaS Sprawl & Platform Gaps:** Small and midsize businesses run on core tools like Shopify, Stripe, Airtable, email, calendars, and Slack—but constantly hit gaps between them. Teams end up duct-taping five subscriptions together or paying for bloated enterprise software (like Salesforce) just to manage simple workflows.
3. **The IT Bottleneck:** Non-technical teams have clear operational problems and zero coding background. When they build shadow tools, IT shuts them down over security and compliance risks (like customer data or SSNs leaking onto the public web).

**The Opportunity:** Own the space between fragile AI demos and heavy enterprise software—a "software factory" for everyday business apps that non-technical people can build by conversation, teams can use inside Slack or on their phones, AI agents can operate via MCP, and IT can actually say yes to.

---

### 3. Category Positioning & Competitive Differentiation

| Dimension | AI Code Generators (e.g., Lovable) | Traditional No-Code (e.g., Bubble, Airtable) | Enterprise Platforms (e.g., Salesforce, Palantir) | **Sharable (`sharable.work`)** |
| :--- | :--- | :--- | :--- | :--- |
| **What it builds** | Mountains of custom code | Manual drag-and-drop screens & schemas | Heavy, consultant-built systems | **Reusable, self-documenting building blocks** |
| **Maintenance** | Breaks easily; you fix the code | Manual upkeep as UI/needs evolve | Expensive admins & dev cycles | **Platform-maintained & auto-upgraded over time** |
| **AI & Agents** | Uses AI to write code | Bolted-on AI features | Locked-in proprietary agents | **BYO-LLM to build + MCP-ready & agent-aware out of the gate** |
| **Slack & Sharing** | Basic web URL; manual integrations | Clunky embeds or third-party glue | Complex setup | **Slack-ready out of the box (unfurls, interactive views, Slack Lists)** |
| **Mobile / App Store** | Web-only or painful wrappers | Separate workarounds | Custom mobile builds | **3 clear paths to native mobile & App Store distribution** |
| **Security & IT Trust** | Shadow IT risk; opaque code | Basic permissions | Strong, but slow and rigid | **Built-in governance, lineage, policy-based sharing & open-standard YAML** |
| **Pricing** | Unpredictable token burn | Per-seat creep | High license + consulting fees | **No token anxiety—transparent, fixed pricing for services used** |

**Positioning Statement:**
> For non-technical business builders and growing teams who need real operational apps—not fragile prototypes—**Sharable** is the AI-native app platform built on reusable, governed building blocks. Unlike AI code generators that leave you with unmaintainable code and unpredictable token bills, Sharable gives you beautiful, secure, self-documenting apps that work out of the box in Slack, on mobile, and with your favorite AI agents—so your work is always ready to share.

---

### 4. Target Personas

#### Primary Persona: The Non-Technical Business Builder (Line of Business)
* **Who they are:** Ops managers, team leads, marketing/sales/finance operators, chiefs of staff—smart about their business, zero coding background.
* **What they want:** A clean, branded internal app to replace messy spreadsheets, fill gaps between tools, or run a recurring workflow—today, not next quarter.
* **What blocks them:** Code intimidates them, AI demos break when real teammates use them, and IT blocks anything that looks insecure.
* **What wins them over:** "Just describe what you need—or build it right from Claude or ChatGPT—and get a polished app your whole team can actually use in Slack and on mobile."

#### Secondary Persona A: The SMB Ops Leader ("Palantir for SMB")
* **Who they are:** Founders, COOs, and general managers at small-to-midsize companies running on Shopify, Stripe, Airtable, email, calendars, Slack, and meeting transcripts.
* **What they want:** One connected home for scattered business data and a practical way to retire expensive or clunky legacy software.
* **What blocks them:** Buying another niche SaaS tool for every gap; data trapped in silos; painful migrations.
* **What wins them over:** Automatic data linking without schema design, declarative pipelines for emails/transcripts/core tools, and a **"surround and replace"** path to migrate off legacy platforms smoothly.

#### Secondary Persona B: The Aspiring Entrepreneur
* **Who they are:** Solo founders and indie operators building apps to run their company—or building an app *as* their company.
* **What they want:** A fast, credible path from idea to real web and App Store product with payments, SMS, email, and user logins built in.
* **What blocks them:** Unpredictable token costs, App Store submission headaches, and stitching together auth/payments/messaging from scratch.
* **What wins them over:** Built-in services (payments, SMS, email, identity), predictable total cost of ownership, and turnkey App Store publishing (from instant container to full white-label).

#### Critical Enabler / Gatekeeper: IT & Security Leaders
* **Who they are:** IT directors, security leads, and engineering managers who get asked to approve—or rescue—business-built tools.
* **What they care about:** Data leaks, rogue API calls, compliance (PII/SSNs), vendor lock-in, and maintainability.
* **What wins them over:** Enforced connectivity layer (no rogue direct HTTP calls), data governance & lineage, policy-based publishing (restrict external sharing without blocking internal work), lightweight behind-the-firewall local runtime agent, open-standard YAML definitions, and an open-source core you can self-host.

---

### 5. Core Product Architecture & Commercial Pillars

1. **Reusable Building Blocks, Not Mystery Code:** Apps are composed of maintained, well-designed primitives (rich field types like payments, file uploads with previews, dashboards, and even containerized custom views) that improve automatically as Sharable ships updates.
2. **Self-Documenting by Design:** Every component explains *why* it exists—with concise summaries that expand as you drill in—readable by humans in the UI, readable by AI agents, and backed by open-standard YAML files for clean Dev/IT handoff.
3. **BYO-LLM & Headless Agent-Readiness (MCP):** Build inside Sharable or orchestrate app building directly from Claude, ChatGPT, Codex, or Gemini. Every app is **MCP-ready out of the gate**, meaning any AI agent can read, update, and operate your app safely—without locking you into a proprietary agent.
4. **Native Distribution Everywhere:**
   * **Slack-ready out of the box:** Rich record unfurls, interactive views, and Slack Lists support.
   * **3-Tier Native Mobile & App Store Distribution:**
     1. *Instant Native:* Run immediately as a native iOS/Android app inside Sharable's pre-approved container.
     2. *Managed Store App:* Fixed-fee App Store submission and approval handled by Sharable (published under Sharable).
     3. *White-Label Store App:* Higher fixed-fee submission published under the customer's own developer account.
5. **Effortless Connected Data & Migrations:**
   * Simple tables with **automatic linked data** (no manual join tables or schema diagrams—tag a field as an Account and it connects, with usage/frequency context surfaced to your LLM).
   * Connectors for SMB infrastructure (Shopify, Stripe, Airtable, etc.) + declarative ingestion for email, calendar, Slack, and meeting transcripts.
   * **Local Runtime Agent:** Lightweight behind-the-firewall agent (over WebSockets) to connect local files and on-prem databases securely.
   * **Surround & Replace Migrations:** Build a Sharable app around an existing legacy tool, pull in the data and rules, and turn the old tool off when you're ready.
6. **Built-In Services, Open-Source Trust & Predictable Pricing:**
   * Built-in Payments, SMS, Email, and Identity/Auth.
   * Policy-based governance: IT sets guardrails (e.g., SSNs stay internal-only), while Sharable **never blocks the app** from being shared safely.
   * Open-source engine (free to self-host for your own/company use under a non-compete license) + secure hosted cloud.
   * **No token pricing:** Pay predictable, transparent rates for the services you actually use so TCO is easy to calculate.

---

### 6. Voice & Tone Playbook

Use this filter on every headline, landing page section, email, and ad before it ships:

| Voice Principle | What It Sounds Like (Do) | What It Avoids (Don't) |
| :--- | :--- | :--- |
| **Confident, never cocky** | "Build apps that hold up on Monday morning—not just in a demo." | "We destroy every other AI builder on the market." |
| **Playful, but never silly** | "Code is great. A 40,000-line pile of mystery code for a team tracker? Less great." | "OMG say bye-bye to boring spreadsheets!! 🚀🎉" |
| **Conversational, always appropriate** | "Tell it what your team needs. Share it in Slack five minutes later." | "Synergize cross-functional operational workflows via agentic paradigms." (too stiff) / "Bro, just vibe it." (too casual) |
| **Intelligent, not condescending** | "Every app is MCP-ready out of the box, so Claude or ChatGPT can update it for you." | "You probably don't know what MCP is, so don't worry your head about it." |
| **Friendly, never insincere** | "No token math. Pay for the services you use, and know your bill before it arrives." | "We are SO thrilled and honored to empower your incredible journey!" |
| **Helpful, never overbearing** | "Start with one workflow. Connect the rest when you're ready." | "STOP wasting thousands right now—click here before it's too late!" |

---

## Part 2: Messaging Hierarchy

### Level 1: Brand Promise & Tagline

* **Primary Tagline:** **Your work, sharable.**
* **Supporting Line:** Build business apps you can actually share—with your team, in Slack, on mobile, and with your AI.
* **Domain Story (`sharable.work`):** Other AI builders are about the code. Sharable is about getting your work into the hands of the people—and agents—who need it.

---

### Level 2: Elevator Pitches

* **One-Liner (15 words):**
  > Sharable turns plain-English ideas into secure, maintainable business apps ready for Slack, mobile, and AI.
* **Short Pitch (35 words):**
  > Sharable is the AI-native app platform for business teams. Instead of generating fragile piles of code, it assembles governed, self-documenting building blocks—giving you apps that work in Slack, on mobile, and with your AI agents right out of the box.
* **Standard Boilerplate (70 words):**
  > Sharable (`sharable.work`) helps non-technical teams turn everyday workflows into polished, secure business apps—without writing or maintaining a line of code. Powered by reusable building blocks and open standards, every Sharable app is documented for humans and AI, governed for IT, and ready to share anywhere: on the web, inside Slack, on the App Store, and through MCP with Claude, ChatGPT, Codex, or Gemini. No mystery code. No surprise token bills. Just your work, sharable.

---

### Level 3: The 5 Messaging Pillars

#### Pillar 1: Built to last, not just demo
* **Core Claim:** Reusable, maintained building blocks beat a pile of fragile AI-generated code.
* **Why It Matters:** Anyone can generate a prototype now. Business teams need tools that still work next month, improve over time, and make sense when someone new opens them.
* **Proof Points:**
  * Constructed from well-architected, reusable low-code primitives—not raw spaghetti code.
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
* **Core Claim:** Every Sharable app is agent-aware from day one—using the AI you already trust.
* **Why It Matters:** You shouldn't be locked into one vendor's AI or stuck copying data between ChatGPT and your operational tools.
* **Proof Points:**
  * **Bring Your Own LLM:** Build and orchestrate apps right from Claude, ChatGPT, Codex, or Gemini—or use Sharable's visual interface.
  * **MCP-ready out of the box:** Every app is headless and self-documented for AI agents, so your agents know how to read, update, and run workflows inside your app immediately.
  * Give agents a structured, governed home for their work—and get back a sharable dashboard or app.
* **Sample Copy:** *"We don't force you into our AI. Build your app from Claude or Codex, and hand your favorite agents an MCP-ready workspace they already know how to use."*

#### Pillar 4: Safe to share. Easy for IT to approve.
* **Core Claim:** Built-in governance and open-source transparency turn shadow IT into approved software.
* **Why It Matters:** Business teams hate being blocked; IT hates blind spots. Sharable solves both.
* **Proof Points:**
  * Built-in identity, data governance, and data lineage.
  * **Policy-based sharing (never blocked):** IT can set rules—like keeping SSNs internal-only—without shutting down the app.
  * Enforced connectivity layer (no rogue direct HTTP calls).
  * Lightweight local runtime agent connects safely to local files and behind-the-firewall databases.
  * Open-source engine you can self-host, or run on Sharable's secure hosted cloud.
* **Sample Copy:** *"IT sets the guardrails—like keeping sensitive customer data internal—and your team keeps shipping. No backdoors, no mystery code, and an open-source core you can inspect or host yourself."*

#### Pillar 5: Connected to your business, priced without surprises
* **Core Claim:** Pull your real business data together—and replace bloated tools—without token anxiety.
* **Why It Matters:** Small and midsize businesses don't need another data silo or an unpredictable AI bill every time they tweak a screen.
* **Proof Points:**
  * **Automatic linked data:** Build simple tables without designing schemas or join tables; relate accounts, emails, calendars, Slack messages, and meeting transcripts automatically.
  * **Core SMB connectors:** Fill the gaps around Shopify, Stripe, Airtable, and more.
  * **Surround & Replace migrations:** Build a Sharable app around an existing legacy tool, bring over the data and rules, and retire the old subscription on your timeline.
  * **Built-in services, fixed TCO:** Payments, SMS, email, and auth included—pay transparently for the services you use, not tokens burned while building.
* **Sample Copy:** *"Stop paying enterprise prices for half a workflow—or paying per token just to move a column. Connect your data, surround the tools you've outgrown, and know exactly what you'll pay."*

---

### Level 4: Persona-Specific Messaging Matrix

| Persona | Core Pain | Lead Hook | Proof Points to Highlight | Primary CTA |
| :--- | :--- | :--- | :--- | :--- |
| **Non-Technical Business Builder** | "I know the workflow we need, but I can't code—and AI prototypes break when I share them." | **Build real team apps without writing—or babysitting—code.** | Plain-English building, reusable blocks, instant Slack unfurls, auto-maintained UI, policy-safe sharing. | *Build your first app free* |
| **SMB Ops Leader** | "Our data is split across Shopify, Stripe, email, and spreadsheets—and legacy tools cost a fortune." | **All your business data, one sharable app—without the enterprise price tag.** | Auto-linked data (emails, transcripts, tables), Shopify/Stripe/Airtable connectors, Surround & Replace migrations, local runtime agent. | *Connect your stack* |
| **Aspiring Entrepreneur** | "I want to launch a real web and mobile app with payments and logins—without surprise token bills." | **Go from idea to web and App Store—with predictable costs from day one.** | Built-in payments/SMS/email/auth, 3-tier App Store publishing, no token charges, clean TCO. | *Launch your app* |
| **IT & Security Leader** | "Business teams are shipping vibe-coded apps with zero governance, leaked PII, and unreadable code." | **Give your business teams an app builder you can actually sign off on.** | Connectivity-layer enforcement, data lineage, PII/sharing policies, self-documenting YAML, open-source self-host option. | *Inspect the architecture* |

---

### Level 5: Website Copy Blueprint (Homepage)

Use this directly as the wireframe copy for `sharable.work`:

#### 1. Hero Section
* **Eyebrow:** `SHARABLE.WORK`
* **Headline:** **Build business apps you can actually share.**
* **Subheadline:** Skip the fragile piles of AI code. Sharable builds secure, maintainable apps from reusable blocks—ready out of the box for Slack, mobile, and your favorite AI agents.
* **Primary CTA:** `Start building free`
* **Secondary CTA:** `Explore the open-source engine`
* **Micro-trust strip:** *No coding required · MCP & Slack ready · No token fees*

#### 2. Problem / Reframe Section
* **Headline:** **Demos are easy. Monday morning is hard.**
* **Body:** Most AI app builders hand you thousands of lines of code and step back. The moment your team starts using it—or IT asks where the data goes—it falls apart. Sharable takes the opposite path: structured, well-designed building blocks that stay documented, secure, and automatically upgraded as your business grows.

#### 3. Core Capabilities (4-Up Grid)
* **Slack-ready out of the gate:** Share a link and get clean record previews, interactive views, and Slack Lists support—zero extra plumbing.
* **Agent-aware via MCP:** Build from Claude, ChatGPT, Codex, or Gemini—and let your AI agents safely operate every app you create.
* **Web to App Store, your way:** Run natively in our pre-approved mobile container today, or let us handle App Store publishing under our name or yours for a flat fee.
* **Governed without the bottleneck:** IT sets clear sharing policies (like keeping sensitive fields internal-only), and your team keeps shipping.

#### 4. Data & Migrations ("Surround & Replace") Section
* **Headline:** **Bring your business together. Retire the tools you've outgrown.**
* **Body:** Connect Shopify, Stripe, Airtable, email, calendars, and meeting transcripts—and let Sharable link the data automatically, without schema diagrams or join tables. Ready to leave an overpriced legacy platform? Build a Sharable app around it, migrate your data and rules at your pace, and turn the old tool off when you're done.

#### 5. Pricing Philosophy Callout
* **Headline:** **Predictable pricing. Zero token math.**
* **Body:** You shouldn't pay a meter every time you tweak a layout or test an idea. Build freely, then pay clear, fixed rates only for the built-in services you use—like payments, SMS, email, identity, or App Store publishing.

#### 6. Open-Source & IT Trust Section
* **Headline:** **Built for business teams. Designed to make IT smile.**
* **Body:** Every app is self-documenting in plain English and open-standard YAML, enforces secure data connections, and tracks lineage from day one. Run on our secure hosted cloud or self-host our open-source engine behind your own firewall.

#### 7. Final CTA Band
* **Headline:** **Your work deserves better than a spreadsheet—or a pile of mystery code.**
* **Subheadline:** Turn your next workflow into a secure, sharable app in minutes.
* **CTA:** `Make your work sharable`

---

### Level 6: Campaign Angles & Ready-to-Run Ad Copy

#### Campaign Angle 1: "Lovable builds demos. Sharable builds Monday morning." (Competitive Switch / Paid Social & Search)
* **LinkedIn / X Post Ad:**
  > **Headline:** Great prototype. Now try sharing it with your team.
  > **Body:** AI code generators leave you with mountains of code nobody wants to secure, explain, or maintain. Sharable builds real business apps from reusable, self-documenting blocks—ready for Slack, mobile, and MCP agents out of the box. No code to babysit. No surprise token bills.
  > **CTA:** Try `sharable.work`
* **Google Search Ad:**
  > **H1:** Better Than Vibe-Coded Demos | **H2:** Business Apps Ready for Slack & AI | **H3:** No Token Fees — Sharable.work
  > **Description:** Build secure, maintainable apps without code. Reusable building blocks, built-in governance, MCP-ready, and App Store distribution. Start free.

#### Campaign Angle 2: "Apps your AI agents can actually use" (AI-Native / GEO / Tech-Savvy Operators)
* **Social / Newsletter Ad:**
  > **Headline:** Give Claude and ChatGPT a real place to put their work.
  > **Body:** Build your app directly from your favorite LLM—or in our visual editor. Every Sharable app is MCP-ready and self-documented for agents from day one, so AI can update records, run workflows, and hand your team a polished, sharable dashboard.
  > **CTA:** See how MCP-ready apps work

#### Campaign Angle 3: "Surround & Replace" (SMB Ops / High-Intent SaaS Replacement)
* **LinkedIn Ad:**
  > **Headline:** Paying enterprise prices for 20% of a tool? Surround it, then replace it.
  > **Body:** Connect your Stripe, Shopify, Airtable, emails, and transcripts into one clean Sharable app—no schema design required. Bring your data and rules over at your own pace, keep your team working in Slack, and cancel the legacy contract when you're ready.
  > **CTA:** Plan your migration

#### Campaign Angle 4: "From Idea to App Store Without the Headache" (Entrepreneurs / Indie Builders)
* **Instagram / X / Meta Ad:**
  > **Headline:** Web app today. App Store next week. Zero token anxiety.
  > **Body:** Payments, SMS, email, and user logins built in. Predictable, fixed service pricing. Run natively on mobile right away—or let us handle App Store approval under your own brand for a flat fee.
  > **CTA:** Launch on `sharable.work`

#### Campaign Angle 5: Open-Source & Community Launch (Reddit / Hacker News / Product Hunt / GEO Seeding)
* **Community Framing Title:** *Show HN / r/selfhosted: I built an open-source, building-block alternative to AI code generators—apps ship with YAML specs, Slack unfurls, and MCP built in*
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

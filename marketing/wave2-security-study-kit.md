# Wave 2 Kit: "The State of Vibe-Coded App Security (2026)" Study & Press Pack

Playbook, ethical methodology, execution commands, and press/creator pitches for **Wave 2 (Target Launch: Tuesday, January 12, 2027)** using the strictly passive, zero-PII batch harness in `sharablework/scanner` (`pnpm study`).

---

## 1. Strict Ethics & Disclosure Guardrails (Non-Negotiable)

Earned media stunts backfire if they look reckless or invasive. Follow these five rules without exception:

1. **Public showcase URLs only:** Only include publicly showcased demo/template/directory apps (e.g., public Lovable/Bolt/v0/Replit showcase galleries, public Product Hunt / IndieHackers launches, public template demos). Never scan private corporate portals or login-walled sites.
2. **Strictly passive, read-only checks:** Never write, mutate, brute-force, or extract user rows. `@sharablework/scanner` checks public headers, client bundle references, and read-only PostgREST/GoTrue metadata only.
3. **Zero individual naming or shaming:** Publish **anonymized aggregate statistics only** (`study-aggregate.json` and `study-summary.md` automatically strip all URLs, domains, app names, Supabase refs, and snippets).
4. **Coordinated private disclosure:** If you pass `--private-disclosure-out` locally (never commit it!), privately notify the affected builder (or platform security team if systemic) before publishing, giving reasonable time to fix any critical exposure.
5. **Reproducible open-source methodology:** Link directly to `https://github.com/sharablework/scanner` (Apache-2.0) so every journalist, CISO, and HN commenter can inspect the exact rules.

---

## 2. How to Run the Study (Jan 6 - Jan 9, 2027)

1. Curate 500-1,000 public showcase URLs into a local (uncommitted) file `/tmp/public-showcase-urls.txt` (one URL per line; `#` comments supported).
2. Inside `sharablework/scanner` on `main`, run:
   ```sh
   pnpm study \
     --input /tmp/public-showcase-urls.txt \
     --out-dir /tmp/wave2-study-out \
     --concurrency 3 \
     --delay-ms 750
   ```
3. Inspect `/tmp/wave2-study-out/study-summary.md` and `/tmp/wave2-study-out/study-aggregate.json`.
4. Confirm zero URLs or identifying strings exist anywhere in the output files (enforced automatically by `anonymizeReport()`).
5. Turn the verified aggregate JSON into the public Golden Hour report page at `https://sharable.work/security/report-2026` (using pure HTML/CSS/SVG charts) and trigger `npm run indexnow` immediately upon deploy.

---

## 3. Embargoed Press & AppSec Newsletter Pitch (Send Mon, Jan 11 Morning)

**Target Outlets:**
- *The Register*, *404 Media*, *BleepingComputer*, *TechCrunch* (security/dev beat), *Dark Reading*
- *TLDR Sec* (`tldrsec.com`), *Console.dev*, *Risky Business*, *The Hacker News*

**Subject Line Options:**
- `Data study (embargoed to Tue Jan 12): Passive security audit of [N] public vibe-coded apps`
- `[X%] of [N] public vibe-coded apps exposed missing Postgres RLS - open-source study`

**5-Sentence Email Pitch:**
> Hi [Reporter Name] - quick data story for your security / AI dev beat (happy to share full methodology and charts under embargo until Tuesday, Jan 12 at 8am PT).
>
> We ran an open-source, strictly passive, zero-PII security audit across **[N] publicly showcased web apps** built with AI app builders (Lovable, Bolt, v0, Replit, and Supabase).
>
> Top anonymized findings:
> - **[X%]** triggered at least one **Critical or High** security finding (median grade: **[Grade]**, **[Score]/100**).
> - **[Y%]** exposed unprotected Supabase PostgREST tables or missing Postgres Row Level Security (RLS).
> - **[Z%]** relied on client-side-only auth/admin checks or leaked secrets in public bundles.
>
> No customer rows were ever read, all target URLs are anonymized, and the entire Apache-2.0 scanner + ruleset is inspectable at `https://github.com/sharablework/scanner` (with a live zero-signup checker at `https://scan.sharable.work`).
>
> Would you like the full report draft + SVG charts ahead of Tuesday?
>
> Best,
> Steve
> Founder, Sharable (`sharable.work`)

---

## 4. Dev YouTube Creator Pitch (Fireship, Theo, Primeagen, NetworkChuck, Matt Wolfe)

**Subject:** `Data for a video? We passively audited [N] public vibe-coded apps ([X%] failed RLS)`

> Hey [Name] - big fan of your coverage on AI codegen and Supabase.
>
> We just ran a strictly passive, zero-PII audit of **[N] public vibe-coded apps** using our open-source Apache-2.0 scanner (`github.com/sharablework/scanner`). **[X%]** had at least one Critical/High exposure (mostly missing Postgres RLS / exposed PostgREST tables and client-only admin checks).
>
> Not asking for a sponsorship - just thought the anonymized data + live open-source demo (`scan.sharable.work`) might make a sharp 3-minute segment for your audience. Happy to send the full breakdown and raw aggregate JSON if helpful!

---

## 5. Community Launch Framing (Tue, Jan 12 - HN, r/cybersecurity, r/netsec, r/programming)

- **Title:** `We passively audited [N] public vibe-coded apps: [X%] shipped with Critical/High RLS or auth exposures (methodology + Apache-2.0 scanner)`
- **Key Rule:** Lead 90% with the exact technical breakdown (rule IDs, Postgres RLS pitfalls, why LLM codegen consistently misses `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` and `USING (true)` edge cases) and exact copy-paste SQL fixes. Mention `sharable.work` only once at the bottom as context on why teams do not have to ban Lovable or Cursor - they can put a centralized Postgres RLS, SSO, Slack, and MCP data plane underneath their AI-built frontends (or use zero-code blocks on the same plane).

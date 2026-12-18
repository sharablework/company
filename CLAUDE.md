# Guidance for AI sessions working on sharable.work

## Architecture & build

- Plain static HTML hosted on **AWS Amplify**, synced with `sharablework/platform` (`app.sharable.work`) via Approach 1 (subdomain handoff).
- Shared chrome lives in `partials/` (`header.html` includes both the desktop nav and mobile drawer; `footer.html`; `head-start.html`; `head-common.html`). Never hand-edit inside `<!-- @partial:... -->` or `<!-- @meta -->` markers.
- Always run `python3 release-kit/build.py` after editing any partial, `partials/pages.json`, or adding a page, and verify with `python3 release-kit/build.py --check`.

## Brand & visuals

- Brand tokens mirror `sharablework/platform` (`packages/ui/src/theme/tokens.ts` and `packages/web/src/brand/studio.css`): warm paper `#faf7f5` (light) / plum-black `#160c1a` (dark), plum `#381540`, berry action `#883183` (`#9b3d95` dark), five-petal swatches (`#e03760`, `#f0a536`, `#34b0d8`, `#2cb573`, `#381540`), and the animated 70s sunset hero.
- **Visuals are pure HTML/CSS/SVG—no PNG screenshots.** Every animated visual must make one clear point, stay flat and crisp, and respect `@media (prefers-reduced-motion: reduce)` with a clear static frame.
- Use `sharable-marketing-brief.md` as the source of truth for positioning, voice, and guardrails:
  - Say **reusable building blocks** and **self-documenting apps** (avoid "no-code magic" or "AI writes all your code").
  - Say **agent-aware** and **MCP-ready** (avoid "autonomous AI employees").
  - Say **guardrails without bottlenecks** / **policy-based sharing**.
  - Say **transparent, fixed service pricing** with **zero token math**.
  - Keep sections uncluttered: no small eyebrow headers above headings, one job per section, short sentences that help the reader decide.

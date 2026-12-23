<div align="center">
  <a href="https://sharable.work">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./images/sharable-lockup-dark.svg"/>
      <source media="(prefers-color-scheme: light)" srcset="./images/sharable-lockup-light.svg"/>
      <img alt="Sharable" src="./images/sharable-lockup-light.svg" width="260"/>
    </picture>
  </a>

  <h3>Website, plain-English docs, comparisons &amp; brand assets for <a href="https://sharable.work">sharable.work</a>.</h3>

  <p>
    <a href="https://sharable.work"><img alt="Website" src="https://img.shields.io/badge/sharable.work-a8329b?style=for-the-badge&logoColor=white"/></a>
    <a href="https://sharable.work/manifesto"><img alt="Manifesto" src="https://img.shields.io/badge/Manifesto-ff5c8a?style=for-the-badge&logoColor=white"/></a>
    <a href="https://sharable.work/docs"><img alt="Docs" src="https://img.shields.io/badge/Docs-2ccdf5?style=for-the-badge&logoColor=280f32"/></a>
    <a href="https://sharable.work/compare"><img alt="Compare" src="https://img.shields.io/badge/Compare-ffc45e?style=for-the-badge&logoColor=280f32"/></a>
    <a href="https://github.com/sharablework/platform"><img alt="Platform Repo" src="https://img.shields.io/badge/Platform_Core-5d2182?style=for-the-badge&logo=github&logoColor=white"/></a>
  </p>
</div>

---

## What is in this repository

- **`manifesto/`** - [The Sharable Manifesto](https://sharable.work/manifesto) (also published as [`MANIFESTO.md`](https://github.com/sharablework/.github/blob/main/MANIFESTO.md) in `sharablework/.github`): why we exist, our mission, and what makes Sharable, Sharable.
- **`docs/`** - Nine non-technical learning guides, a deep-linkable Feature Reference, and the REST, MCP, Webhook, SCIM 2.0, YAML, and TypeScript SDK developer reference (`sharable.work/docs`).
- **`compare/`** - Honest, side-by-side comparisons against [Lovable](https://sharable.work/compare/lovable), [Base44](https://sharable.work/compare/base44), [v0](https://sharable.work/compare/v0), [Retool](https://sharable.work/compare/retool), and [Replit](https://sharable.work/compare/replit).
- **`product/`, `platform/`, `security/`, `integrations/`, `pricing/`** - Static HTML marketing pages built with pure HTML/CSS/SVG animations (no PNG screenshots, full `prefers-reduced-motion` support).
- **`release-kit/`** - Lightweight static site partial stamper, cache-busting build script, and automated copy/link checker (`MIT`).
- **`images/`, `BRAND-PALETTE.md`, `llms.txt`** - The Golden Hour gradient system, Outward Share Petals SVG marks, and LLM-friendly site index.

## Related Sharable repositories

| Repository | Description | License |
| :--- | :--- | :--- |
| [**`sharablework/platform`**](https://github.com/sharablework/platform) | Core Sharable app platform, Hono API, Builder & App MCP servers, Slack extension, 3D Inspect runtime, CLI & OpenTofu AWS deploy | `FSL-1.1-ALv2` core + `Apache-2.0` SDKs & CLI |
| [**`sharablework/scanner`**](https://github.com/sharablework/scanner) | Free standalone security scanner (CLI, Web UI, API & GitHub Action) for Lovable, Bolt, v0, Replit, Base44 & Supabase apps | `Apache-2.0` |
| [**`sharablework/connectors`**](https://github.com/sharablework/connectors) | Official data connectors for Salesforce, Google Sheets, Airtable, Snowflake & Supabase | `Apache-2.0` |

## Local build & verification

Requires Node 20+ (no framework build step required):

```sh
npm run build   # stamps shared partials & builds dist/
npm run check   # verifies partials, metadata, links, and writing guardrails
```

Never hand-edit inside `<!-- @partial:... -->` or `<!-- @meta -->` blocks; edit `partials/` or `partials/pages.json` and run `npm run build`.

## Licensing

This repository uses directory-scoped licenses (full details in [`LICENSE.md`](LICENSE.md)):

| Paths | License |
| :--- | :--- |
| `docs/**` | **CC BY-SA 4.0** (`LICENSES/CC-BY-SA-4.0.txt`) |
| `release-kit/**` | **MIT License** (`LICENSES/MIT.txt`) |
| Marketing pages, CSS/JS, `images/**`, brand & marketing briefs | **All Rights Reserved** (`LICENSES/ALL-RIGHTS-RESERVED.txt`) |
| Trademarks, logos & domains | **Sharable Trademark Policy** ([`TRADEMARKS.md`](TRADEMARKS.md)) |

Contributions require agreeing to [`CLA.md`](CLA.md) - see [`CONTRIBUTING.md`](CONTRIBUTING.md).

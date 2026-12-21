# Sharable Brand Palette - "Golden Hour" (Modern-70s Gradient System)

**Design goal:** Bring 1970s sunset warmth into a bright, airy, joyful 2026 consumer-app aesthetic. Every surface favors **subtle, sunlit gradients** over flat solid fills, paired with crisp floating UI cards and soft plum-tinted elevation - never heavy black borders or murky tones.

---

## 1. Core Tokens (`css/site.css`)

| Role | CSS Variable | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Warm Paper Canvas** | `--canvas` | `#fffbf8` | `#160c1a` | Page background & breathing room between stages |
| **Card Surface** | `--surface` | `#ffffff` | `#211426` | Floating UI windows, example cards, inputs |
| **Subtle Surface** | `--subtle` | `#fbf5fa` | `#27182e` | Nested rows, chrome interiors, chips |
| **Hover Surface** | `--hover` | `#f5ebf7` | `#301d38` | Interactive hover fills |
| **Border / Strong** | `--border` / `--border-strong` | `#ecdff0` / `#dbc9e2` | `#3d2747` / `#533961` | Hairline separators (never heavy `#000`) |
| **Primary Ink** | `--fg` | `#280f32` | `#f8f4fa` | Headlines, primary copy (AAA on all light stages) |
| **Secondary Ink** | `--secondary` | `#684f73` | `#bfaecd` | Body paragraphs, captions |
| **Muted Ink** | `--muted` | `#8f7799` | `#8f7c9c` | URLs, timestamps, hints |

### Bright 5-Petal Accents

| Swatch | CSS Variable | Light Mode | Dark Mode | Personality |
| :--- | :--- | :--- | :--- | :--- |
| **Berry (Primary CTA)** | `--berry` / `--berry-hover` | `#a8329b` / `#8f2884` | `#b844ab` / `#a8329b` | Primary action (`linear-gradient(135deg, #a8329b, #c83e9e)`) |
| **Sunset Plum** | `--plum` / `--plum-deep` | `#5d2182` / `#3b1552` | `#2e1142` / `#1e0b2b` | Window titlebars, anchor gradient start |
| **Coral Pop** | `--crimson` | `#ff5c8a` | `#ff7098` | Alerts, playful accents, low-stock badges |
| **Marigold Sun** | `--marigold` | `#ffc45e` | `#ffc96b` | Highlight pills, warm glows, review states |
| **Pool Sky** | `--sky` | `#2ccdf5` | `#57d8f8` | Live sync packets, data highlights, focus rings |
| **Groovy Mint** | `--mint` | `#22d98a` | `#42e69e` | Approvals, success pills, write-back sync |
| **Orchid** | `--orchid` | `#c978eb` | `#d98ef5` | Soft gradient transitions |

### Animated 70s Sunset Hero Stops

| Variable | Light Mode | Dark Mode |
| :--- | :--- | :--- |
| `--hero-marigold` | `#ffc85e` | `#966323` |
| `--hero-crimson` | `#ff6b93` | `#94294c` |
| `--hero-orchid` | `#d480f2` | `#6d2e7d` |
| `--hero-sky` | `#75dcff` | `#1e5670` |
| `--hero-halo` | `rgb(255 255 255 / 0.76)` | `rgb(22 12 26 / 0.58)` |

---

## 2. Gradient Stage System (75% Airy / 25% Glowing Sunset Anchor)

Follow a **light-first rhythm**: roughly three-quarters of a page uses airy, pastel-pop sunlit gradients with `#280f32` ink, punctuated by **one or two vibrant glowing sunset anchor bands** (e.g., the Slack Unfurl showcase and the Closing CTA) with crisp `#ffffff` ink.

| Stage Class | Light Mode Gradient | Dark Mode Gradient | Text Color |
| :--- | :--- | :--- | :--- |
| **`.stage-sky`** *(Draft One / Sub-hero Sky)* | `linear-gradient(135deg, #ccefff 0%, #ddf6ff 48%, #d8fae9 100%)` | `linear-gradient(135deg, #123344 0%, #153c48 50%, #13382e 100%)` | `#280f32` / `#f8f4fa` |
| **`.stage-marigold`** *(Sharing / Sub-hero Gold)* | `linear-gradient(135deg, #ffe8a8 0%, #ffdfba 52%, #ffd7e5 100%)` | `linear-gradient(135deg, #422b10 0%, #47251d 52%, #471c31 100%)` | `#280f32` / `#f8f4fa` |
| **`.stage-plum`** *(Slack Spotlight Anchor)* | `linear-gradient(130deg, #6b2699 0%, #bd389e 56%, #ff6e8a 100%)` | `linear-gradient(130deg, #4f1c73 0%, #8e2879 56%, #bf4963 100%)` | `#ffffff` |
| **`.stage-paper`** *(AI Teammate)* | `linear-gradient(135deg, #fff5eb 0%, #fff0f7 52%, #f4ebff 100%)` | `linear-gradient(135deg, #2a1829 0%, #26162d 52%, #201730 100%)` | `#280f32` / `#f8f4fa` |
| **`.stage-mint`** *(Mobile & App Store)* | `linear-gradient(135deg, #ccf9e4 0%, #d2f7f0 52%, #d4f2ff 100%)` | `linear-gradient(135deg, #113829 0%, #133a38 52%, #133344 100%)` | `#280f32` / `#f8f4fa` |
| **`.stage-orchid`** *(Live Data / Sub-hero Plum)* | `linear-gradient(135deg, #eedbff 0%, #d9f1ff 54%, #ffe5cf 100%)` | `linear-gradient(135deg, #331747 0%, #193247 54%, #42271b 100%)` | `#280f32` / `#f8f4fa` |
| **`.cta-card`** *(Closing Sunset Anchor)* | `linear-gradient(130deg, #7b2aa8 0%, #de4592 54%, #ffa94d 100%)` | `linear-gradient(130deg, #541d75 0%, #9c2b6d 54%, #ba6a26 100%)` | `#ffffff` |

### Example App Card Pastel Frames (`.app-stage`)
- **Sky (`.c-sky`):** `linear-gradient(135deg, #ccefff 0%, #d8fae9 100%)`
- **Marigold (`.c-marigold`):** `linear-gradient(135deg, #ffe8a8 0%, #ffd7e5 100%)`
- **Mint (`.c-mint`):** `linear-gradient(135deg, #ccf9e4 0%, #d4f2ff 100%)`
- **Orchid (`.c-plum`):** `linear-gradient(135deg, #eedbff 0%, #ffd8ea 100%)`
- **Coral (`.c-crimson`):** `linear-gradient(135deg, #ffd8e4 0%, #ffe6b8 100%)`

---

## 3. Elevation, Typography & Motion Guardrails

- **Prefer gradients over flat fills:** Even subtle 2- or 3-stop gradients (`130deg`–`150deg`) keep stages luminous and connected to the 70s sunset hero.
- **Soft plum-tinted floating shadows (no heavy black outlines):**
  - Stage shadow (`--shadow-soft`): `0 18px 42px -18px rgb(107 38 153 / 0.2), 0 2px 6px rgb(40 15 50 / 0.05)`
  - Floating mini-movie window (`.movie-win`): translucent crisp white (`rgb(255 255 255 / 0.96)`), `1px solid rgb(255 255 255 / 0.9)`, shadow `0 22px 46px -16px rgb(89 28 128 / 0.28)`.
  - Window titlebars (`.movie-bar`): `linear-gradient(90deg, #4a1a69 0%, #7d2994 100%)` instead of flat near-black.
- **Typography:** `Plus Jakarta Sans` (700/800) for display headings (`h1, h2, h3`), `Inter` for body UI, `JetBrains Mono` for URLs/code. Optional tilted gradient highlight pills (`.hl-pill`) for single-word editorial punch.
- **Animations & accessibility:** Pure HTML/CSS/SVG mini-movies with springy easing (`cubic-bezier(0.34, 1.56, 0.64, 1)`), triggered on scroll via `IntersectionObserver`, clickable for delight, and defaulting to a clear static payoff frame under `@media (prefers-reduced-motion: reduce)`.

---

## 4. Brand Mark - "Outward Share Petals" (4B)

Files: `images/sharable-icon.svg`, `favicon.svg`, `images/sharable-lockup-light.svg`, `images/sharable-lockup-dark.svg`.

- **Geometry:** Four symmetric teardrop petals (`viewBox="0 0 64 64"`, outer arc radius `12.35`, inner corner radius `2.8`, center gap `3.6`) built from four pure SVG `<path>` elements with no `<mask>` - leaving a genuinely transparent negative-space spark at `(32, 32)` on any light or dark surface.
- **Petal Gradients:**
  - Top-left (Coral → Berry): `#FF5C8A` → `#A8329B`
  - Top-right (Marigold → Coral): `#FFC85E` → `#FF6E7A`
  - Bottom-left (Sky → Violet): `#2CCDF5` → `#7B4FE8`
  - Bottom-right (Mint → Sky): `#22D98A` → `#2CCDF5`
- **Wordmark fill:** `#280F32` on light surfaces (`sharable-lockup-light.svg`), `#F8F4FA` on dark surfaces (`sharable-lockup-dark.svg`).

#!/usr/bin/env node
/**
 * Generate crisp Golden Hour OG/Twitter social cards (1200x630 PNGs in og/)
 * and multi-platform favicons (favicon.ico + PNGs in images/) using headless Chrome.
 *
 * Usage:
 *   node release-kit/generate-assets.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OG_DIR = path.join(ROOT, 'og');
const IMAGES_DIR = path.join(ROOT, 'images');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME) {
  console.error('No Chromium/Chrome binary found. Set CHROME_PATH to render PNG assets.');
  process.exit(1);
}

const ICON_SVG = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8');
const LOCKUP_SVG = fs.readFileSync(path.join(ROOT, 'images/sharable-lockup-light.svg'), 'utf8');
const LOCKUP_DATA = 'data:image/svg+xml;base64,' + Buffer.from(LOCKUP_SVG).toString('base64');
const ICON_DATA = 'data:image/svg+xml;base64,' + Buffer.from(ICON_SVG).toString('base64');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sharable-assets-'));

function renderHtmlToPng(html, outFile, width, height, transparent = false) {
  const htmlPath = path.join(TMP, `${path.basename(outFile, '.png')}-${width}x${height}.html`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${width},${height}`,
    `--screenshot=${outFile}`,
  ];
  if (transparent) args.push('--default-background-color=00000000');
  args.push('file://' + htmlPath);
  execFileSync(CHROME, args, { stdio: 'pipe' });
}

function buildIco(pngBuffers) {
  // ICO header: reserved(2), type=1(2), count(2)
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  let offset = 6 + count * 16;
  const entries = [];
  for (const { size, buf } of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buf.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buf.length;
  }
  return Buffer.concat([header, ...entries, ...pngBuffers.map((p) => p.buf)]);
}

function iconHtml(size, bg = 'transparent', padPct = 8) {
  const pad = Math.round((size * padPct) / 100);
  const inner = size - pad * 2;
  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${size}px;
    height: ${size}px;
    background: ${bg};
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  img { width: ${inner}px; height: ${inner}px; display: block; }
</style>
</head>
<body><img src="${ICON_DATA}" alt=""/></body>
</html>`;
}

function ogCardHtml(card) {
  const rowsHtml = card.rows
    .map(
      (r) => `
      <div class="win-row">
        <span class="row-label">${r.label}</span>
        <span class="pill pill-${r.tone || 'sky'}">${r.badge}</span>
      </div>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #280f32;
    background: ${card.bg};
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 50px 58px 46px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .lockup {
    height: 40px;
    width: auto;
    display: block;
  }
  .url-chip {
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.95);
    border-radius: 999px;
    padding: 11px 22px;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 17px;
    font-weight: 600;
    color: #280f32;
    box-shadow: 0 12px 28px -14px rgba(93, 33, 130, 0.25);
  }
  .mid {
    display: grid;
    grid-template-columns: 1.08fr 0.92fr;
    gap: 44px;
    align-items: center;
  }
  .copy h1 {
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    font-size: ${card.titleSize || 62}px;
    font-weight: 800;
    line-height: 1.06;
    letter-spacing: -0.035em;
    color: #280f32;
    margin-bottom: 20px;
  }
  .copy .accent {
    display: inline-block;
    background: rgba(255, 255, 255, 0.88);
    padding: 2px 16px 6px;
    border-radius: 16px;
    box-shadow: 0 8px 20px -12px rgba(93, 33, 130, 0.25);
  }
  .copy p {
    font-size: 22px;
    line-height: 1.45;
    font-weight: 500;
    color: #4f355c;
    max-width: 520px;
  }
  .win {
    background: rgba(255, 255, 255, 0.96);
    border-radius: 22px;
    border: 1px solid rgba(255, 255, 255, 0.95);
    box-shadow: 0 28px 60px -18px rgba(89, 28, 128, 0.30), 0 4px 12px rgba(40, 15, 50, 0.06);
    overflow: hidden;
  }
  .win-bar {
    height: 48px;
    padding: 0 18px;
    background: linear-gradient(90deg, #4a1a69 0%, #7d2994 100%);
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #ffffff;
  }
  .dots {
    display: flex;
    gap: 8px;
  }
  .dots i {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    display: block;
  }
  .dots i:nth-child(1) { background: #ff5c8a; }
  .dots i:nth-child(2) { background: #ffc45e; }
  .dots i:nth-child(3) { background: #22d98a; }
  .win-title {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.92);
  }
  .win-tag {
    font-size: 12px;
    font-weight: 700;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.16);
    color: #ffffff;
  }
  .win-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .win-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: #fbf5fa;
    border: 1px solid #ecdff0;
    border-radius: 13px;
    padding: 13px 16px;
  }
  .row-label {
    font-size: 16px;
    font-weight: 700;
    color: #280f32;
  }
  .pill {
    font-size: 13px;
    font-weight: 700;
    padding: 5px 12px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .pill-mint { background: #d6faea; color: #0e6b43; }
  .pill-sky { background: #d5f3ff; color: #0e5c82; }
  .pill-gold { background: #fff0c4; color: #825305; }
  .pill-berry { background: #f8daf4; color: #7e1c73; }
  .pill-coral { background: #ffe0ea; color: #9c1a43; }
  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .foot-chip {
    background: rgba(255, 255, 255, 0.90);
    border: 1px solid rgba(255, 255, 255, 0.95);
    border-radius: 999px;
    padding: 10px 20px;
    font-size: 16px;
    font-weight: 700;
    color: #280f32;
    box-shadow: 0 10px 24px -14px rgba(93, 33, 130, 0.22);
  }
  .foot-domain {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 19px;
    font-weight: 600;
    color: #280f32;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="top">
      <img class="lockup" src="${LOCKUP_DATA}" alt="Sharable"/>
      <div class="url-chip">${card.urlChip}</div>
    </div>

    <div class="mid">
      <div class="copy">
        <h1>${card.titleHtml}</h1>
        <p>${card.subtitle}</p>
      </div>
      <div class="win">
        <div class="win-bar">
          <span class="dots"><i></i><i></i><i></i></span>
          <span class="win-title">${card.winTitle}</span>
          <span class="win-tag">${card.winTag}</span>
        </div>
        <div class="win-body">
          ${rowsHtml}
        </div>
      </div>
    </div>

    <div class="foot">
      <div class="foot-chip">${card.footChip}</div>
      <div class="foot-domain">sharable.work</div>
    </div>
  </div>
</body>
</html>`;
}

const OG_CARDS = [
  {
    file: 'default.png',
    bg: 'linear-gradient(130deg, #ffe7a3 0%, #ffd8cf 48%, #e2dcff 100%)',
    urlChip: 'sharable.work',
    titleHtml: 'Build it.<br/><span class="accent">Share it.</span>',
    titleSize: 68,
    subtitle: 'Governed business apps from reusable building blocks - ready for the web, Slack, and your AI agents.',
    winTitle: 'pipeline.acmeteam.app',
    winTag: 'Live App',
    rows: [
      { label: 'Sales Pipeline & Dashboards', badge: 'Live Salesforce', tone: 'sky' },
      { label: 'Slack Unfurls & Approvals', badge: 'Built in', tone: 'mint' },
      { label: 'Builder & App MCP Servers', badge: 'Claude · ChatGPT', tone: 'berry' },
      { label: 'Zero Token Math', badge: 'Flat Plans', tone: 'gold' },
    ],
    footChip: 'Your work, sharable · Web, Slack & AI',
  },
  {
    file: 'manifesto.png',
    bg: 'linear-gradient(130deg, #ffe7a3 0%, #ffd6d6 50%, #e7d8ff 100%)',
    urlChip: 'sharable.work/manifesto',
    titleHtml: 'The Sharable<br/><span class="accent">Manifesto</span>',
    titleSize: 64,
    subtitle: 'Why we exist, our mission, and the eight beliefs behind apps real teams trust on Monday morning.',
    winTitle: 'MANIFESTO.md',
    winTag: 'Why We Exist',
    rows: [
      { label: 'Building Blocks, Not Mystery Code', badge: 'Maintained', tone: 'berry' },
      { label: 'Guardrails Without Bottlenecks', badge: 'One Data Plane', tone: 'mint' },
      { label: 'Web, Slack, Mobile & Open MCP', badge: 'Unlimited users', tone: 'sky' },
      { label: 'No Token Math · No SSO Tax', badge: 'Zero lock-in', tone: 'gold' },
    ],
    footChip: 'Build it. Share it. · Your work, sharable.',
  },
  {
    file: 'product.png',
    bg: 'linear-gradient(130deg, #ccefff 0%, #ddf6ff 48%, #d8fae9 100%)',
    urlChip: 'sharable.work/product',
    titleHtml: 'Fast, sharp<br/>&amp; <span class="accent">maintained.</span>',
    titleSize: 62,
    subtitle: 'Every app runs on reusable, self-documenting building blocks with View, Edit, and 4-floor Inspect.',
    winTitle: 'Studio · View / Edit / Inspect',
    winTag: 'Auto-Upgraded',
    rows: [
      { label: 'Reusable Building Blocks', badge: 'No mystery code', tone: 'mint' },
      { label: 'Visual Design Mode', badge: 'Direct edits', tone: 'sky' },
      { label: '4-Floor Live Inspect', badge: 'Full lineage', tone: 'berry' },
      { label: 'Surround & Replace', badge: '2-way sync', tone: 'gold' },
    ],
    footChip: 'Automatic polish · Policy-based sharing',
  },
  {
    file: 'platform.png',
    bg: 'linear-gradient(130deg, #eedbff 0%, #d9f1ff 54%, #ffe5cf 100%)',
    urlChip: 'sharable.work/platform',
    titleHtml: 'Open foundations.<br/><span class="accent">Governed</span> by design.',
    titleSize: 48,
    subtitle: 'Fair Source core, Apache-2.0 SDKs & scanner, one Postgres RLS data plane, MCP servers, and $0 internal self-hosting.',
    winTitle: 'github.com/sharablework',
    winTag: '4 Public Repos',
    rows: [
      { label: 'Core Engine & OpenTofu Deploy', badge: 'FSL-1.1-ALv2', tone: 'berry' },
      { label: 'SDKs, CLI, Connectors & Scanner', badge: 'Apache-2.0', tone: 'mint' },
      { label: 'REST, OpenAPI 3.1 & App MCP', badge: 'One RLS Door', tone: 'sky' },
      { label: 'Self-Host & Local Runtime', badge: '$0 · No Phone-Home', tone: 'gold' },
    ],
    footChip: 'Fair Source Core · Apache-2.0 Ecosystem · Zero Lock-In',
  },
  {
    file: 'security.png',
    bg: 'linear-gradient(130deg, #ccf9e4 0%, #d2f7f0 52%, #d4f2ff 100%)',
    urlChip: 'sharable.work/security',
    titleHtml: 'Designed to make<br/><span class="accent">IT smile.</span>',
    titleSize: 58,
    subtitle: 'Guardrails without bottlenecks: SSO, SCIM 2.0, PII masking, 3D Inspect lineage, and Lovable risk scanning.',
    winTitle: 'Workspace Security & Rules',
    winTag: 'IT Approved',
    rows: [
      { label: 'SAML / OIDC SSO & SCIM 2.0', badge: 'Built in', tone: 'mint' },
      { label: 'Workspace PII Masking', badge: 'Auto-enforced', tone: 'sky' },
      { label: '3D Inspect & Audit Trail', badge: 'Every save', tone: 'berry' },
      { label: 'Lovable / Supabase Scanner', badge: 'Apache-2.0', tone: 'coral' },
    ],
    footChip: 'Policy-based sharing · Self-hostable core',
  },
  {
    file: 'integrations.png',
    bg: 'linear-gradient(130deg, #ccefff 0%, #e4f8ff 50%, #ffe8c2 100%)',
    urlChip: 'sharable.work/integrations',
    titleHtml: 'Connect tools<br/><span class="accent">you live in.</span>',
    titleSize: 60,
    subtitle: 'Two-way live sync across Salesforce, Google Sheets, Airtable, Snowflake, Stripe, Shopify, Slack & MCP.',
    winTitle: 'Live Connectors & MCP',
    winTag: '2-Way Sync',
    rows: [
      { label: 'Salesforce & Snowflake', badge: 'Live enterprise', tone: 'sky' },
      { label: 'Sheets, Airtable & REST', badge: 'Instant sync', tone: 'mint' },
      { label: 'Stripe, Shopify & Slack', badge: 'Workflows', tone: 'gold' },
      { label: 'Claude, ChatGPT & Gemini', badge: 'Native MCP', tone: 'berry' },
    ],
    footChip: 'Native connectors · Any HTTPS API · On-prem agent',
  },
  {
    file: 'pricing.png',
    bg: 'linear-gradient(130deg, #ffe8a8 0%, #ffdfba 52%, #ffd7e5 100%)',
    urlChip: 'sharable.work/pricing',
    titleHtml: 'Predictable plans.<br/><span class="accent">Zero token math.</span>',
    titleSize: 56,
    subtitle: 'Flat workspace pricing with unlimited app users on paid tiers, 14-day free trials, and no SSO tax.',
    winTitle: 'Flat Workspace Plans',
    winTag: '14-Day Trial',
    rows: [
      { label: 'Free · 1 builder, 3 apps', badge: '$0 / month', tone: 'sky' },
      { label: 'Pro · 3 builders, unlimited users', badge: '$24 / month', tone: 'mint' },
      { label: 'Business · 15 builders, SSO & SCIM', badge: '$99 / month', tone: 'berry' },
      { label: 'Enterprise · Multi-workspace, VPC', badge: 'From $750/mo', tone: 'gold' },
    ],
    footChip: 'Unlimited app users · Fixed-rate payments, SMS & email',
  },
  {
    file: 'compare.png',
    bg: 'linear-gradient(130deg, #ffe6b8 0%, #ffd8e6 52%, #e6d8ff 100%)',
    urlChip: 'sharable.work/compare',
    titleHtml: 'How Sharable<br/><span class="accent">compares.</span>',
    titleSize: 64,
    subtitle: 'Honest, side-by-side trade-offs against Lovable, Base44, v0, Retool, and Replit for real team apps.',
    winTitle: 'Honest Tool Comparisons',
    winTag: '5 Guides',
    rows: [
      { label: 'Sharable vs. Lovable & Base44', badge: 'Blocks vs. code', tone: 'coral' },
      { label: 'Sharable vs. v0 & Replit', badge: 'No repo upkeep', tone: 'sky' },
      { label: 'Sharable vs. Retool', badge: 'No viewer tax', tone: 'berry' },
      { label: 'Pricing & Governance', badge: 'Zero token math', tone: 'mint' },
    ],
    footChip: 'Built for week six, not just the demo',
  },
  {
    file: 'compare-lovable.png',
    bg: 'linear-gradient(130deg, #ffd8e4 0%, #ffe6c4 52%, #e6ddff 100%)',
    urlChip: 'sharable.work/compare/lovable',
    titleHtml: 'Sharable vs.<br/><span class="accent">Lovable</span>',
    titleSize: 64,
    subtitle: 'Lovable builds demos fast and hands you the code. Sharable builds governed apps your team runs every week.',
    winTitle: 'Sharable vs. Lovable',
    winTag: 'Comparison',
    rows: [
      { label: 'Architecture', badge: 'Maintained blocks', tone: 'mint' },
      { label: 'Roles & PII Rules', badge: 'Platform-enforced', tone: 'sky' },
      { label: 'Slack & AI Agents', badge: 'Native + MCP', tone: 'berry' },
      { label: 'Cost Model', badge: 'Zero token math', tone: 'gold' },
    ],
    footChip: 'Lovable builds demos · Sharable builds Monday morning',
  },
  {
    file: 'compare-base44.png',
    bg: 'linear-gradient(130deg, #ccefff 0%, #e0f5ff 50%, #f1dcff 100%)',
    urlChip: 'sharable.work/compare/base44',
    titleHtml: 'Sharable vs.<br/><span class="accent">Base44</span>',
    titleSize: 64,
    subtitle: 'Work on the live Salesforce, Sheets, and Airtable data your team already has - at flat rates with zero credit meters.',
    winTitle: 'Sharable vs. Base44',
    winTag: 'Comparison',
    rows: [
      { label: 'Business Data', badge: '2-way live sync', tone: 'sky' },
      { label: 'Distribution', badge: 'Web, Slack & MCP', tone: 'mint' },
      { label: 'Billing Model', badge: 'No credit meters', tone: 'gold' },
      { label: 'IT Governance', badge: 'SSO, SCIM & YAML', tone: 'berry' },
    ],
    footChip: 'Your existing tools and data · Fixed workspace plans',
  },
  {
    file: 'compare-v0.png',
    bg: 'linear-gradient(130deg, #ffe8a8 0%, #ffebd6 50%, #dceeff 100%)',
    urlChip: 'sharable.work/compare/v0',
    titleHtml: 'Sharable vs.<br/><span class="accent">v0</span>',
    titleSize: 66,
    subtitle: 'v0 writes Next.js code for developers on Vercel. Sharable assembles governed business apps for everyone else.',
    winTitle: 'Sharable vs. v0',
    winTag: 'Comparison',
    rows: [
      { label: 'Target Builder', badge: 'Business + Ops', tone: 'gold' },
      { label: 'Maintenance', badge: 'No Next.js repo', tone: 'mint' },
      { label: 'Permissions & Rules', badge: 'Built-in RLS', tone: 'sky' },
      { label: 'Billing Model', badge: 'Zero token math', tone: 'berry' },
    ],
    footChip: 'No repo to maintain · Enforced roles & Slack unfurls',
  },
  {
    file: 'compare-retool.png',
    bg: 'linear-gradient(130deg, #eedbff 0%, #ffe1ee 50%, #fff0cc 100%)',
    urlChip: 'sharable.work/compare/retool',
    titleHtml: 'Sharable vs.<br/><span class="accent">Retool</span>',
    titleSize: 64,
    subtitle: 'Reusable building blocks a business team runs itself - with unlimited app users instead of per-viewer seat taxes.',
    winTitle: 'Sharable vs. Retool',
    winTag: 'Comparison',
    rows: [
      { label: 'Who Builds & Runs It', badge: 'Ops + Business', tone: 'berry' },
      { label: 'Viewer Pricing', badge: 'Unlimited users', tone: 'mint' },
      { label: 'Sharing Surfaces', badge: 'Web, Slack & MCP', tone: 'sky' },
      { label: 'IT Trust', badge: 'YAML & 4-floor Inspect', tone: 'gold' },
    ],
    footChip: 'No per-viewer tax · Built for business teams & IT',
  },
  {
    file: 'compare-replit.png',
    bg: 'linear-gradient(130deg, #ccf9e4 0%, #dcf4ff 52%, #ffe2ee 100%)',
    urlChip: 'sharable.work/compare/replit',
    titleHtml: 'Sharable vs.<br/><span class="accent">Replit</span>',
    titleSize: 64,
    subtitle: 'Governed business apps with platform-enforced roles and fixed pricing vs. raw codebases and usage-based billing.',
    winTitle: 'Sharable vs. Replit',
    winTag: 'Comparison',
    rows: [
      { label: 'Output', badge: 'Governed blocks', tone: 'mint' },
      { label: 'Access Control', badge: 'Roles & PII masks', tone: 'sky' },
      { label: 'Workplace Channels', badge: 'Slack & App MCP', tone: 'berry' },
      { label: 'Predictable Cost', badge: 'Flat monthly plan', tone: 'gold' },
    ],
    footChip: 'No codebase to babysit · Predictable flat pricing',
  },
  {
    file: 'docs.png',
    bg: 'linear-gradient(130deg, #fff1c2 0%, #ffe0d8 52%, #e0ebff 100%)',
    urlChip: 'sharable.work/docs',
    titleHtml: 'Sharable<br/><span class="accent">Documentation</span>',
    titleSize: 60,
    subtitle: 'Nine plain-English learning guides, a complete Feature Reference, and full REST, MCP, YAML & SDK API specs.',
    winTitle: 'sharable.work/docs',
    winTag: 'Docs & API',
    rows: [
      { label: '9 Step-by-Step Guides', badge: 'Non-technical', tone: 'mint' },
      { label: 'Feature Reference', badge: 'Every block', tone: 'sky' },
      { label: 'REST, Admin & MCP APIs', badge: 'Developers', tone: 'berry' },
      { label: 'llms.txt & llms-full.txt', badge: 'AI-ready', tone: 'gold' },
    ],
    footChip: 'CC BY-SA 4.0 Documentation · Open standards',
  },
];

fs.mkdirSync(OG_DIR, { recursive: true });
fs.mkdirSync(IMAGES_DIR, { recursive: true });

// 1. Render favicons & app icons
console.log('Rendering favicons and app icons...');
const icoSizes = [16, 32, 48];
const icoFrames = icoSizes.map((size) => {
  const tmpPng = path.join(TMP, `ico-${size}.png`);
  renderHtmlToPng(iconHtml(size, 'transparent', 4), tmpPng, size, size, true);
  return { size, buf: fs.readFileSync(tmpPng) };
});
fs.writeFileSync(path.join(ROOT, 'favicon.ico'), buildIco(icoFrames));

renderHtmlToPng(iconHtml(48, 'transparent', 6), path.join(IMAGES_DIR, 'favicon-48.png'), 48, 48, true);
renderHtmlToPng(iconHtml(96, 'transparent', 6), path.join(IMAGES_DIR, 'favicon-96.png'), 96, 96, true);
renderHtmlToPng(iconHtml(180, '#fffbf8', 14), path.join(IMAGES_DIR, 'apple-touch-icon.png'), 180, 180, false);
renderHtmlToPng(iconHtml(192, 'transparent', 8), path.join(IMAGES_DIR, 'icon-192.png'), 192, 192, true);
renderHtmlToPng(iconHtml(512, '#fffbf8', 12), path.join(IMAGES_DIR, 'icon-512.png'), 512, 512, false);

// 2. Render OG social preview cards
console.log(`Rendering ${OG_CARDS.length} OG social cards (1200x630)...`);
for (const card of OG_CARDS) {
  const out = path.join(OG_DIR, card.file);
  renderHtmlToPng(ogCardHtml(card), out, 1200, 630, false);
  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log(`  og/${card.file} (${kb} KB)`);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log('Done.');

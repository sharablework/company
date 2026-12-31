#!/usr/bin/env node
/**
 * Zero-dependency Node site build for sharable.work (AWS Amplify Hosting & local).
 *
 * - Stamps shared partials (partials/*.html), telemetry config, and generated @meta + JSON-LD (partials/pages.json) into every page
 * - Regenerates sitemap.xml, nav.json, and llms-full.txt
 * - Validates pages.json <-> disk agreement, OG images, H1 uniqueness, internal links, llms.txt links, and no-em-dash policy
 * - With `--out dist`, emits a clean static deploy directory (with `<slug>.html` clean-URL siblings,
 *   404.html, .well-known/, and preview-branch `robots.txt` protection) ready for Amplify's `Output directory: dist`.
 *
 * Usage:
 *   node release-kit/build.mjs                # stamp repo files + validate
 *   node release-kit/build.mjs --out dist     # stamp + assemble clean deploy output in dist/
 *   node release-kit/build.mjs --check        # exit 1 if any tracked file would change
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PARTIALS = path.join(ROOT, 'partials');
const PAGES_JSON = path.join(PARTIALS, 'pages.json');
const TELEMETRY_JSON = path.join(PARTIALS, 'telemetry-config.json');
const BASE = 'https://sharable.work';
const SITE_NAME = 'Sharable';
const TWITTER_HANDLE = '@sharablework';
const ORG_ID = `${BASE}/#organization`;
const WEBSITE_ID = `${BASE}/#website`;
const APP_ID = `${BASE}/#software`;

const SKIP_DIRS = new Set([
  '.git',
  '.claude',
  '.openchamber',
  '.well-known',
  'release-kit',
  'partials',
  'images',
  'css',
  'js',
  'og',
  'dist',
  'node_modules',
  'Claude outputs',
  'LICENSES',
]);

const PUBLIC_DIRS = ['css', 'js', 'images', 'og', '.well-known'];
const PUBLIC_ROOT_FILES = [
  'index.html',
  '404.html',
  'favicon.svg',
  'favicon.ico',
  'site.webmanifest',
  'robots.txt',
  'sitemap.xml',
  'llms.txt',
  'llms-full.txt',
  'nav.json',
];

const SEGMENT_LABELS = {
  manifesto: 'Manifesto',
  product: 'Product',
  platform: 'Platform & Developers',
  security: 'Security & IT',
  integrations: 'Integrations',
  slack: 'Slack',
  pricing: 'Pricing',
  compare: 'Works With & Compare',
  lovable: 'Sharable + Lovable',
  base44: 'Sharable vs. Base44',
  v0: 'Sharable + v0',
  retool: 'Sharable vs. Retool',
  replit: 'Sharable + Replit',
  calculator: '12-Month TCO Calculator',
  docs: 'Documentation',
  guides: 'Guides',
  prompts: 'Prompt Vocabulary',
  reference: 'Feature Reference',
  api: 'API & Developer Reference',
  'getting-started': '01. Getting Started',
  'design-mode': '02. Shaping Your App in Design Mode',
  'data-and-rules': '03. Organizing Data, Formulas & Rules',
  'dashboards-and-forms': '04. Dashboards, Forms & Public Pages',
  'sharing-and-roles': '05. Sharing, Roles & Team Access',
  'ai-and-mcp': '06. Working with AI Assistants (MCP)',
  'connections-and-flows': '07. Connected Systems & Data Flows',
  'library-and-reuse': '08. Shared Building Blocks & Scaling',
  'governance-and-inspect': '09. Governance, 3D Inspect & Enterprise Setup',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  support: 'Support',
};

function escAttr(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#x27;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escText(s) {
  return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function decodeEntities(s) {
  return String(s)
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('&rsquo;', "'")
    .replaceAll('&lsquo;', "'")
    .replaceAll('&rdquo;', '"')
    .replaceAll('&ldquo;', '"')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&middot;', ' · ')
    .replaceAll('&rarr;', '->')
    .replaceAll('&uarr;', '^')
    .replaceAll('&check;', '[ok]')
    .replaceAll('&times;', 'x')
    .replaceAll('&hellip;', '...')
    .replaceAll('&copy;', '(c)')
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/\u2014/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findPages(dir = ROOT, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (dir === ROOT && SKIP_DIRS.has(entry.name)) continue;
      findPages(full, out);
    } else if (entry.name === 'index.html') {
      out.push(full);
    }
  }
  return out.sort();
}

function pathOf(file) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  return '/' + path.posix.dirname(rel);
}

function urlOf(p) {
  return BASE + (p === '/' ? '/' : p);
}

function loadPartial(name) {
  return fs.readFileSync(path.join(PARTIALS, `${name}.html`), 'utf8').replace(/\n+$/, '');
}

function loadTelemetryConfigScript() {
  if (!fs.existsSync(TELEMETRY_JSON)) return '<script>window.SHARABLE_TELEMETRY={};</script>';
  const cfg = JSON.parse(fs.readFileSync(TELEMETRY_JSON, 'utf8'));
  return `<script>window.SHARABLE_TELEMETRY=${JSON.stringify(cfg)};</script>`;
}

function stampRegion(html, name, content) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<!-- @${escaped} -->[\\s\\S]*?<!-- /@${escaped} -->`);
  if (!re.test(html)) return [html, false];
  const block = `<!-- @${name} -->\n${content}\n<!-- /@${name} -->`;
  return [html.replace(re, () => block), true];
}

function applyAriaCurrent(fragment, pagePath) {
  if (pagePath === '/' || pagePath === '/404') return fragment;
  return fragment.replace(/<a href="([^"]+)">/g, (m, href) =>
    href === pagePath || (href !== '/' && pagePath.startsWith(href + '/'))
      ? `<a href="${href}" aria-current="page">`
      : m,
  );
}

function extractVisibleFaqs(html) {
  const stripMatch = html.match(/<div class="confidence-strip">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/);
  if (!stripMatch) return [];
  const faqs = [];
  for (const m of stripMatch[1].matchAll(/<div class="conf-item">([\s\S]*?)<\/div>/g)) {
    const item = m[1];
    const qMatch = item.match(/<strong>([\s\S]*?)<\/strong>/);
    const aMatches = [...item.matchAll(/<span>([\s\S]*?)<\/span>/g)];
    if (!qMatch || !aMatches.length) continue;
    const question = decodeEntities(qMatch[1].replace(/<[^>]+>/g, ''));
    const answer = decodeEntities(aMatches[aMatches.length - 1][1].replace(/<[^>]+>/g, ''));
    if (question && answer) {
      faqs.push({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      });
    }
  }
  return faqs;
}

function buildJsonLd(rec, html, pages) {
  const url = urlOf(rec.path);
  const imgUrl = rec.image ? (rec.image.startsWith('http') ? rec.image : BASE + rec.image) : `${BASE}/og/default.png`;
  const graph = [];

  const orgRef = { '@id': ORG_ID };
  const siteRef = { '@id': WEBSITE_ID };

  if (rec.path === '/') {
    graph.push({
      '@type': 'Organization',
      '@id': ORG_ID,
      name: SITE_NAME,
      alternateName: ['Shareable', 'sharable.work', 'shareable.work'],
      url: `${BASE}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE}/images/icon-512.png`,
        width: 512,
        height: 512,
      },
      slogan: 'Your work, sharable.',
      description:
        'The governed enterprise backend and data plane for AI-built apps (Lovable, v0, Bolt, Cursor, Claude Code) - with reusable zero-code blocks, native Slack Work Objects, and MCP built in.',
      sameAs: [
        'https://github.com/sharablework',
        'https://github.com/sharablework/platform',
        'https://github.com/sharablework/scanner',
        'https://github.com/sharablework/connectors',
        'https://x.com/sharablework',
      ],
    });
    graph.push({
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: SITE_NAME,
      alternateName: ['Shareable', 'sharable.work'],
      url: `${BASE}/`,
      publisher: orgRef,
      inLanguage: 'en-US',
    });
  }

  const webPage = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: rec.title,
    description: rec.description,
    inLanguage: 'en-US',
    isPartOf: siteRef,
    primaryImageOfPage: { '@type': 'ImageObject', url: imgUrl, width: 1200, height: 630 },
  };
  if (rec.lastmod) webPage.dateModified = rec.lastmod;
  graph.push(webPage);

  if (rec.path === '/' || rec.path === '/pricing' || rec.path === '/product') {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': APP_ID,
      name: SITE_NAME,
      alternateName: 'Shareable',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'Low-Code Business App Platform',
      operatingSystem: 'Web, Slack, MCP',
      url: `${BASE}/`,
      image: `${BASE}/og/default.png`,
      publisher: orgRef,
      description:
        'The enterprise layer for Lovable, v0, Bolt, Replit, and Cursor apps. Keep your custom frontend and offload SSO, Postgres RLS, PII masking, Salesforce/Snowflake sync, Slack Work Objects, and MCP via @sharablework/client and OAuth 2.1 PKCE - or build on zero-code blocks directly.',
      featureList: [
        'One governed Postgres RLS data plane for Lovable, v0, Bolt, Replit, Cursor, Claude Code, and built-in blocks',
        'Apache-2.0 @sharablework/client browser SDK, OAuth 2.1 PKCE, per-app CORS, and OpenAPI 3.1.0 typegen',
        'Connect existing Supabase tables in-place with zero data migration',
        'Two-way live sync with Salesforce, Google Sheets, Airtable, Snowflake, Stripe, and Shopify',
        'Native Slack Work Object unfurls, interactive approvals, and Slack Lists',
        'Builder MCP and per-app App MCP servers with OAuth 2.1, Human Confirmation Proposals, and prompt-injection protection',
        'Built-in SAML/OIDC SSO, SCIM 2.0, automatic PII masking, 4-floor 3D Inspect, and Fair Source $0 internal self-hosting',
      ],
      offers: [
        {
          '@type': 'Offer',
          name: 'Free',
          price: '0',
          priceCurrency: 'USD',
          description: '1 builder, up to 5 users, up to 3 apps, 1 connector, BYO-LLM via MCP.',
          url: `${BASE}/pricing`,
        },
        {
          '@type': 'Offer',
          name: 'Pro (Annual)',
          price: '24',
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '24',
            priceCurrency: 'USD',
            billingDuration: 'P1M',
          },
          description: '3 builders, unlimited app users, unlimited apps, custom domains, 14-day free trial.',
          url: `${BASE}/pricing`,
        },
        {
          '@type': 'Offer',
          name: 'Business (Annual)',
          price: '99',
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '99',
            priceCurrency: 'USD',
            billingDuration: 'P1M',
          },
          description: '15 builders, unlimited app users, SAML/OIDC SSO & SCIM 2.0 built in, Salesforce & Snowflake, 14-day free trial.',
          url: `${BASE}/pricing`,
        },
      ],
    });
  }

  // Breadcrumbs for every subpage
  if (rec.path !== '/') {
    const segs = rec.path.slice(1).split('/');
    const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` }];
    let acc = '';
    for (let i = 0; i < segs.length; i++) {
      acc += '/' + segs[i];
      items.push({
        '@type': 'ListItem',
        position: i + 2,
        name: SEGMENT_LABELS[segs[i]] || segs[i],
        item: urlOf(acc),
      });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: items,
    });
  }

  // TechArticle schema for comparisons & docs pages
  if (
    (rec.path.startsWith('/compare/') && rec.path !== '/compare') ||
    rec.path.startsWith('/docs/guides/') ||
    rec.path === '/docs/prompts' ||
    rec.path === '/docs/reference' ||
    rec.path === '/docs/api'
  ) {
    graph.push({
      '@type': 'TechArticle',
      '@id': `${url}#article`,
      headline: rec.og_title || rec.title,
      description: rec.description,
      url,
      image: imgUrl,
      dateModified: rec.lastmod || '2026-12-21',
      inLanguage: 'en-US',
      author: { '@type': 'Organization', name: SITE_NAME, url: `${BASE}/` },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${BASE}/`,
        logo: { '@type': 'ImageObject', url: `${BASE}/images/icon-512.png`, width: 512, height: 512 },
      },
      mainEntityOfPage: { '@id': `${url}#webpage` },
    });
  }

  // ItemList schema on /docs/guides
  if (rec.path === '/docs/guides') {
    const guides = pages.filter((p) => p.path.startsWith('/docs/guides/'));
    graph.push({
      '@type': 'ItemList',
      name: 'Sharable Learning Path & Guides',
      numberOfItems: guides.length,
      itemListElement: guides.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: g.title,
        url: urlOf(g.path),
      })),
    });
  }

  // FAQPage schema extracted strictly from visible on-page Q&As
  if (rec.path === '/' || rec.path === '/pricing' || rec.path === '/integrations/slack') {
    const faqs = extractVisibleFaqs(html);
    if (faqs.length) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faqs,
      });
    }
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function metaBlock(rec, html, pages) {
  const url = urlOf(rec.path);
  const title = rec.title;
  const desc = rec.description;
  const ogTitle = rec.og_title || title;
  const ogDesc = rec.og_description || desc;
  const ogType = rec.og_type || 'website';
  const imgAlt = rec.image_alt || ogTitle;
  const lines = [
    `<title>${escText(title)}</title>`,
    `<link rel="canonical" href="${url}"/>`,
    `<meta name="description" content="${escAttr(desc)}"/>`,
    rec.noindex
      ? '<meta name="robots" content="noindex, follow"/>'
      : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/>',
    '<meta property="og:locale" content="en_US"/>',
    `<meta property="og:site_name" content="${SITE_NAME}"/>`,
    `<meta property="og:type" content="${ogType}"/>`,
    `<meta property="og:url" content="${url}"/>`,
    `<meta property="og:title" content="${escAttr(ogTitle)}"/>`,
    `<meta property="og:description" content="${escAttr(ogDesc)}"/>`,
  ];
  if (rec.image) {
    const imgUrl = rec.image.startsWith('http') ? rec.image : BASE + rec.image;
    lines.push(
      `<meta property="og:image" content="${imgUrl}"/>`,
      `<meta property="og:image:secure_url" content="${imgUrl}"/>`,
      '<meta property="og:image:type" content="image/png"/>',
      '<meta property="og:image:width" content="1200"/>',
      '<meta property="og:image:height" content="630"/>',
      `<meta property="og:image:alt" content="${escAttr(imgAlt)}"/>`,
    );
  }
  lines.push(
    '<meta name="twitter:card" content="summary_large_image"/>',
    `<meta name="twitter:site" content="${TWITTER_HANDLE}"/>`,
    `<meta name="twitter:title" content="${escAttr(ogTitle)}"/>`,
    `<meta name="twitter:description" content="${escAttr(ogDesc)}"/>`,
  );
  if (rec.image) {
    const imgUrl = rec.image.startsWith('http') ? rec.image : BASE + rec.image;
    lines.push(
      `<meta name="twitter:image" content="${imgUrl}"/>`,
      `<meta name="twitter:image:alt" content="${escAttr(imgAlt)}"/>`,
    );
  }
  if (!rec.noindex) {
    lines.push(`<script type="application/ld+json">${buildJsonLd(rec, html, pages)}</script>`);
  }
  return lines.join('\n');
}

function assetHash(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

function versionAssets(html) {
  const cssV = assetHash('css/site.css');
  const jsV = assetHash('js/site.js');
  let out = html
    .replace(/(href="\/css\/site\.css)(?:\?v=[a-f0-9]+)?(")/g, `$1?v=${cssV}$2`)
    .replace(/(src="\/js\/site\.js)(?:\?v=[a-f0-9]+)?(")/g, `$1?v=${jsV}$2`);
  if (fs.existsSync(path.join(ROOT, 'js/telemetry.js'))) {
    const telV = assetHash('js/telemetry.js');
    out = out.replace(/(src="\/js\/telemetry\.js)(?:\?v=[a-f0-9]+)?(")/g, `$1?v=${telV}$2`);
  }
  if (fs.existsSync(path.join(ROOT, 'css/docs.css'))) {
    const docsCssV = assetHash('css/docs.css');
    out = out.replace(/(href="\/css\/docs\.css)(?:\?v=[a-f0-9]+)?(")/g, `$1?v=${docsCssV}$2`);
  }
  if (fs.existsSync(path.join(ROOT, 'js/docs.js'))) {
    const docsJsV = assetHash('js/docs.js');
    out = out.replace(/(src="\/js\/docs\.js)(?:\?v=[a-f0-9]+)?(")/g, `$1?v=${docsJsV}$2`);
  }
  return out;
}

function stampCommonPartials(html, pagePath) {
  const warnings = [];
  let next = html;
  let ok;
  for (const name of ['head-start', 'head-common']) {
    let frag = loadPartial(name);
    if (name === 'head-common') {
      [frag] = stampRegion(frag, 'telemetry-config', loadTelemetryConfigScript());
    }
    [next, ok] = stampRegion(next, `partial:${name}`, frag);
    if (!ok) warnings.push(`${pagePath}: missing region partial:${name}`);
  }
  for (const name of ['header', 'footer']) {
    [next, ok] = stampRegion(next, `partial:${name}`, applyAriaCurrent(loadPartial(name), pagePath));
    if (!ok) warnings.push(`${pagePath}: missing region partial:${name}`);
  }
  next = versionAssets(next);
  return [next, warnings];
}

function stampPage(html, rec, pages) {
  let [next, warnings] = stampCommonPartials(html, rec.path);
  let ok;
  [next, ok] = stampRegion(next, 'meta', metaBlock(rec, next, pages));
  if (!ok) warnings.push(`${rec.path}: missing region meta`);
  return [next, warnings];
}

function buildSitemap(pages) {
  const entries = pages
    .filter((p) => p.sitemap)
    .sort((a, b) => Number(a.path !== '/') - Number(b.path !== '/') || a.path.localeCompare(b.path));
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const p of entries) {
    const loc = urlOf(p.path);
    lines.push(p.lastmod ? `  <url><loc>${loc}</loc><lastmod>${p.lastmod}</lastmod></url>` : `  <url><loc>${loc}</loc></url>`);
  }
  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

function buildNavJson() {
  const header = loadPartial('header');
  const navMatch = header.match(/<nav class="nav-links"[^>]*>([\s\S]*?)<\/nav>/);
  const items = [];
  if (navMatch) {
    for (const m of navMatch[1].matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)) {
      const href = m[1].startsWith('http') ? m[1] : BASE + m[1];
      items.push({ label: m[2].trim(), href });
    }
  }
  return JSON.stringify({ site: BASE, app: 'https://app.sharable.work', nav: items }, null, 2) + '\n';
}

function htmlMainToMarkdown(html) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!mainMatch) return '';
  let src = mainMatch[1];
  // Strip decorative SVGs, scripts, styles, forms, interactive replay buttons
  src = src
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<button[\s\S]*?<\/button>/gi, '');

  // Convert structured blocks to clean Markdown lines
  src = src
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n### $1\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n#### $1\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n##### $1\n')
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n**$1**\n')
    .replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_m, row) => {
      const cells = [...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) =>
        decodeEntities(c[1].replace(/<[^>]+>/g, ' ')),
      );
      return cells.length ? `\n| ${cells.join(' | ')} |` : '';
    })
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
    .replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_m, code) => {
      return `\n\`\`\`\n${decodeEntities(code.replace(/<[^>]+>/g, ''))}\n\`\`\`\n`;
    })
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '\n$1\n')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  const lines = src
    .split('\n')
    .map((l) => decodeEntities(l))
    .filter((l) => l && l !== 'Open in app' && l !== 'Publish' && l !== 'Ask for a change...');

  // Collapse duplicate consecutive lines
  const out = [];
  for (const line of lines) {
    if (out[out.length - 1] !== line) out.push(line);
  }
  return out.join('\n');
}

function buildLlmsFull(pages) {
  const header = [
    '# Sharable - Full Documentation & Site Digest',
    '',
    '> Machine-readable Markdown digest of https://sharable.work generated automatically from all canonical pages.',
    '> Compact index: https://sharable.work/llms.txt',
    '',
  ];
  const sections = [];
  for (const rec of pages) {
    if (!rec.sitemap || rec.noindex) continue;
    const file = rec.path === '/' ? path.join(ROOT, 'index.html') : path.join(ROOT, rec.path.slice(1), 'index.html');
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    const md = htmlMainToMarkdown(html);
    sections.push(
      `## ${rec.title}\n\nURL: ${urlOf(rec.path)}\nSummary: ${rec.description}\n\n${md}`,
    );
  }
  return header.join('\n') + sections.join('\n\n---\n\n') + '\n';
}

function validate(pages, files) {
  const problems = [];
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const onDisk = new Set(files.map(pathOf));
  const idsByPath = new Map();

  for (const p of byPath.keys()) {
    if (!onDisk.has(p)) problems.push(`pages.json lists ${p} but index.html does not exist on disk`);
  }
  for (const p of onDisk) {
    if (!byPath.has(p)) problems.push(`${p} exists on disk but is missing from partials/pages.json`);
  }

  for (const file of files) {
    const p = pathOf(file);
    const html = fs.readFileSync(file, 'utf8');
    idsByPath.set(p, new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])));
  }

  for (const rec of pages) {
    if (!rec.title) problems.push(`${rec.path}: empty title`);
    if (!rec.description) problems.push(`${rec.path}: empty description`);
    if (!rec.noindex && !rec.image) problems.push(`${rec.path}: missing og image in partials/pages.json`);
    if (rec.image?.startsWith('/') && !fs.existsSync(path.join(ROOT, rec.image.slice(1)))) {
      problems.push(`${rec.path}: og image ${rec.image} not found on disk`);
    }
  }

  for (const file of files) {
    const p = pathOf(file);
    const html = fs.readFileSync(file, 'utf8');
    const mainMatch = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/);
    const scope = mainMatch ? mainMatch[0] : html;
    const h1Count = [...scope.matchAll(/<h1\b/g)].length;
    if (h1Count !== 1) problems.push(`${p}: expected exactly 1 <h1> in <main>, found ${h1Count}`);

    for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
      const href = m[1];
      if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
      if (href.startsWith('/')) {
        const [rawPath, hash] = href.split('#');
        const clean = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '');
        if (!byPath.has(clean) && !fs.existsSync(path.join(ROOT, clean.slice(1)))) {
          problems.push(`${p}: broken internal link ${href}`);
        } else if (hash && idsByPath.has(clean) && !idsByPath.get(clean).has(hash)) {
          problems.push(`${p}: broken anchor ${href} (id #${hash} not found on ${clean})`);
        }
      } else if (href.startsWith('#')) {
        const hash = href.slice(1);
        if (hash && !idsByPath.get(p).has(hash)) {
          problems.push(`${p}: broken local anchor ${href}`);
        }
      }
    }
  }

  const llmsFile = path.join(ROOT, 'llms.txt');
  if (fs.existsSync(llmsFile)) {
    const text = fs.readFileSync(llmsFile, 'utf8');
    for (const m of text.matchAll(/https:\/\/sharable\.work(\/[^)\s]*)/g)) {
      const p = m[1].replace(/\/+$/, '') || '/';
      if (!byPath.has(p) && !fs.existsSync(path.join(ROOT, p.slice(1)))) {
        problems.push(`llms.txt links to ${p} but no such page or file exists`);
      }
    }
  }

  const emDashRe = /—|&mdash;|&#8212;|&#x2014;/;
  const dashTargets = [
    ...files,
    PAGES_JSON,
    ...fs.readdirSync(PARTIALS).filter((f) => f.endsWith('.html')).map((f) => path.join(PARTIALS, f)),
  ];
  const notFoundFile = path.join(ROOT, '404.html');
  if (fs.existsSync(notFoundFile)) dashTargets.push(notFoundFile);
  if (fs.existsSync(llmsFile)) dashTargets.push(llmsFile);
  const llmsFullFile = path.join(ROOT, 'llms-full.txt');
  if (fs.existsSync(llmsFullFile)) dashTargets.push(llmsFullFile);

  for (const f of dashTargets) {
    const content = fs.readFileSync(f, 'utf8');
    if (emDashRe.test(content)) {
      problems.push(`${path.relative(ROOT, f)}: contains an em dash (use a normal dash " - " instead)`);
    }
  }
  return problems;
}

function assembleOutDir(outDir, files) {
  const target = path.resolve(ROOT, outDir);
  fs.rmSync(target, { recursive: true, force: true });
  fs.mkdirSync(target, { recursive: true });

  for (const rel of PUBLIC_ROOT_FILES) {
    const src = path.join(ROOT, rel);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(target, rel));
  }
  // Copy any 32-hex IndexNow verification key file in repo root (e.g., <32hex>.txt)
  for (const entry of fs.readdirSync(ROOT)) {
    if (/^[a-f0-9]{32}\.txt$/.test(entry)) {
      fs.copyFileSync(path.join(ROOT, entry), path.join(target, entry));
    }
  }
  for (const dir of PUBLIC_DIRS) {
    const src = path.join(ROOT, dir);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(target, dir), { recursive: true });
  }
  for (const file of files) {
    const rel = path.relative(ROOT, file);
    if (rel === 'index.html') continue;
    const dst = path.join(target, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(file, dst);
    // Clean URL sibling: <slug>/index.html -> <slug>.html
    const slugHtml = path.join(target, `${path.dirname(rel)}.html`);
    fs.copyFileSync(file, slugHtml);
  }

  // Keep Amplify preview environments out of search indexes.
  const branch = process.env.AWS_BRANCH || process.env.AMPLIFY_BRANCH || '';
  const envName = process.env.AMPLIFY_ENVIRONMENT || '';
  const isPreview =
    (branch && branch !== 'main' && branch !== 'production') ||
    (envName && envName !== 'production');
  if (isPreview) {
    fs.writeFileSync(path.join(target, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  }
}

// ---- CLI
const args = process.argv.slice(2);
const check = args.includes('--check');
const outIdx = args.indexOf('--out');
const outDir = outIdx !== -1 ? args[outIdx + 1] : null;

const pages = JSON.parse(fs.readFileSync(PAGES_JSON, 'utf8'));
const byPath = new Map(pages.map((p) => [p.path, p]));
const files = findPages();

const changed = [];
const warnings = [];
for (const file of files) {
  const p = pathOf(file);
  const rec = byPath.get(p);
  if (!rec) continue;
  const old = fs.readFileSync(file, 'utf8');
  const [next, warns] = stampPage(old, rec, pages);
  warnings.push(...warns);
  if (next !== old) {
    changed.push(p);
    if (!check) fs.writeFileSync(file, next, 'utf8');
  }
}

// Also stamp 404.html partials if present
const notFoundPath = path.join(ROOT, '404.html');
if (fs.existsSync(notFoundPath)) {
  const old404 = fs.readFileSync(notFoundPath, 'utf8');
  const [next404, warns404] = stampCommonPartials(old404, '/404');
  warnings.push(...warns404);
  if (next404 !== old404) {
    changed.push('/404.html');
    if (!check) fs.writeFileSync(notFoundPath, next404, 'utf8');
  }
}

const sitemap = buildSitemap(pages);
const sitemapFile = path.join(ROOT, 'sitemap.xml');
const sitemapChanged = !fs.existsSync(sitemapFile) || fs.readFileSync(sitemapFile, 'utf8') !== sitemap;
if (sitemapChanged && !check) fs.writeFileSync(sitemapFile, sitemap, 'utf8');

const navJson = buildNavJson();
const navFile = path.join(ROOT, 'nav.json');
const navChanged = !fs.existsSync(navFile) || fs.readFileSync(navFile, 'utf8') !== navJson;
if (navChanged && !check) fs.writeFileSync(navFile, navJson, 'utf8');

const llmsFull = buildLlmsFull(pages);
const llmsFullFile = path.join(ROOT, 'llms-full.txt');
const llmsFullChanged = !fs.existsSync(llmsFullFile) || fs.readFileSync(llmsFullFile, 'utf8') !== llmsFull;
if (llmsFullChanged && !check) fs.writeFileSync(llmsFullFile, llmsFull, 'utf8');

const problems = validate(pages, files);
for (const w of warnings) console.warn(`WARNING: ${w}`);
for (const p of problems) console.error(`PROBLEM: ${p}`);

if (check) {
  if (changed.length || sitemapChanged || navChanged || llmsFullChanged || problems.length) {
    for (const p of changed) console.error(`would restamp: ${p}`);
    if (sitemapChanged) console.error('would regenerate: sitemap.xml');
    if (navChanged) console.error('would regenerate: nav.json');
    if (llmsFullChanged) console.error('would regenerate: llms-full.txt');
    process.exit(1);
  }
  console.log(`ok (${pages.length} pages canonical)`);
  process.exit(0);
}

if (problems.length) process.exit(1);

if (outDir) {
  assembleOutDir(outDir, files);
  console.log(`built ${pages.length} pages into ${outDir}/ (${changed.length} updated)`);
} else {
  console.log(`built ${pages.length} pages (${changed.length} updated)`);
}

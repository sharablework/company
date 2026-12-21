#!/usr/bin/env node
/**
 * Zero-dependency Node site build for sharable.work (AWS Amplify Gen 3 & local).
 *
 * - Stamps shared partials (partials/*.html) and generated @meta (partials/pages.json) into every page
 * - Regenerates sitemap.xml and nav.json
 * - Validates pages.json <-> disk agreement and llms.txt links
 * - With `--out dist`, emits a clean static deploy directory (with `<slug>.html` clean-URL siblings
 *   and preview-branch `robots.txt` protection) ready for Amplify's `Output directory: dist`.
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
const BASE = 'https://sharable.work';
const SITE_NAME = 'Sharable';

const SKIP_DIRS = new Set([
  '.git',
  '.claude',
  'release-kit',
  'partials',
  'images',
  'css',
  'js',
  'og',
  'dist',
  'node_modules',
]);

const PUBLIC_DIRS = ['css', 'js', 'images', 'og'];
const PUBLIC_ROOT_FILES = ['index.html', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'llms.txt', 'nav.json'];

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

function stampRegion(html, name, content) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<!-- @${escaped} -->[\\s\\S]*?<!-- /@${escaped} -->`);
  if (!re.test(html)) return [html, false];
  const block = `<!-- @${name} -->\n${content}\n<!-- /@${name} -->`;
  return [html.replace(re, () => block), true];
}

function applyAriaCurrent(fragment, pagePath) {
  if (pagePath === '/') return fragment;
  return fragment.replace(/<a href="([^"]+)">/g, (m, href) =>
    href === pagePath || (href !== '/' && pagePath.startsWith(href + '/'))
      ? `<a href="${href}" aria-current="page">`
      : m,
  );
}

function metaBlock(rec) {
  const url = urlOf(rec.path);
  const title = rec.title;
  const desc = rec.description;
  const ogTitle = rec.og_title || title;
  const ogDesc = rec.og_description || desc;
  const ogType = rec.og_type || 'website';
  const lines = [
    `<title>${escText(title)}</title>`,
    `<link rel="canonical" href="${url}"/>`,
    `<meta name="description" content="${escAttr(desc)}"/>`,
  ];
  if (rec.noindex) lines.push('<meta name="robots" content="noindex"/>');
  lines.push(
    `<meta property="og:site_name" content="${SITE_NAME}"/>`,
    `<meta property="og:type" content="${ogType}"/>`,
    `<meta property="og:url" content="${url}"/>`,
    `<meta property="og:title" content="${escAttr(ogTitle)}"/>`,
    `<meta property="og:description" content="${escAttr(ogDesc)}"/>`,
    '<meta name="twitter:card" content="summary_large_image"/>',
    `<meta name="twitter:title" content="${escAttr(ogTitle)}"/>`,
    `<meta name="twitter:description" content="${escAttr(ogDesc)}"/>`,
  );
  if (rec.image) {
    const imgUrl = rec.image.startsWith('http') ? rec.image : BASE + rec.image;
    lines.push(`<meta property="og:image" content="${imgUrl}"/>`, `<meta name="twitter:image" content="${imgUrl}"/>`);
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

function stampPage(html, rec) {
  const warnings = [];
  let next = html;
  let ok;
  for (const name of ['head-start', 'head-common']) {
    [next, ok] = stampRegion(next, `partial:${name}`, loadPartial(name));
    if (!ok) warnings.push(`${rec.path}: missing region partial:${name}`);
  }
  [next, ok] = stampRegion(next, 'meta', metaBlock(rec));
  if (!ok) warnings.push(`${rec.path}: missing region meta`);
  for (const name of ['header', 'footer']) {
    [next, ok] = stampRegion(next, `partial:${name}`, applyAriaCurrent(loadPartial(name), rec.path));
    if (!ok) warnings.push(`${rec.path}: missing region partial:${name}`);
  }
  next = versionAssets(next);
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

function validate(pages, files) {
  const problems = [];
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const onDisk = new Set(files.map(pathOf));

  for (const p of byPath.keys()) {
    if (!onDisk.has(p)) problems.push(`pages.json lists ${p} but index.html does not exist on disk`);
  }
  for (const p of onDisk) {
    if (!byPath.has(p)) problems.push(`${p} exists on disk but is missing from partials/pages.json`);
  }
  for (const rec of pages) {
    if (!rec.title) problems.push(`${rec.path}: empty title`);
    if (!rec.description) problems.push(`${rec.path}: empty description`);
    if (rec.image?.startsWith('/') && !fs.existsSync(path.join(ROOT, rec.image.slice(1)))) {
      problems.push(`${rec.path}: og image ${rec.image} not found on disk`);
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
  if (fs.existsSync(llmsFile)) dashTargets.push(llmsFile);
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
  const [next, warns] = stampPage(old, rec);
  warnings.push(...warns);
  if (next !== old) {
    changed.push(p);
    if (!check) fs.writeFileSync(file, next, 'utf8');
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

const problems = validate(pages, files);
for (const w of warnings) console.warn(`WARNING: ${w}`);
for (const p of problems) console.error(`PROBLEM: ${p}`);

if (check) {
  if (changed.length || sitemapChanged || navChanged || problems.length) {
    for (const p of changed) console.error(`would restamp: ${p}`);
    if (sitemapChanged) console.error('would regenerate: sitemap.xml');
    if (navChanged) console.error('would regenerate: nav.json');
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

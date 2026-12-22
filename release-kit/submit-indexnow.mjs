#!/usr/bin/env node
/**
 * Submit all canonical URLs from sitemap.xml to IndexNow (Bing, ChatGPT Search,
 * Microsoft Copilot, DuckDuckGo, Yandex, Seznam) for near-instant indexing.
 *
 * One-time setup:
 *   1. Generate a 32-char hex key: `openssl rand -hex 16`
 *   2. Save it to `<KEY>.txt` in the repo root (contents = `<KEY>`) and deploy.
 *   3. Run: `INDEXNOW_KEY=<KEY> node release-kit/submit-indexnow.mjs`
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'sharable.work';
const KEY = process.env.INDEXNOW_KEY;

if (!KEY) {
  console.error('Set INDEXNOW_KEY=<your-key> (and ensure https://sharable.work/<key>.txt is deployed).');
  process.exit(1);
}

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: `https://${HOST}/${KEY}.txt`,
  urlList,
};

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow submitted ${urlList.length} URLs -> HTTP ${res.status} ${res.statusText}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}

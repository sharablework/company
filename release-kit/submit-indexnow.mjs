#!/usr/bin/env node
/**
 * Submit all canonical URLs from sitemap.xml to IndexNow (Bing, ChatGPT Search,
 * Microsoft Copilot, DuckDuckGo, Yandex, Seznam) for near-instant indexing.
 *
 * Auto-detects the 32-hex `<KEY>.txt` file in the repo root (or reads INDEXNOW_KEY env var).
 *
 * Usage:
 *   npm run indexnow
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'sharable.work';

let KEY = process.env.INDEXNOW_KEY || '';
if (!KEY) {
  const keyFile = fs.readdirSync(ROOT).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  if (keyFile) KEY = keyFile.replace(/\.txt$/, '');
}

if (!KEY) {
  console.error('No <32hex>.txt IndexNow key file found in repo root and INDEXNOW_KEY is unset.');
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

console.log(`IndexNow submitted ${urlList.length} URLs (key ${KEY}) -> HTTP ${res.status} ${res.statusText}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}

#!/usr/bin/env node
/**
 * Daily GitHub & npm Growth Metrics Collector -> PostHog.
 *
 * GitHub permanently purges repository traffic (views, uniques, clones, referrers, popular paths)
 * after 14 days. Running this script once per day archives daily snapshots into PostHog alongside
 * website, scanner, and app telemetry so all growth channels live in one dashboard.
 *
 * Usage:
 *   GH_TOKEN=... POSTHOG_API_KEY=... node release-kit/collect-metrics.mjs
 *   GH_TOKEN=... node release-kit/collect-metrics.mjs --dry-run
 *
 * Notes:
 * - GitHub's `/traffic/*` endpoints require a token with push/admin access (e.g. a fine-grained PAT
 *   with `Administration: read` across the `sharablework` org stored as `GH_METRICS_TOKEN`).
 * - If traffic calls return 403, the script still records stars, forks, issues, releases & npm downloads.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const ORG = process.env.GH_ORG || 'sharablework';
const REPOS = (process.env.GH_REPOS || 'platform,scanner,connectors,company')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const NPM_PACKAGES = (
  process.env.NPM_PACKAGES ||
  '@sharablework/expressions,@sharablework/metadata,@sharablework/connector-sdk,@sharablework/extension-sdk,@sharablework/cli,@sharablework/connector-salesforce,@sharablework/connector-google-sheets,@sharablework/connector-airtable,@sharablework/connector-snowflake,@sharablework/connector-supabase'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const DRY_RUN = process.argv.includes('--dry-run');
const GH_TOKEN = process.env.GH_METRICS_TOKEN || process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';

function loadTelemetryConfig() {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'partials/telemetry-config.json'), 'utf8'));
  } catch {
    return {};
  }
}

const telemetryCfg = loadTelemetryConfig();
const POSTHOG_KEY = process.env.POSTHOG_API_KEY || telemetryCfg.posthogKey || '';
const POSTHOG_HOST = (process.env.POSTHOG_HOST || 'https://us.i.posthog.com').replace(/\/+$/, '');

async function ghGet(apiPath) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'sharablework-metrics-collector/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (GH_TOKEN) headers.Authorization = `Bearer ${GH_TOKEN}`;
  const res = await fetch(`https://api.github.com${apiPath}`, { headers });
  if (res.status === 403 || res.status === 404) {
    return { ok: false, status: res.status, data: null };
  }
  if (!res.ok) {
    throw new Error(`GitHub API ${apiPath} failed with HTTP ${res.status}`);
  }
  return { ok: true, status: res.status, data: await res.json() };
}

async function npmDownloads(pkg, range = 'last-week') {
  const url = `https://api.npmjs.org/downloads/point/${range}/${encodeURIComponent(pkg)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'sharablework-metrics-collector/1.0' } });
  if (res.status === 404) return { published: false, downloads: 0 };
  if (!res.ok) return { published: false, downloads: 0 };
  const data = await res.json();
  return { published: true, downloads: Number(data.downloads || 0) };
}

function yesterdayUtcDate() {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function pickDayBucket(items, dayIso) {
  if (!Array.isArray(items)) return { count: 0, uniques: 0 };
  const hit = items.find((x) => typeof x.timestamp === 'string' && x.timestamp.startsWith(dayIso));
  return hit ? { count: Number(hit.count || 0), uniques: Number(hit.uniques || 0) } : { count: 0, uniques: 0 };
}

async function collectRepo(repo, dayIso) {
  const [meta, releases, views, clones, referrers, paths] = await Promise.all([
    ghGet(`/repos/${ORG}/${repo}`),
    ghGet(`/repos/${ORG}/${repo}/releases?per_page=1`),
    ghGet(`/repos/${ORG}/${repo}/traffic/views`),
    ghGet(`/repos/${ORG}/${repo}/traffic/clones`),
    ghGet(`/repos/${ORG}/${repo}/traffic/popular/referrers`),
    ghGet(`/repos/${ORG}/${repo}/traffic/popular/paths`),
  ]);

  if (!meta.ok || !meta.data) {
    return { repo, missing: true };
  }

  const latestRelease =
    releases.ok && Array.isArray(releases.data) && releases.data[0] ? releases.data[0].tag_name : '';

  const trafficAccess = views.ok;
  const viewsDay = views.ok ? pickDayBucket(views.data?.views, dayIso) : null;
  const clonesDay = clones.ok ? pickDayBucket(clones.data?.clones, dayIso) : null;

  const topReferrers =
    referrers.ok && Array.isArray(referrers.data)
      ? referrers.data.slice(0, 8).map((r) => ({
          referrer: r.referrer,
          count: Number(r.count || 0),
          uniques: Number(r.uniques || 0),
        }))
      : [];

  const topPaths =
    paths.ok && Array.isArray(paths.data)
      ? paths.data.slice(0, 5).map((p) => ({
          path: p.path,
          count: Number(p.count || 0),
          uniques: Number(p.uniques || 0),
        }))
      : [];

  return {
    repo,
    day: dayIso,
    stars: Number(meta.data.stargazers_count || 0),
    forks: Number(meta.data.forks_count || 0),
    watchers: Number(meta.data.subscribers_count || 0),
    open_issues: Number(meta.data.open_issues_count || 0),
    latest_release: latestRelease,
    traffic_access: trafficAccess,
    views_14d: views.ok ? Number(views.data?.count || 0) : null,
    uniques_14d: views.ok ? Number(views.data?.uniques || 0) : null,
    views_day: viewsDay ? viewsDay.count : null,
    uniques_day: viewsDay ? viewsDay.uniques : null,
    clones_14d: clones.ok ? Number(clones.data?.count || 0) : null,
    clone_uniques_14d: clones.ok ? Number(clones.data?.uniques || 0) : null,
    clones_day: clonesDay ? clonesDay.count : null,
    clone_uniques_day: clonesDay ? clonesDay.uniques : null,
    top_referrers: topReferrers,
    top_referrer_names: topReferrers.map((r) => r.referrer),
    top_paths: topPaths,
  };
}

async function sendPostHogBatch(events) {
  if (!POSTHOG_KEY) {
    console.warn('[metrics] No POSTHOG_API_KEY configured; skipping PostHog upload.');
    return;
  }
  const res = await fetch(`${POSTHOG_HOST}/batch/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: POSTHOG_KEY,
      batch: events,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`PostHog batch capture failed with HTTP ${res.status}: ${body.slice(0, 200)}`);
  }
}

async function main() {
  const dayIso = yesterdayUtcDate();
  const capturedAt = new Date().toISOString();

  const repoResults = (await Promise.all(REPOS.map((r) => collectRepo(r, dayIso)))).filter((r) => !r.missing);
  const npmResults = await Promise.all(
    NPM_PACKAGES.map(async (pkg) => {
      const [day, week] = await Promise.all([npmDownloads(pkg, 'last-day'), npmDownloads(pkg, 'last-week')]);
      return {
        package: pkg,
        published: week.published || day.published,
        downloads_day: day.downloads,
        downloads_7d: week.downloads,
      };
    }),
  );

  const orgTotals = {
    org: ORG,
    day: dayIso,
    total_stars: repoResults.reduce((s, r) => s + r.stars, 0),
    total_forks: repoResults.reduce((s, r) => s + r.forks, 0),
    total_views_14d: repoResults.reduce((s, r) => s + (r.views_14d || 0), 0),
    total_uniques_14d: repoResults.reduce((s, r) => s + (r.uniques_14d || 0), 0),
    total_views_day: repoResults.reduce((s, r) => s + (r.views_day || 0), 0),
    total_uniques_day: repoResults.reduce((s, r) => s + (r.uniques_day || 0), 0),
    npm_downloads_7d: npmResults.reduce((s, p) => s + p.downloads_7d, 0),
    npm_published_count: npmResults.filter((p) => p.published).length,
    traffic_repos_covered: repoResults.filter((r) => r.traffic_access).length,
  };

  const events = [
    ...repoResults.map((r) => ({
      event: 'github_daily_snapshot',
      distinct_id: 'github-metrics-cron',
      timestamp: capturedAt,
      properties: { site_surface: 'github', ...r },
    })),
    {
      event: 'github_org_daily_snapshot',
      distinct_id: 'github-metrics-cron',
      timestamp: capturedAt,
      properties: { site_surface: 'github', ...orgTotals },
    },
    ...npmResults
      .filter((p) => p.published)
      .map((p) => ({
        event: 'npm_daily_snapshot',
        distinct_id: 'github-metrics-cron',
        timestamp: capturedAt,
        properties: { site_surface: 'npm', day: dayIso, ...p },
      })),
  ];

  const lines = [
    `## Sharable Daily GitHub & npm Snapshot (${dayIso})`,
    '',
    '| Repo | Stars | Forks | Views (14d) | Uniques (14d) | Views (day) | Uniques (day) | Release |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |',
    ...repoResults.map(
      (r) =>
        `| \`${r.repo}\` | ${r.stars} | ${r.forks} | ${r.views_14d ?? 'n/a'} | ${r.uniques_14d ?? 'n/a'} | ${r.views_day ?? 'n/a'} | ${r.uniques_day ?? 'n/a'} | ${r.latest_release || 'none'} |`,
    ),
    '',
    `**Org totals:** ${orgTotals.total_stars} stars · ${orgTotals.total_forks} forks · ${orgTotals.total_views_14d} views (14d) · ${orgTotals.total_uniques_14d} uniques (14d) · ${orgTotals.npm_downloads_7d} npm downloads (7d across ${orgTotals.npm_published_count} published packages)`,
  ];

  console.log(lines.join('\n'));

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
  }

  if (DRY_RUN) {
    console.log(`\n[metrics] --dry-run enabled: prepared ${events.length} PostHog events (not sent).`);
    return;
  }

  await sendPostHogBatch(events);
  console.log(`\n[metrics] Sent ${events.length} snapshot events to PostHog (${POSTHOG_HOST}).`);
}

main().catch((err) => {
  console.error('[metrics] Fatal:', err);
  process.exit(1);
});

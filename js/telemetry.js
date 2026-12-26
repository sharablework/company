/**
 * Sharable Site Performance & Growth Telemetry (zero dependencies, defer-loaded).
 *
 * Designed for low-volume, high-signal growth engineering:
 * - First-party cross-subdomain attribution cookie (`sharable_attr` on `.sharable.work`)
 *   so sign-ups on `app.sharable.work` inherit exact channel, AI/GEO referrer, UTMs & journey trail.
 * - Automatic AI/GEO referrer classification (ChatGPT, Perplexity, Claude, Gemini, Copilot, HN, GitHub).
 * - Behavioral micro-conversions (scroll depth, active engaged time, CTA placement, rage clicks).
 * - Native Core Web Vitals RUM (LCP, INP, CLS, FCP, TTFB) + JS error capture.
 * - Provider-agnostic fan-out: PostHog (recommended), Microsoft Clarity, GA4, and/or custom first-party beacon.
 * - Debug inspector: append `?telemetry_debug=1` or set `localStorage.sharable_telemetry_debug = '1'`.
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var cfg = window.SHARABLE_TELEMETRY || {};
  var COOKIE_NAME = 'sharable_attr';
  var AID_KEY = 'sharable_aid';
  var ATTR_LS_KEY = 'sharable_attr_v1';
  var SESSION_KEY = 'sharable_sid_v1';
  var TRAIL_KEY = 'sharable_trail_v1';
  var OPTOUT_KEY = 'sharable_telemetry_optout';

  try {
    if (localStorage.getItem(OPTOUT_KEY) === '1') {
      window.sharableTrack = function () {};
      return;
    }
  } catch (e) {}

  var params = new URLSearchParams(location.search || '');
  var debug = Boolean(cfg.debug) || params.get('telemetry_debug') === '1';
  try {
    if (params.get('telemetry_debug') === '1') localStorage.setItem('sharable_telemetry_debug', '1');
    else if (params.get('telemetry_debug') === '0') localStorage.removeItem('sharable_telemetry_debug');
    if (localStorage.getItem('sharable_telemetry_debug') === '1') debug = true;
  } catch (e) {}

  // ---- Utilities
  function randId(prefix) {
    var bytes = new Uint8Array(8);
    if (window.crypto && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    var hex = '';
    for (var j = 0; j < bytes.length; j++) hex += ('0' + bytes[j].toString(16)).slice(-2);
    return prefix + '_' + hex;
  }

  function cleanPath(p) {
    if (!p || p === '/index.html') return '/';
    return p.replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/';
  }

  function pageGroup(p) {
    if (p === '/') return 'home';
    if (p.indexOf('/compare') === 0) return 'compare';
    if (p.indexOf('/docs') === 0) return 'docs';
    var seg = p.split('/')[1] || 'other';
    if (['product', 'platform', 'security', 'integrations', 'pricing', 'manifesto'].indexOf(seg) !== -1) return seg;
    return 'other';
  }

  function viewportBucket() {
    var w = window.innerWidth || 0;
    if (w < 640) return 'mobile';
    if (w < 1024) return 'tablet';
    return 'desktop';
  }

  function parseHost(url) {
    if (!url) return '';
    try {
      return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    } catch (e) {
      return '';
    }
  }

  function readCookie(name) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) {
      return '';
    }
  }

  function writeCookie(name, value, maxAgeSec) {
    try {
      var parts = [
        name + '=' + encodeURIComponent(value),
        'Path=/',
        'Max-Age=' + maxAgeSec,
        'SameSite=Lax',
      ];
      var host = location.hostname || '';
      var domain = cfg.cookieDomain || '.sharable.work';
      if (domain && host.slice(-domain.replace(/^\./, '').length) === domain.replace(/^\./, '')) {
        parts.push('Domain=' + domain);
      }
      if (location.protocol === 'https:') parts.push('Secure');
      document.cookie = parts.join('; ');
    } catch (e) {}
  }

  // ---- Channel & AI/GEO Referrer Classification
  var AI_HOSTS = [
    'chatgpt.com', 'chat.openai.com', 'openai.com', 'perplexity.ai', 'claude.ai',
    'anthropic.com', 'gemini.google.com', 'copilot.microsoft.com', 'you.com',
    'phind.com', 'kagi.com', 'meta.ai', 'grok.com', 'poe.com', 'mistral.ai',
  ];
  var SEARCH_HOSTS = [
    'google.', 'bing.com', 'duckduckgo.com', 'search.yahoo.com', 'ecosia.org',
    'search.brave.com', 'startpage.com', 'yandex.', 'baidu.com', 'qwant.com',
  ];
  var DEV_HOSTS = [
    'github.com', 'news.ycombinator.com', 'lobste.rs', 'dev.to', 'hashnode.com',
    'hackernoon.com', 'stackoverflow.com', 'npmjs.com', 'producthunt.com',
    'reddit.com', 'old.reddit.com', 'indiehackers.com', 'alternativeto.net',
    'saashub.com', 'stackshare.io', 'g2.com', 'mcp.so', 'smithery.ai',
    'glama.ai', 'pulsemcp.com', 'cursor.directory', 'raycast.com',
    'theresanaiforthat.com', 'toolify.ai',
  ];
  var INTERNAL_HOSTS = [
    'sharable.work', 'app.sharable.work', 'scan.sharable.work', 'shareable.work',
  ];
  var SOCIAL_HOSTS = [
    't.co', 'x.com', 'twitter.com', 'linkedin.com', 'lnkd.in', 'bsky.app',
    'threads.net', 'youtube.com', 'youtu.be', 'slack.com', 'discord.com',
    'facebook.com', 'l.facebook.com', 'instagram.com',
  ];

  function hostMatches(host, list) {
    if (!host) return false;
    for (var i = 0; i < list.length; i++) {
      var pat = list[i];
      if (pat.slice(-1) === '.') {
        if (host.indexOf(pat) === 0 || host.indexOf('.' + pat) !== -1) return true;
      } else if (host === pat || host.slice(-(pat.length + 1)) === '.' + pat) {
        return true;
      }
    }
    return false;
  }

  function classifyChannel(utm, refHost, clickIds) {
    var src = (utm.utm_source || '').toLowerCase();
    var med = (utm.utm_medium || '').toLowerCase();

    if (
      clickIds.gclid || clickIds.fbclid || clickIds.msclkid || clickIds.li_fat_id ||
      /^(cpc|ppc|paid|paid_social|paid_search|display|sponsored|retargeting)$/.test(med)
    ) {
      return { channel: 'paid', detail: src || refHost || (clickIds.gclid ? 'google_ads' : 'paid') };
    }
    if (hostMatches(refHost, AI_HOSTS) || /chatgpt|perplexity|claude|gemini|copilot|openai|grok/.test(src)) {
      return { channel: 'ai_search', detail: refHost || src };
    }
    if (med === 'email' || med === 'newsletter' || src === 'newsletter') {
      return { channel: 'email', detail: src || 'email' };
    }
    if (
      hostMatches(refHost, DEV_HOSTS) ||
      /^(github|hackernews|hn|reddit|producthunt|npm|mcp|pulsemcp|smithery|glama|cursor|raycast|alternativeto|saashub|devto|hashnode|hackernoon|scanner_cli|scanner_action|scanner_web)$/.test(src)
    ) {
      return { channel: 'developer_community', detail: refHost || src };
    }
    if (hostMatches(refHost, SOCIAL_HOSTS) || /^(twitter|x|linkedin|bluesky|youtube|slack|discord|social)$/.test(src) || med === 'social') {
      return { channel: 'social', detail: refHost || src };
    }
    if (hostMatches(refHost, SEARCH_HOSTS) || med === 'organic') {
      return { channel: 'organic_search', detail: refHost || src || 'search' };
    }
    if (refHost && INTERNAL_HOSTS.indexOf(refHost) === -1) {
      return { channel: 'referral', detail: refHost };
    }
    if (src) {
      return { channel: 'campaign', detail: src };
    }
    return { channel: 'direct', detail: 'direct' };
  }

  // ---- Identity, Session, Trail & Cross-Subdomain Attribution
  var aid = '';
  try {
    aid = localStorage.getItem(AID_KEY) || '';
    if (!aid) {
      aid = randId('shv');
      localStorage.setItem(AID_KEY, aid);
    }
  } catch (e) {
    aid = randId('shv');
  }

  var sid = '';
  try {
    sid = sessionStorage.getItem(SESSION_KEY) || '';
    if (!sid) {
      sid = randId('shs');
      sessionStorage.setItem(SESSION_KEY, sid);
    }
  } catch (e) {
    sid = randId('shs');
  }

  var curPath = cleanPath(location.pathname);
  var trail = [];
  try {
    trail = JSON.parse(sessionStorage.getItem(TRAIL_KEY) || '[]');
    if (!Array.isArray(trail)) trail = [];
  } catch (e) {
    trail = [];
  }
  if (trail[trail.length - 1] !== curPath) {
    trail.push(curPath);
    if (trail.length > 12) trail = trail.slice(-12);
    try { sessionStorage.setItem(TRAIL_KEY, JSON.stringify(trail)); } catch (e) {}
  }

  var utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref'];
  var utmNow = {};
  var hasNewUtm = false;
  for (var u = 0; u < utmKeys.length; u++) {
    var val = params.get(utmKeys[u]);
    if (val) {
      utmNow[utmKeys[u]] = val.slice(0, 120);
      hasNewUtm = true;
    }
  }
  var clickIds = {
    gclid: params.get('gclid') || '',
    fbclid: params.get('fbclid') || '',
    msclkid: params.get('msclkid') || '',
    li_fat_id: params.get('li_fat_id') || '',
  };
  var hasClickId = Boolean(clickIds.gclid || clickIds.fbclid || clickIds.msclkid || clickIds.li_fat_id);
  var refHost = parseHost(document.referrer);
  var isExternalRef = Boolean(refHost && INTERNAL_HOSTS.indexOf(refHost) === -1);
  var classified = classifyChannel(utmNow, refHost, clickIds);

  var savedAttr = null;
  try {
    var rawCookie = readCookie(COOKIE_NAME) || localStorage.getItem(ATTR_LS_KEY) || '';
    if (rawCookie) savedAttr = JSON.parse(rawCookie);
  } catch (e) {}

  var nowIso = new Date().toISOString().slice(0, 19) + 'Z';
  var attr = savedAttr && typeof savedAttr === 'object' ? savedAttr : {
    aid: aid,
    first_channel: classified.channel,
    first_detail: classified.detail,
    first_landing: curPath,
    first_ref: isExternalRef ? refHost : '',
    first_utm: utmNow,
    first_seen: nowIso,
  };
  attr.aid = attr.aid || aid;

  if (!savedAttr || hasNewUtm || hasClickId || isExternalRef) {
    attr.last_channel = classified.channel;
    attr.last_detail = classified.detail;
    attr.last_landing = curPath;
    attr.last_ref = isExternalRef ? refHost : (attr.last_ref || '');
    if (hasNewUtm) attr.last_utm = utmNow;
    attr.last_seen = nowIso;
  }
  attr.last_page = curPath;
  attr.trail = trail.slice(-6);

  var serializedAttr = JSON.stringify(attr);
  writeCookie(COOKIE_NAME, serializedAttr, 60 * 60 * 24 * 30);
  try { localStorage.setItem(ATTR_LS_KEY, serializedAttr); } catch (e) {}

  // ---- Provider Adapters (lazy, non-blocking)
  var queue = [];
  var posthogReady = false;

  function bootPostHog() {
    if (!cfg.posthogKey || window.posthog) return;
    var host = (cfg.posthogHost || 'https://us.i.posthog.com').replace(/\/+$/, '');
    var assetsHost = host.replace('.i.posthog.com', '-assets.i.posthog.com');
    !(function (t, e) {
      var o, n, p, r;
      e.__SV ||
        ((window.posthog = e),
        (e._i = []),
        (e.init = function (i, s, a) {
          function g(t, e) {
            var o = e.split('.');
            2 == o.length && ((t = t[o[0]]), (e = o[1])),
              (t[e] = function () {
                t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
              });
          }
          ((p = t.createElement('script')).type = 'text/javascript'),
            (p.crossOrigin = 'anonymous'),
            (p.async = !0),
            (p.src = assetsHost + '/static/array.js'),
            (r = t.getElementsByTagName('script')[0]).parentNode.insertBefore(p, r);
          var u = e;
          for (
            void 0 !== a ? (u = e[a] = []) : (a = 'posthog'),
              u.people = u.people || [],
              u.toString = function (t) {
                var e = 'posthog';
                return 'posthog' !== a && (e += '.' + a), t || (e += ' (stub)'), e;
              },
              u.people.toString = function () {
                return u.toString(1) + '.people (stub)';
              },
              o = 'init capture register register_once identify reset opt_in_capturing opt_out_capturing'.split(' '),
              n = 0;
            n < o.length;
            n++
          )
            g(u, o[n]);
          e._i.push([i, s, a]);
        }),
        (e.__SV = 1));
    })(document, window.posthog || []);

    window.posthog.init(cfg.posthogKey, {
      api_host: host,
      capture_pageview: false,
      capture_pageleave: true,
      autocapture: true,
      person_profiles: 'identified_only',
      cross_subdomain_cookie: true,
      persistence: 'localStorage+cookie',
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: '[data-private]',
      },
    });
    window.posthog.register({
      site_surface: 'marketing',
      first_channel: attr.first_channel,
      first_channel_detail: attr.first_detail,
      first_landing_page: attr.first_landing,
      last_channel: attr.last_channel,
      last_channel_detail: attr.last_detail,
    });
    posthogReady = true;
    while (queue.length) {
      var item = queue.shift();
      window.posthog.capture(item.event, item.props);
    }
  }

  function bootClarity() {
    if (!cfg.clarityId || window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', cfg.clarityId);
    try {
      window.clarity('set', 'channel', attr.last_channel || 'direct');
      window.clarity('set', 'page_group', pageGroup(curPath));
    } catch (e) {}
  }

  function bootGa4() {
    if (!cfg.ga4Id || window.gtag) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4Id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', cfg.ga4Id, { send_page_view: false });
  }

  function sendBeaconEvent(eventName, props) {
    if (!cfg.endpoint) return;
    var body = JSON.stringify({
      event: eventName,
      ts: new Date().toISOString(),
      aid: attr.aid,
      sid: sid,
      props: props,
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(cfg.endpoint, new Blob([body], { type: 'application/json' }));
      } else {
        fetch(cfg.endpoint, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(function () {});
      }
    } catch (e) {}
  }

  function baseProps() {
    return {
      path: curPath,
      page_group: pageGroup(curPath),
      title: document.title,
      channel: attr.last_channel || 'direct',
      channel_detail: attr.last_detail || 'direct',
      first_channel: attr.first_channel || 'direct',
      first_landing: attr.first_landing || curPath,
      referrer_host: refHost || '',
      is_authed: document.documentElement.getAttribute('data-authed') === 'true',
      theme: document.documentElement.getAttribute('data-theme') || 'light',
      viewport: viewportBucket(),
      pages_in_session: trail.length,
    };
  }

  function track(eventName, extra) {
    if (!eventName) return;
    var props = baseProps();
    if (extra && typeof extra === 'object') {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k) && extra[k] !== undefined) {
          props[k] = extra[k];
        }
      }
    }
    if (debug && window.console && console.log) {
      console.log('%c[sharable:telemetry]', 'color:#a8329b;font-weight:700', eventName, props);
    }
    if (cfg.posthogKey) {
      if (posthogReady && window.posthog) window.posthog.capture(eventName, props);
      else queue.push({ event: eventName, props: props });
    }
    if (cfg.ga4Id && typeof window.gtag === 'function') {
      window.gtag('event', eventName, props);
    }
    if (cfg.clarityId && typeof window.clarity === 'function') {
      try { window.clarity('event', eventName); } catch (e) {}
    }
    sendBeaconEvent(eventName, props);
  }

  window.sharableTrack = track;
  window.sharableAttribution = function () { return attr; };

  bootPostHog();
  bootClarity();
  bootGa4();

  // ---- 1. Pageview
  track('page_viewed', {
    utm_source: (attr.last_utm && attr.last_utm.utm_source) || utmNow.utm_source || '',
    utm_medium: (attr.last_utm && attr.last_utm.utm_medium) || utmNow.utm_medium || '',
    utm_campaign: (attr.last_utm && attr.last_utm.utm_campaign) || utmNow.utm_campaign || '',
    journey_trail: trail.join(' > '),
  });
  if (cfg.posthogKey && window.posthog) {
    window.posthog.capture('$pageview', { $current_url: location.href, page_group: pageGroup(curPath) });
  }

  // ---- 2. Scroll Depth Milestones (25 / 50 / 75 / 100%)
  var milestones = [25, 50, 75, 100];
  var seenMilestones = {};
  var maxScrollPct = 0;
  var scrollTicking = false;

  function checkScroll() {
    scrollTicking = false;
    var doc = document.documentElement;
    var maxY = Math.max(doc.scrollHeight - window.innerHeight, 1);
    var pct = Math.min(100, Math.round(((window.scrollY || window.pageYOffset || 0) / maxY) * 100));
    if (pct > maxScrollPct) maxScrollPct = pct;
    for (var i = 0; i < milestones.length; i++) {
      var m = milestones[i];
      if (pct >= m && !seenMilestones[m]) {
        seenMilestones[m] = true;
        track('scroll_depth', { depth_pct: m });
      }
    }
  }
  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(checkScroll);
    }
  }, { passive: true });

  // ---- 3. Active Engaged Time + Page Exit Summary
  var engagedMs = 0;
  var activeSince = document.visibilityState === 'hidden' ? 0 : Date.now();
  var interactionCount = 0;
  var exitSent = false;

  function flushActiveClock() {
    if (activeSince) {
      engagedMs += Math.max(0, Date.now() - activeSince);
      activeSince = 0;
    }
  }
  function sendExitSummary() {
    if (exitSent) return;
    exitSent = true;
    flushActiveClock();
    track('page_engaged', {
      engaged_seconds: Math.round(engagedMs / 1000),
      max_scroll_pct: maxScrollPct,
      interactions_count: interactionCount,
      journey_trail: trail.join(' > '),
    });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      flushActiveClock();
      sendExitSummary();
    } else {
      activeSince = Date.now();
    }
  });
  window.addEventListener('pagehide', sendExitSummary);

  // ---- 4. Automatic CTA, Outbound & Cross-Subdomain UTM Preservation + Rage Click Detection
  function detectPlacement(el) {
    if (el.closest('header.site-header')) return 'header';
    if (el.closest('#mobileDrawer')) return 'mobile_drawer';
    if (el.closest('.hero-shell, .sub-hero')) return 'hero';
    if (el.closest('.app-card')) return 'example_card';
    if (el.closest('.plan-card')) return 'pricing_card';
    if (el.closest('.stage-card')) return 'stage';
    if (el.closest('.cta-band')) return 'closing_cta';
    if (el.closest('footer.site-footer')) return 'footer';
    return 'content';
  }

  function appendAttributionToSharableUrl(href) {
    try {
      var u = new URL(href);
      if (u.hostname !== 'app.sharable.work' && u.hostname !== 'scan.sharable.work') return href;
      var srcUtm = attr.last_utm || attr.first_utm || {};
      var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref'];
      for (var i = 0; i < keys.length; i++) {
        if (srcUtm[keys[i]] && !u.searchParams.has(keys[i])) {
          u.searchParams.set(keys[i], srcUtm[keys[i]]);
        }
      }
      if (!u.searchParams.has('sh_ch') && attr.last_channel) {
        u.searchParams.set('sh_ch', attr.last_channel);
      }
      return u.toString();
    } catch (e) {
      return href;
    }
  }

  var recentClicks = [];
  document.addEventListener('click', function (e) {
    interactionCount += 1;
    var target = e.target;

    // Rage click detector (3 clicks within 900ms & 40px radius)
    var now = Date.now();
    recentClicks.push({ t: now, x: e.clientX || 0, y: e.clientY || 0 });
    recentClicks = recentClicks.filter(function (c) { return now - c.t <= 900; });
    if (recentClicks.length >= 3) {
      var first = recentClicks[0];
      var last = recentClicks[recentClicks.length - 1];
      if (Math.hypot(last.x - first.x, last.y - first.y) <= 40) {
        var el = target && target.closest ? target.closest('button, a, [role="button"], input, textarea') || target : target;
        track('rage_click', {
          tag: el && el.tagName ? el.tagName.toLowerCase() : 'unknown',
          id: (el && el.id) || '',
          text: ((el && el.textContent) || '').trim().slice(0, 60),
        });
        recentClicks = [];
      }
    }

    var link = target && target.closest ? target.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return;

    var text = (link.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    var placement = detectPlacement(link);

    if (href.indexOf('https://app.sharable.work') === 0 || href.indexOf('https://scan.sharable.work') === 0) {
      var enriched = appendAttributionToSharableUrl(href);
      if (enriched !== href) link.setAttribute('href', enriched);
      var plan = link.getAttribute('data-plan-cta') || '';
      var dest = href.indexOf('https://scan.sharable.work') === 0 ? 'scanner' : 'app';
      track('cta_clicked', {
        cta_text: text,
        cta_href: href.split('?')[0],
        placement: placement,
        destination: dest,
        plan: plan || undefined,
        journey_trail: trail.join(' > '),
      });
      return;
    }

    if (/^https?:\/\//.test(href) && parseHost(href) !== 'sharable.work') {
      track('outbound_clicked', {
        link_text: text,
        link_host: parseHost(href),
        link_href: href,
        placement: placement,
      });
      return;
    }

    if (link.classList.contains('btn') || link.classList.contains('accent-link') || link.classList.contains('stage-cta')) {
      track('cta_clicked', {
        cta_text: text,
        cta_href: href,
        placement: placement,
        destination: 'internal',
      });
    }
  }, true);

  // ---- 5. Core Web Vitals RUM (LCP, INP, CLS, FCP, TTFB)
  var vitals = {};
  function rateVital(name, val) {
    var t = { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25], FCP: [1800, 3000], TTFB: [800, 1800] }[name];
    if (!t) return 'unknown';
    return val <= t[0] ? 'good' : val <= t[1] ? 'needs_improvement' : 'poor';
  }

  try {
    var navEntries = performance.getEntriesByType && performance.getEntriesByType('navigation');
    if (navEntries && navEntries[0]) {
      vitals.TTFB = Math.round(navEntries[0].responseStart);
    }
  } catch (e) {}

  if ('PerformanceObserver' in window) {
    try {
      new PerformanceObserver(function (list) {
        var entries = list.getEntries();
        if (entries.length) vitals.LCP = Math.round(entries[entries.length - 1].startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (e) {}

    try {
      var clsVal = 0;
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          if (!entry.hadRecentInput) clsVal += entry.value;
        });
        vitals.CLS = Math.round(clsVal * 1000) / 1000;
      }).observe({ type: 'layout-shift', buffered: true });
    } catch (e) {}

    try {
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          if (entry.name === 'first-contentful-paint') vitals.FCP = Math.round(entry.startTime);
        });
      }).observe({ type: 'paint', buffered: true });
    } catch (e) {}

    try {
      var maxInp = 0;
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          if (entry.duration > maxInp) maxInp = Math.round(entry.duration);
        });
        if (maxInp > 0) vitals.INP = maxInp;
      }).observe({ type: 'event', durationThreshold: 40, buffered: true });
    } catch (e) {}
  }

  var vitalsSent = false;
  function sendVitals() {
    if (vitalsSent) return;
    var keys = Object.keys(vitals);
    if (!keys.length) return;
    vitalsSent = true;
    var payload = {};
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      payload[k.toLowerCase()] = vitals[k];
      payload[k.toLowerCase() + '_rating'] = rateVital(k, vitals[k]);
    }
    track('web_vitals', payload);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') sendVitals();
  });
  window.addEventListener('pagehide', sendVitals);

  // ---- 6. Client-side Error Capture
  window.addEventListener('error', function (e) {
    track('js_error', {
      message: String((e && e.message) || 'Unknown error').slice(0, 160),
      source: String((e && e.filename) || '').replace(location.origin, '').slice(0, 120),
      line: (e && e.lineno) || 0,
    });
  });
  window.addEventListener('unhandledrejection', function (e) {
    var reason = e && e.reason ? (e.reason.message || String(e.reason)) : 'Unhandled rejection';
    track('js_error', { message: String(reason).slice(0, 160), source: 'promise' });
  });
})();

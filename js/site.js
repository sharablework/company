/**
 * Sharable marketing site runtime:
 * - Light/dark theme toggle (matches sharablework/platform brand tokens)
 * - Mobile navigation drawer
 * - Auth-hint awareness (`sharable_authed=1` cookie set by app.sharable.work on .sharable.work)
 * - Hero "Build it. Share it." prompt typing animation + Tab completion + handoff to app.sharable.work
 */
(function () {
  var APP_ORIGIN = 'https://app.sharable.work';
  // Flip to true for Lovable-style instant redirect of returning signed-in visitors on `/`.
  // Users can still view the marketing homepage anytime via `/?home=1`.
  var AUTO_REDIRECT_AUTHED = false;

  function isAuthed() {
    return document.documentElement.getAttribute('data-authed') === 'true';
  }

  function track(eventName, props) {
    if (typeof window.sharableTrack === 'function') {
      window.sharableTrack(eventName, props);
    }
  }

  if (
    AUTO_REDIRECT_AUTHED &&
    isAuthed() &&
    (location.pathname === '/' || location.pathname === '/index.html') &&
    !new URLSearchParams(location.search).has('home')
  ) {
    location.replace(APP_ORIGIN + '/');
    return;
  }

  // ---- Theme toggle + OS preference sync
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = theme === 'dark' ? '#160c1a' : '#fffbf8';
  }

  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      track('theme_toggled', { next_theme: next });
      try {
        localStorage.setItem('sharable-theme', next);
      } catch (e) {}
    });
  }

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onPrefChange = function (e) {
      try {
        var saved = localStorage.getItem('sharable-theme');
        if (saved === 'light' || saved === 'dark') return;
      } catch (err) {}
      applyTheme(e.matches ? 'dark' : 'light');
    };
    if (mq.addEventListener) mq.addEventListener('change', onPrefChange);
  }

  // ---- Mobile drawer
  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('mobileDrawer');
  if (menuBtn && drawer) {
    var setOpen = function (open) {
      drawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', function () {
      setOpen(drawer.hidden);
    });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer || (e.target.closest && e.target.closest('a'))) {
        setOpen(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) setOpen(false);
    });
  }

  // ---- Integrations category filter (/integrations)
  var filterTabs = document.querySelectorAll('[data-int-filter]');
  var intCards = document.querySelectorAll('[data-int-cat]');
  if (filterTabs.length && intCards.length) {
    filterTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var cat = tab.getAttribute('data-int-filter');
        track('integrations_filtered', { category: cat });
        filterTabs.forEach(function (t) {
          t.setAttribute('aria-pressed', t === tab ? 'true' : 'false');
        });
        intCards.forEach(function (card) {
          var cats = (card.getAttribute('data-int-cat') || '').split(/\s+/);
          card.hidden = cat !== 'all' && cats.indexOf(cat) === -1;
        });
      });
    });
  }

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  function observeMovie(el, onEnter, onLeave) {
    if (!el) return;
    if (reduced) return;
    if (!('IntersectionObserver' in window)) {
      onEnter();
      return;
    }
    var visible = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !visible) {
          visible = true;
          onEnter();
        } else if (!entry.isIntersecting && visible) {
          visible = false;
          onLeave();
        }
      });
    }, { threshold: 0.25 });
    io.observe(el);
  }

  // ---- Pause off-screen full-viewport hero blur animations while scrolling below the fold
  var heroCard = document.querySelector('.sharable-hero-card');
  if (heroCard && !reduced && 'IntersectionObserver' in window) {
    var heroIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        heroCard.classList.toggle('is-paused', !entry.isIntersecting);
      });
    }, { threshold: 0.01 });
    heroIo.observe(heroCard);
  }

  // ---- Hero PromptInput (mirrors sharablework/platform packages/web/src/Landing.tsx)
  var form = document.getElementById('heroPromptForm');
  var input = document.getElementById('heroPromptInput');
  var hint = document.getElementById('heroPromptHint');
  var submitBtn = document.getElementById('heroPromptSubmit');
  if (form && input) {
    var LEAD = 'Ask Sharable to ';
    var TAKEN = '';
    var IDEAS = [
      'put SSO, PII masking, and Slack approvals behind our Lovable CRM',
      'connect our v0 client portal to live Salesforce and Snowflake data',
      'lock down our Supabase tables in-place and expose a governed App MCP',
      'build an app that replaces the expenses spreadsheet nobody wants to open',
      'build an app that turns our Salesforce pipeline into a live dashboard',
      'build an app that routes purchase requests to Slack for one-click approval',
      'build an app that warns me before we run out of the 12oz mugs'
    ];
    var idx = 0;
    var shown = 0;
    var erasing = false;
    var timer = null;

  function currentIdea() {
    return IDEAS[idx % IDEAS.length];
  }

  function resize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 220) + 'px';
  }

  function updateControls() {
    var hasText = input.value.trim().length > 0;
    if (submitBtn) submitBtn.disabled = !hasText;
    if (hint) {
      if (hasText && coarse) {
        hint.innerHTML = isAuthed()
          ? 'Tap the arrow to start building in your workspace.'
          : 'Tap the arrow to start. We&rsquo;ll keep your idea while you sign up.';
      } else if (hasText) {
        hint.innerHTML = isAuthed()
          ? 'Press <kbd class="sharable-kbd">Enter</kbd> to start building in your workspace.'
          : 'Press <kbd class="sharable-kbd">Enter</kbd> to start. We&rsquo;ll keep your idea while you sign up.';
      } else if (coarse) {
        hint.innerHTML = '<button type="button" class="hint-use" data-accept-idea>Use this idea</button> or type your own.';
      } else {
        hint.innerHTML = 'Press <kbd class="sharable-kbd">Tab</kbd> to use this idea, or type your own.';
      }
    }
  }

  var usedSuggestedIdea = false;
  var promptFocusedOnce = false;

  function acceptIdea(trigger) {
    usedSuggestedIdea = true;
    input.value = TAKEN + currentIdea();
    resize();
    updateControls();
    track('prompt_idea_accepted', { idea_index: idx % IDEAS.length, trigger: trigger || 'tab' });
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function tick() {
    if (input.value.length > 0) return;
    var idea = currentIdea();
    if (reduced) {
      input.placeholder = LEAD + idea;
      timer = setTimeout(function () {
        idx = (idx + 1) % IDEAS.length;
        tick();
      }, 4400);
      return;
    }
    input.placeholder = LEAD + idea.slice(0, shown);
    if (!erasing && shown < idea.length) {
      shown += 1;
      timer = setTimeout(tick, 45);
    } else if (!erasing) {
      erasing = true;
      timer = setTimeout(tick, 2200);
    } else if (shown > 0) {
      shown -= 1;
      timer = setTimeout(tick, 18);
    } else {
      erasing = false;
      idx = (idx + 1) % IDEAS.length;
      timer = setTimeout(tick, 400);
    }
  }

  function goToApp(promptText, source) {
    var q = (promptText || '').trim();
    var target = isAuthed() ? APP_ORIGIN + '/' : APP_ORIGIN + '/sign-up';
    var qs = new URLSearchParams();
    if (q) qs.set('prompt', q);
    try {
      var attr = typeof window.sharableAttribution === 'function' ? window.sharableAttribution() : null;
      var srcUtm = (attr && (attr.last_utm || attr.first_utm)) || {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref'].forEach(function (k) {
        if (srcUtm[k]) qs.set(k, srcUtm[k]);
      });
      if (attr && attr.last_channel) qs.set('sh_ch', attr.last_channel);
    } catch (e) {}
    var queryStr = qs.toString();
    if (queryStr) target += '?' + queryStr;
    track('prompt_submitted', {
      source: source || 'hero_form',
      char_count: q.length,
      word_count: q ? q.split(/\s+/).length : 0,
      used_suggested_idea: source === 'example_card' ? false : usedSuggestedIdea,
      is_authed: isAuthed(),
    });
    location.assign(target);
  }

  input.addEventListener('focus', function () {
    if (!promptFocusedOnce) {
      promptFocusedOnce = true;
      track('prompt_focused', {});
    }
  });

  input.addEventListener('input', function () {
    resize();
    updateControls();
    if (input.value.length > 0 && timer) {
      clearTimeout(timer);
      timer = null;
    } else if (input.value.length === 0 && !timer) {
      usedSuggestedIdea = false;
      tick();
    }
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && !e.shiftKey && input.value.length === 0) {
      e.preventDefault();
      acceptIdea('tab');
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.value.trim()) goToApp(input.value, 'hero_enter');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value.trim()) goToApp(input.value, 'hero_submit');
  });

  // Touch: tapping "Use this idea" in the hint accepts the idea on screen. The textarea is not
  // focused, so the keyboard stays down and the submit arrow stays in view.
  if (hint) {
    hint.addEventListener('click', function (e) {
      var use = e.target.closest ? e.target.closest('[data-accept-idea]') : null;
      if (!use || input.value.length > 0) return;
      acceptIdea('tap_hint');
    });
  }

  // Smooth scroll cue inside the bottom of the hero card
  var cue = document.getElementById('scrollCue');
  var below = document.getElementById('below-fold');
  if (cue && below) {
    cue.addEventListener('click', function () {
      track('hero_scroll_cue_clicked', {});
      below.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  }

  // Example app cards on homepage: "Build this" hands the card's prompt straight to the app.
  // The link's href is the signed-out handoff; signed-in visitors skip sign-up here.
  var exampleLinks = document.querySelectorAll('[data-use-prompt]');
  exampleLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var text = link.getAttribute('data-use-prompt');
      if (!text) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
      e.preventDefault();
      var cardEl = link.closest ? link.closest('[data-card-story], .app-card') : null;
      var storyEl = cardEl ? (cardEl.querySelector('[data-card-story]') || cardEl) : null;
      track('example_card_build_clicked', {
        card_id: (storyEl && storyEl.getAttribute('data-card-story')) || 'unknown',
      });
      goToApp(text, 'example_card');
    });
  });

    resize();
    updateControls();
    tick();
  }

  // =========================================================================
  // Homepage & Subpage Slack-Style Mini-Movies
  // =========================================================================

  // ---- Example Card 1: Sales Pipeline Live Story
  var pipeCard = document.querySelector('[data-card-story="pipeline"]');
  if (pipeCard) {
    var pipeClosing = document.getElementById('pipeClosing');
    var pipeWin = document.getElementById('pipeWin');
    var pipeTimers = [];
    var pipeActive = false;

    function clearPipe() { pipeTimers.forEach(clearTimeout); pipeTimers = []; }
    function setPipeStep(step) {
      pipeCard.setAttribute('data-step', String(step));
      if (pipeClosing) pipeClosing.textContent = step >= 2 ? '$420K' : '$384K';
      if (pipeWin) pipeWin.textContent = step >= 2 ? '38%' : '34%';
    }
    function playPipe(delay) {
      clearPipe();
      setPipeStep(0);
      var d = delay || 0;
      pipeTimers.push(setTimeout(function () { setPipeStep(1); }, d + 650));
      pipeTimers.push(setTimeout(function () { setPipeStep(2); }, d + 1500));
      pipeTimers.push(setTimeout(function () { if (pipeActive) playPipe(0); }, d + 5200));
    }
    observeMovie(
      pipeCard,
      function () { pipeActive = true; playPipe(200); },
      function () { pipeActive = false; clearPipe(); }
    );
  }

  // ---- Example Card 2: Client Booking & SMS Story
  var bookCard = document.querySelector('[data-card-story="booking"]');
  var slotGrid = document.querySelector('[data-booking-slots]');
  var slotStatus = document.querySelector('[data-booking-status]');
  if (bookCard && slotGrid && slotStatus) {
    var slotBtns = Array.prototype.slice.call(slotGrid.querySelectorAll('button'));
    var bookTimers = [];
    var bookActive = false;
    var bookManual = false;
    var bookSlotIdx = 1;

    function clearBook() { bookTimers.forEach(clearTimeout); bookTimers = []; }
    function pickSlot(btn, sendToast) {
      slotBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      if (btn && sendToast) {
        slotStatus.textContent = 'SMS: “See you ' + btn.textContent.trim() + '!”';
      }
    }
    var slotCoords = ['18%', '50%', '82%'];
    function playBook(delay) {
      clearBook();
      var idx = bookSlotIdx % slotBtns.length;
      var target = slotBtns[idx];
      bookCard.style.setProperty('--slot-x', slotCoords[idx] || '50%');
      slotBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      bookCard.setAttribute('data-step', '0');
      var d = delay || 0;
      bookTimers.push(setTimeout(function () {
        bookCard.setAttribute('data-step', '1');
      }, d + 550));
      bookTimers.push(setTimeout(function () {
        pickSlot(target, true);
        bookCard.setAttribute('data-step', '2');
      }, d + 1350));
      bookTimers.push(setTimeout(function () {
        if (bookActive && !bookManual) {
          bookSlotIdx = (bookSlotIdx + 1) % slotBtns.length;
          playBook(0);
        }
      }, d + 5400));
    }

    slotBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        bookManual = true;
        clearBook();
        pickSlot(btn, true);
        bookCard.setAttribute('data-step', '2');
        track('example_card_interacted', { card_id: 'booking', action: 'pick_slot' });
      });
    });

    observeMovie(
      bookCard,
      function () { if (!bookManual) { bookActive = true; playBook(750); } },
      function () { bookActive = false; clearBook(); }
    );
  }

  // ---- Example Card 3: Expense Approvals Story
  var expCard = document.querySelector('[data-card-story="expenses"]');
  var miniApprove = document.querySelector('[data-mini-approve]');
  if (expCard && miniApprove) {
    var expTimers = [];
    var expActive = false;
    var expManual = false;

    function clearExp() { expTimers.forEach(clearTimeout); expTimers = []; }
    function setExpStep(step) {
      expCard.setAttribute('data-step', String(step));
      var done = step >= 2;
      miniApprove.classList.toggle('is-done', done);
      miniApprove.textContent = done ? '✓ Approved' : 'Approve';
    }
    function playExp(delay) {
      clearExp();
      setExpStep(0);
      var d = delay || 0;
      expTimers.push(setTimeout(function () { setExpStep(1); }, d + 650));
      expTimers.push(setTimeout(function () { setExpStep(2); }, d + 1450));
      expTimers.push(setTimeout(function () {
        if (expActive && !expManual) playExp(0);
      }, d + 5500));
    }

    miniApprove.addEventListener('click', function () {
      expManual = true;
      clearExp();
      var nextDone = !miniApprove.classList.contains('is-done');
      setExpStep(nextDone ? 2 : 0);
      track('example_card_interacted', { card_id: 'expenses', action: 'approve_toggle' });
    });

    observeMovie(
      expCard,
      function () { if (!expManual) { expActive = true; playExp(1300); } },
      function () { expActive = false; clearExp(); }
    );
  }

  // ---- Example Card 4: Branded Client Portal Story
  var portalCard = document.querySelector('[data-card-story="portal"]');
  var portalBtn = document.getElementById('portalSignoffBtn');
  var portalBadge = document.getElementById('portalBadge');
  if (portalCard && portalBadge) {
    var portalTimers = [];
    var portalActive = false;
    var portalManual = false;

    function clearPortal() { portalTimers.forEach(clearTimeout); portalTimers = []; }
    function setPortalStep(step) {
      portalCard.setAttribute('data-step', String(step));
      if (step >= 2) {
        portalBadge.textContent = '✓ Signed off';
        portalBadge.className = 'pill pill-good';
      } else if (step === 1) {
        portalBadge.textContent = 'Client viewing…';
        portalBadge.className = 'pill pill-sky';
      } else {
        portalBadge.textContent = 'In review';
        portalBadge.className = 'pill pill-gold';
      }
    }
    function playPortal(delay) {
      clearPortal();
      setPortalStep(0);
      var d = delay || 0;
      portalTimers.push(setTimeout(function () { setPortalStep(1); }, d + 750));
      portalTimers.push(setTimeout(function () { setPortalStep(2); }, d + 1700));
      portalTimers.push(setTimeout(function () {
        if (portalActive && !portalManual) playPortal(0);
      }, d + 5700));
    }

    if (portalBtn) {
      portalBtn.addEventListener('click', function () {
        portalManual = true;
        clearPortal();
        var cur = Number(portalCard.getAttribute('data-step') || '2');
        setPortalStep(cur >= 2 ? 0 : 2);
      });
    }

    observeMovie(
      portalCard,
      function () { if (!portalManual) { portalActive = true; playPortal(1850); } },
      function () { portalActive = false; clearPortal(); }
    );
  }

  // ---- Example Card 5: Inventory Tracker Story (18 -> 14 low -> PO sent)
  var invCard = document.querySelector('[data-card-story="inventory"]');
  var mugBtn = document.getElementById('mugStockBtn');
  var mugPill = document.getElementById('mugPill');
  if (invCard && mugPill) {
    var invTimers = [];
    var invActive = false;

    function clearInv() { invTimers.forEach(clearTimeout); invTimers = []; }
    function setInvStep(step) {
      invCard.setAttribute('data-step', String(step));
      if (step === 0) {
        mugPill.textContent = '28 in stock';
        mugPill.className = 'pill pill-sky mug-pill';
      } else {
        mugPill.textContent = '14 left · Low!';
        mugPill.className = 'pill pill-bad mug-pill';
      }
    }
    function playInv(delay) {
      clearInv();
      setInvStep(0);
      var d = delay || 0;
      invTimers.push(setTimeout(function () { setInvStep(1); }, d + 750));
      invTimers.push(setTimeout(function () { setInvStep(2); }, d + 1750));
      invTimers.push(setTimeout(function () {
        if (invActive) playInv(0);
      }, d + 5800));
    }

    if (mugBtn) {
      mugBtn.addEventListener('click', function () {
        invActive = !reduced;
        playInv(0);
      });
    }

    observeMovie(
      invCard,
      function () { invActive = true; playInv(2350); },
      function () { invActive = false; clearInv(); }
    );
  }

  // ---- Mini-Movie 1: Sentence -> Branded App
  var movieDraft = document.getElementById('movieDraft');
  if (movieDraft) {
    var draftApp = document.getElementById('draftApp');
    var draftIcon = document.getElementById('draftIcon');
    var draftTitle = document.getElementById('draftTitle');
    var draftDomain = document.getElementById('draftDomain');
    var draftSwatches = movieDraft.querySelectorAll('[data-draft-brand]');
    var draftBrands = [
      { key: 'berry', icon: 'M', title: 'Mug Stock · Live', domain: 'mugs.sharable.app' },
      { key: 'harbor', icon: 'H', title: 'Harbor Co. · Stock', domain: 'stock.harborco.com' },
      { key: 'sunny', icon: 'S', title: 'Sunny Roasters · Ops', domain: 'ops.sunnyroasters.co' },
      { key: 'forest', icon: 'F', title: 'FieldOps · Warehouse', domain: 'stock.fieldops.app' }
    ];
    var draftIdx = 0;
    var draftTimer = null;
    var draftManual = false;

    function applyDraftBrand(key) {
      var info = draftBrands[0];
      for (var i = 0; i < draftBrands.length; i++) {
        if (draftBrands[i].key === key) { info = draftBrands[i]; draftIdx = i; break; }
      }
      if (draftApp) {
        draftApp.setAttribute('data-brand', info.key);
        draftApp.classList.add('pop');
        setTimeout(function () { draftApp.classList.remove('pop'); }, 260);
      }
      if (draftIcon) draftIcon.textContent = info.icon;
      if (draftTitle) draftTitle.textContent = info.title;
      if (draftDomain) draftDomain.textContent = info.domain;
      draftSwatches.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-draft-brand') === info.key ? 'true' : 'false');
      });
    }

    draftSwatches.forEach(function (btn) {
      btn.addEventListener('click', function () {
        draftManual = true;
        if (draftTimer) { clearInterval(draftTimer); draftTimer = null; }
        applyDraftBrand(btn.getAttribute('data-draft-brand'));
      });
    });

    observeMovie(
      movieDraft,
      function () {
        if (draftManual) return;
        draftTimer = setInterval(function () {
          draftIdx = (draftIdx + 1) % draftBrands.length;
          applyDraftBrand(draftBrands[draftIdx].key);
        }, 2500);
      },
      function () {
        if (draftTimer) { clearInterval(draftTimer); draftTimer = null; }
      }
    );
  }

  // ---- Interactive Studio: View / Edit / Inspect (4-Floor Living Machine)
  var studios = document.querySelectorAll('[data-studio-movie]');
  studios.forEach(function (studio) {
    var modeBtns = studio.querySelectorAll('[data-studio-mode]');
    var panels = studio.querySelectorAll('[data-studio-panel]');
    var chatLabel = studio.querySelector('[data-studio-chat-label]');
    var chatUser = studio.querySelector('[data-studio-chat-user]');
    var chatAi = studio.querySelector('[data-studio-chat-ai]');
    var appShells = studio.querySelectorAll('[data-studio-app]');
    var appMarks = studio.querySelectorAll('[data-studio-mark]');
    var appTitles = studio.querySelectorAll('[data-studio-title]');
    var topAppName = studio.querySelector('[data-studio-app-name]');
    var swatches = studio.querySelectorAll('[data-studio-swatch]');
    var swapBtn = studio.querySelector('[data-studio-swap]');
    var editList = studio.querySelector('[data-studio-edit-list]');
    var editBlocks = studio.querySelectorAll('[data-studio-edit-block]');
    var editStatus = studio.querySelector('[data-studio-edit-status]');
    var dragCursor = studio.querySelector('[data-studio-drag-cursor]');
    var stack = studio.querySelector('[data-studio-stack]');
    var wireSvg = studio.querySelector('[data-studio-wire]');
    var okPath = studio.querySelector('[data-wire-ok]');
    var okBranch = studio.querySelector('[data-wire-branch]');
    var stuckPath = studio.querySelector('[data-wire-stuck]');
    var okSpark = studio.querySelector('[data-spark-ok]');
    var stuckSpark = studio.querySelector('[data-spark-stuck]');
    var stopGroup = studio.querySelector('[data-wire-stop]');
    var floors = studio.querySelectorAll('[data-studio-floor]');
    var trailBtns = studio.querySelectorAll('[data-trail-pick]');
    var readout = studio.querySelector('[data-studio-readout]');

    var curMode = studio.getAttribute('data-default-mode') || 'view';
    var curTrail = 'ok';
    var manual = false;
    var visible = false;
    var cycleTimer = null;
    var editTimers = [];
    var rafId = null;
    var sparkStart = 0;

    var brandMeta = {
      berry: { mark: 'P', title: 'Pipeline Dashboard', top: 'Sales Pipeline Dashboard' },
      sky:   { mark: 'H', title: 'Harbor Sales · Live', top: 'Harbor Sales Pipeline' },
      mint:  { mark: 'F', title: 'FieldOps · Deals', top: 'FieldOps Deal Board' },
      gold:  { mark: 'S', title: 'Sunny Co. · Revenue', top: 'Sunny Co. Revenue' }
    };

    var chatCopy = {
      view: {
        label: 'Build with AI',
        user: '“Turn our Salesforce pipeline into a live dashboard with a stage chart.”',
        ai: 'Built <span class="studio-block-ref"><i style="background:#a8329b"></i>Pipeline Dashboard</span> on live <span class="studio-block-ref"><i style="background:#1890c4"></i>Salesforce</span> data. Try it right here.'
      },
      edit: {
        label: 'Shared block language',
        user: '“Move the Opportunities table above the chart - or let me drag it.”',
        ai: 'Drag <span class="studio-block-ref"><i style="background:#a8329b"></i>Table · Opportunities</span> right on the page, or tap a color swatch to rebrand.'
      },
      inspectOk: {
        label: 'Inspect the machine',
        user: '“When an Opportunity hits Closed Won, send the order to Shopify.”',
        ai: 'Wired <span class="studio-block-ref"><i style="background:#a8329b"></i>Pipeline Dashboard</span> to <span class="studio-block-ref"><i style="background:#1890c4"></i>Send order to Shopify</span> on Floor 2, syncing straight to vaults &amp; Shopify.'
      },
      inspectStuck: {
        label: 'Inspect the machine',
        user: '“Why did the Northwind deal get stuck?”',
        ai: 'Stopped right at <span class="studio-block-ref"><i style="background:#e03760"></i>Floor 2 · Opportunities</span> because <strong>Close Date</strong> was empty. Data Vaults and Shopify stayed clean.'
      }
    };

    var floorCopy = {
      '1': '<strong>Floor 1 · Screens &amp; Summaries:</strong> Interactive dashboard, views &amp; forms people open.',
      '2': '<strong>Floor 2 · Engine Room:</strong> Validation rules, privacy shields &amp; automated workflows like <strong>Send order to Shopify</strong>.',
      '3': '<strong>Floor 3 · Data Vaults:</strong> 105 Opportunities &amp; 28 Accounts stored and synced live.',
      '4': '<strong>Floor 4 · External Systems:</strong> Two-way live sync with Salesforce and order fulfillment in Shopify.'
    };

    var trailCopy = {
      ok: '<strong>Live blue flow:</strong> Closed Won ran <strong>Send order to Shopify</strong> and synced through all 4 floors.',
      stuck: '<strong>Stopped at Floor 2 · Opportunities:</strong> Missing Close Date paused the save before reaching Data Vaults.'
    };

    function localBox(el, root) {
      var x = 0;
      var y = 0;
      var cur = el;
      while (cur && cur !== root) {
        x += cur.offsetLeft || 0;
        y += cur.offsetTop || 0;
        cur = cur.offsetParent;
      }
      var w = el.offsetWidth || 0;
      var h = el.offsetHeight || 0;
      return { cx: x + w / 2, top: y, bottom: y + h, cy: y + h / 2, w: w, h: h };
    }

    var lastWireW = 0;
    var lastWireH = 0;
    var okPathLen = 0;
    var stuckPathLen = 0;

    function updateWires(force) {
      if (!stack || !wireSvg) return;
      var W = stack.offsetWidth;
      var H = stack.offsetHeight;
      if (!W || (!force && W === lastWireW && H === lastWireH)) return;
      lastWireW = W;
      lastWireH = H;
      wireSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

      var n1 = stack.querySelector('[data-node="f1-dash"]');
      var n2Opp = stack.querySelector('[data-node="f2-opp"]');
      var n2Shop = stack.querySelector('[data-node="f2-shopify"]');
      var n3Opp = stack.querySelector('[data-node="f3-opp"]');
      var n4Sf = stack.querySelector('[data-node="f4-sf"]');
      var n4Shop = stack.querySelector('[data-node="f4-shopify"]');
      if (!n1 || !n2Opp || !n2Shop || !n3Opp || !n4Sf || !n4Shop) return;

      var b1 = localBox(n1, stack);
      var b2o = localBox(n2Opp, stack);
      var b2s = localBox(n2Shop, stack);
      var b3 = localBox(n3Opp, stack);
      var b4sf = localBox(n4Sf, stack);
      var b4sh = localBox(n4Shop, stack);

      if (okPath) {
        var dOk = [
          'M', b1.cx.toFixed(1), (b1.bottom + 1).toFixed(1),
          'C', b1.cx.toFixed(1), (b1.bottom + 16).toFixed(1),
               b2s.cx.toFixed(1), (b2s.top - 16).toFixed(1),
               b2s.cx.toFixed(1), (b2s.top - 1).toFixed(1),
          'M', b2s.cx.toFixed(1), (b2s.bottom + 1).toFixed(1),
          'C', b2s.cx.toFixed(1), (b2s.bottom + 16).toFixed(1),
               b3.cx.toFixed(1), (b3.top - 16).toFixed(1),
               b3.cx.toFixed(1), (b3.top - 1).toFixed(1),
          'M', b3.cx.toFixed(1), (b3.bottom + 1).toFixed(1),
          'C', b3.cx.toFixed(1), (b3.bottom + 16).toFixed(1),
               b4sh.cx.toFixed(1), (b4sh.top - 16).toFixed(1),
               b4sh.cx.toFixed(1), (b4sh.top - 1).toFixed(1)
        ].join(' ');
        okPath.setAttribute('d', dOk);
        try { okPathLen = okPath.getTotalLength ? okPath.getTotalLength() : 0; } catch (e) { okPathLen = 0; }
      }

      if (okBranch) {
        var dBr = [
          'M', b3.cx.toFixed(1), (b3.bottom + 1).toFixed(1),
          'C', b3.cx.toFixed(1), (b3.bottom + 16).toFixed(1),
               b4sf.cx.toFixed(1), (b4sf.top - 16).toFixed(1),
               b4sf.cx.toFixed(1), (b4sf.top - 1).toFixed(1)
        ].join(' ');
        okBranch.setAttribute('d', dBr);
      }

      if (stuckPath) {
        var stopX = b2o.cx;
        var stopY = b2o.top;
        var dStuck = [
          'M', b1.cx.toFixed(1), (b1.bottom + 1).toFixed(1),
          'C', b1.cx.toFixed(1), (b1.bottom + 16).toFixed(1),
               stopX.toFixed(1), (stopY - 18).toFixed(1),
               stopX.toFixed(1), (stopY - 1).toFixed(1)
        ].join(' ');
        stuckPath.setAttribute('d', dStuck);
        try { stuckPathLen = stuckPath.getTotalLength ? stuckPath.getTotalLength() : 0; } catch (e) { stuckPathLen = 0; }
        if (stopGroup) {
          stopGroup.setAttribute('transform', 'translate(' + stopX.toFixed(1) + ',' + stopY.toFixed(1) + ')');
        }
      }

      placeStaticSparks();
    }

    function placeStaticSparks() {
      try {
        if (okPath && okSpark && okPathLen > 0) {
          var p1 = okPath.getPointAtLength(okPathLen * 0.56);
          okSpark.setAttribute('cx', p1.x.toFixed(1));
          okSpark.setAttribute('cy', p1.y.toFixed(1));
        }
        if (stuckPath && stuckSpark && stuckPathLen > 0) {
          var p2 = stuckPath.getPointAtLength(stuckPathLen * 0.86);
          stuckSpark.setAttribute('cx', p2.x.toFixed(1));
          stuckSpark.setAttribute('cy', p2.y.toFixed(1));
        }
      } catch (e) {}
    }

    function stopSparkLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tickSpark(now) {
      if (!visible || curMode !== 'inspect' || reduced) {
        rafId = null;
        return;
      }
      if (!sparkStart) sparkStart = now;
      var elapsed = now - sparkStart;
      try {
        if (curTrail === 'ok' && okPath && okSpark && okPathLen > 0) {
          var t = (elapsed % 2400) / 2400;
          var pt = okPath.getPointAtLength(t * okPathLen);
          okSpark.setAttribute('cx', pt.x.toFixed(1));
          okSpark.setAttribute('cy', pt.y.toFixed(1));
        } else if (curTrail === 'stuck' && stuckPath && stuckSpark && stuckPathLen > 0) {
          var phase = (elapsed % 1800) / 1800;
          var st = Math.min(phase / 0.62, 1);
          var spt = stuckPath.getPointAtLength(st * stuckPathLen);
          stuckSpark.setAttribute('cx', spt.x.toFixed(1));
          stuckSpark.setAttribute('cy', spt.y.toFixed(1));
        }
      } catch (e) {}
      rafId = requestAnimationFrame(tickSpark);
    }

    function startSparkLoop() {
      if (reduced || !visible || curMode !== 'inspect') return;
      if (!rafId) {
        sparkStart = 0;
        rafId = requestAnimationFrame(tickSpark);
      }
    }

    function setChat(key) {
      var c = chatCopy[key];
      if (!c) return;
      if (chatLabel) chatLabel.textContent = c.label;
      if (chatUser) chatUser.textContent = c.user;
      if (chatAi) chatAi.innerHTML = c.ai;
    }

    function highlightFlowNodes(trail) {
      if (!stack) return;
      var nodes = stack.querySelectorAll('[data-node]');
      nodes.forEach(function (n) { n.classList.remove('is-flow-hit'); });
      if (trail === 'ok') {
        ['f1-dash', 'f2-shopify', 'f3-opp', 'f4-sf', 'f4-shopify'].forEach(function (id) {
          var el = stack.querySelector('[data-node="' + id + '"]');
          if (el) el.classList.add('is-flow-hit');
        });
      }
    }

    function setTrail(trail) {
      curTrail = trail;
      if (stack) stack.setAttribute('data-trail', trail);
      trailBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-trail-pick') === trail ? 'true' : 'false');
      });
      floors.forEach(function (f) {
        var num = f.getAttribute('data-studio-floor');
        f.classList.toggle('is-lit', trail === 'stuck' ? num === '2' : false);
      });
      highlightFlowNodes(trail);
      if (readout && trailCopy[trail]) readout.innerHTML = trailCopy[trail];
      if (curMode === 'inspect') {
        setChat(trail === 'stuck' ? 'inspectStuck' : 'inspectOk');
      }
      sparkStart = 0;
      startSparkLoop();
    }

    function clearEditDemo() {
      editTimers.forEach(clearTimeout);
      editTimers = [];
      if (dragCursor) dragCursor.classList.remove('is-show');
      if (editList) {
        editList.querySelectorAll('[data-studio-edit-block]').forEach(function (el) {
          el.classList.remove('is-dragging');
          el.style.transition = '';
          el.style.transform = '';
        });
      }
      if (editStatus) {
        editStatus.textContent = 'Design Mode';
        editStatus.className = 'pill pill-sky';
      }
    }

    function animateEditSwap(withCursor) {
      if (!editList) return;
      var items = editList.querySelectorAll('[data-studio-edit-block]');
      if (items.length < 2) return;
      var topEl = items[0];
      var botEl = items[1];

      if (reduced) {
        editList.insertBefore(botEl, topEl);
        editBlocks.forEach(function (x) { x.classList.toggle('is-selected', x === botEl); });
        return;
      }

      var listTop = editList.getBoundingClientRect().top;
      var bTop = topEl.getBoundingClientRect();
      var bBot = botEl.getBoundingClientRect();
      var startCursorY = bBot.top - listTop + 2;

      function runFlip() {
        var fTop = topEl.getBoundingClientRect();
        var fBot = botEl.getBoundingClientRect();

        editBlocks.forEach(function (x) { x.classList.toggle('is-selected', x === botEl); });
        botEl.classList.add('is-dragging');
        if (editStatus) {
          editStatus.textContent = 'Reordering…';
          editStatus.className = 'pill pill-gold';
        }

        // Move bottom block above top block in DOM, then FLIP-animate both smoothly
        editList.insertBefore(botEl, topEl);
        var lTop = topEl.getBoundingClientRect();
        var lBot = botEl.getBoundingClientRect();

        var dyTop = fTop.top - lTop.top;
        var dyBot = fBot.top - lBot.top;

        topEl.style.transition = 'none';
        botEl.style.transition = 'none';
        topEl.style.transform = 'translateY(' + dyTop.toFixed(1) + 'px)';
        botEl.style.transform = 'translateY(' + dyBot.toFixed(1) + 'px) scale(1.015)';
        void editList.offsetWidth;

        topEl.style.transition = 'transform 540ms cubic-bezier(0.22, 1, 0.36, 1)';
        botEl.style.transition = 'transform 540ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease';
        topEl.style.transform = 'translateY(0)';
        botEl.style.transform = 'translateY(0) scale(1.015)';

        if (withCursor && dragCursor) {
          var endCursorY = lBot.top - listTop + 2;
          dragCursor.style.transform = 'translateY(' + endCursorY.toFixed(1) + 'px) scale(0.92)';
        }

        editTimers.push(setTimeout(function () {
          botEl.style.transform = 'translateY(0) scale(1)';
          botEl.classList.remove('is-dragging');
          if (editStatus) {
            editStatus.textContent = '✓ Saved to draft';
            editStatus.className = 'pill pill-good';
          }
          if (withCursor && dragCursor) {
            dragCursor.style.transform = 'translateY(' + (lBot.top - listTop + 2).toFixed(1) + 'px) scale(1)';
          }
        }, 560));

        editTimers.push(setTimeout(function () {
          topEl.style.transition = '';
          botEl.style.transition = '';
          topEl.style.transform = '';
          botEl.style.transform = '';
          if (dragCursor) dragCursor.classList.remove('is-show');
        }, 980));
      }

      if (withCursor && dragCursor) {
        dragCursor.style.transition = 'none';
        dragCursor.style.transform = 'translateY(' + (startCursorY + 18).toFixed(1) + 'px) scale(1)';
        void dragCursor.offsetWidth;
        dragCursor.style.transition = '';
        dragCursor.classList.add('is-show');
        editTimers.push(setTimeout(function () {
          dragCursor.style.transform = 'translateY(' + startCursorY.toFixed(1) + 'px) scale(0.92)';
        }, 40));
        editTimers.push(setTimeout(runFlip, 360));
      } else {
        runFlip();
      }
    }

    function scheduleEditDemo() {
      clearEditDemo();
      if (reduced || !visible || curMode !== 'edit') return;
      editTimers.push(setTimeout(function () {
        if (visible && curMode === 'edit') {
          animateEditSwap(true);
        }
      }, 650));
    }

    function setMode(mode) {
      curMode = mode;
      modeBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-studio-mode') === mode ? 'true' : 'false');
      });
      panels.forEach(function (p) {
        var active = p.getAttribute('data-studio-panel') === mode;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      if (mode === 'inspect') {
        clearEditDemo();
        setChat(curTrail === 'stuck' ? 'inspectStuck' : 'inspectOk');
        startSparkLoop();
      } else if (mode === 'edit') {
        stopSparkLoop();
        setChat('edit');
        scheduleEditDemo();
      } else {
        clearEditDemo();
        stopSparkLoop();
        setChat(mode);
      }
    }

    function stopAuto() {
      manual = true;
      if (!reduced && !visible) {
        visible = true;
        studio.classList.add('is-in-view');
      }
      if (cycleTimer) {
        clearInterval(cycleTimer);
        cycleTimer = null;
      }
    }

    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        stopAuto();
        var mode = b.getAttribute('data-studio-mode');
        track('studio_interacted', { action: 'mode_switch', value: mode });
        setMode(mode);
      });
    });

    swatches.forEach(function (s) {
      s.addEventListener('click', function () {
        stopAuto();
        var val = s.getAttribute('data-studio-swatch');
        track('studio_interacted', { action: 'swatch', value: val });
        var meta = brandMeta[val] || brandMeta.berry;
        swatches.forEach(function (x) {
          x.setAttribute('aria-pressed', x === s ? 'true' : 'false');
        });
        appShells.forEach(function (sh) {
          sh.setAttribute('data-accent', val);
          sh.classList.add('is-pop');
          setTimeout(function () { sh.classList.remove('is-pop'); }, 260);
        });
        appMarks.forEach(function (m) { m.textContent = meta.mark; });
        appTitles.forEach(function (t) { t.textContent = meta.title; });
        if (topAppName) topAppName.textContent = meta.top;
      });
    });

    if (swapBtn && editList) {
      swapBtn.addEventListener('click', function () {
        stopAuto();
        clearEditDemo();
        track('studio_interacted', { action: 'reorder', value: 'swap' });
        animateEditSwap(false);
      });
    }

    editBlocks.forEach(function (blk) {
      blk.addEventListener('click', function () {
        stopAuto();
        editBlocks.forEach(function (x) { x.classList.remove('is-selected'); });
        blk.classList.add('is-selected');
        var name = blk.getAttribute('data-studio-edit-block');
        track('studio_interacted', { action: 'block_select', value: name });
        if (chatAi) {
          chatAi.innerHTML = 'Selected <span class="studio-block-ref"><i style="background:#a8329b"></i>' + name + '</span>. Tweak it directly, or ask AI to change just this block.';
        }
      });
    });

    trailBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        stopAuto();
        var trail = b.getAttribute('data-trail-pick');
        track('studio_interacted', { action: 'trail_pick', value: trail });
        setTrail(trail);
      });
    });

    floors.forEach(function (f) {
      f.addEventListener('click', function (e) {
        stopAuto();
        var pickBtn = e.target.closest ? e.target.closest('[data-trail-trigger]') : null;
        if (pickBtn) {
          setTrail(pickBtn.getAttribute('data-trail-trigger'));
          return;
        }
        var num = f.getAttribute('data-studio-floor');
        floors.forEach(function (x) { x.classList.toggle('is-lit', x === f); });
        if (readout && floorCopy[num]) readout.innerHTML = floorCopy[num];
      });
    });

    // Initial layout & responsive wire recalculation (Inspect stays laid out in grid, never display:none)
    setTrail('ok');
    setMode(curMode);
    updateWires();
    if ('ResizeObserver' in window && stack) {
      var ro = new ResizeObserver(function () {
        updateWires();
      });
      ro.observe(stack);
    } else {
      window.addEventListener('resize', function () {
        updateWires();
      });
    }

    // Calm scroll-triggered auto-cycle: do not start until the studio window is visibly on screen
    var seq = [
      { mode: 'view',    trail: 'ok' },
      { mode: 'edit',    trail: 'ok' },
      { mode: 'inspect', trail: 'ok' },
      { mode: 'inspect', trail: 'stuck' }
    ];
    var seqIdx = 0;

    function onStudioEnter() {
      if (visible) return;
      visible = true;
      studio.classList.add('is-in-view');
      if (!lastWireW) updateWires();
      if (curMode === 'inspect') {
        startSparkLoop();
      }
      if (manual || reduced) return;
      if (cycleTimer) clearInterval(cycleTimer);
      cycleTimer = setInterval(function () {
        if (manual || !visible) return;
        seqIdx = (seqIdx + 1) % seq.length;
        var step = seq[seqIdx];
        if (step.mode === curMode) {
          setTrail(step.trail);
        } else {
          curTrail = step.trail;
          if (stack) stack.setAttribute('data-trail', step.trail);
          trailBtns.forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-trail-pick') === step.trail ? 'true' : 'false');
          });
          floors.forEach(function (f) {
            var num = f.getAttribute('data-studio-floor');
            f.classList.toggle('is-lit', step.trail === 'stuck' ? num === '2' : false);
          });
          highlightFlowNodes(step.trail);
          if (readout && trailCopy[step.trail]) readout.innerHTML = trailCopy[step.trail];
          setMode(step.mode);
        }
      }, 4200);
    }

    function onStudioLeave() {
      if (!visible) return;
      visible = false;
      studio.classList.remove('is-in-view');
      clearEditDemo();
      stopSparkLoop();
      if (cycleTimer) {
        clearInterval(cycleTimer);
        cycleTimer = null;
      }
    }

    if (!reduced) {
      var watchTarget = studio.querySelector('.movie-win') || studio;
      if ('IntersectionObserver' in window) {
        var enterRatio = window.innerHeight < 680 ? 0.35 : 0.55;
        var studioIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.intersectionRatio >= enterRatio) {
              onStudioEnter();
            } else if (!entry.isIntersecting || entry.intersectionRatio < 0.12) {
              onStudioLeave();
            }
          });
        }, { threshold: [0, 0.12, 0.35, 0.55] });
        studioIo.observe(watchTarget);
      } else {
        onStudioEnter();
      }
    }
  });

  // ---- Mini-Movie 3: Slack Unfurl Silent Film
  var movieSlack = document.getElementById('movieSlack');
  if (movieSlack) {
    var slackBtn = document.getElementById('slackMovieApprove');
    var slackReplay = movieSlack.querySelector('[data-replay="slack"]');
    var slackTimers = [];
    var slackActive = false;

    function clearSlackTimers() {
      slackTimers.forEach(clearTimeout);
      slackTimers = [];
    }

    function setSlackStep(step) {
      movieSlack.setAttribute('data-step', String(step));
      if (slackBtn) slackBtn.textContent = step >= 4 ? '✓ Approved' : 'Approve';
    }

    function playSlack() {
      clearSlackTimers();
      setSlackStep(0);
      slackTimers.push(setTimeout(function () { setSlackStep(1); }, 380));
      slackTimers.push(setTimeout(function () { setSlackStep(2); }, 1180));
      slackTimers.push(setTimeout(function () { setSlackStep(3); }, 2180));
      slackTimers.push(setTimeout(function () { setSlackStep(4); }, 2920));
      slackTimers.push(setTimeout(function () {
        if (slackActive) playSlack();
      }, 6100));
    }

    if (slackBtn) {
      slackBtn.addEventListener('click', function () {
        track('stage_interacted', { stage: 'slack', action: 'approve' });
        clearSlackTimers();
        setSlackStep(4);
        if (!reduced) {
          slackTimers.push(setTimeout(function () {
            if (slackActive) playSlack();
          }, 3400));
        }
      });
    }
    if (slackReplay) {
      slackReplay.addEventListener('click', function () {
        slackActive = !reduced;
        playSlack();
      });
    }

    observeMovie(
      movieSlack,
      function () { slackActive = true; playSlack(); },
      function () { slackActive = false; clearSlackTimers(); }
    );
  }

  // ---- Mini-Movie 4: AI Builds a Shared CRM
  var movieAi = document.getElementById('movieAi');
  if (movieAi) {
    var aiBuildText = document.getElementById('aiBuildText');
    var aiCheersBtn = document.getElementById('aiCheersBtn');
    var aiReplay = movieAi.querySelector('[data-replay="ai"]');
    var aiTimers = [];
    var aiActive = false;

    function clearAiTimers() {
      aiTimers.forEach(clearTimeout);
      aiTimers = [];
    }

    function setAiStep(step) {
      movieAi.setAttribute('data-step', String(step));
      if (aiBuildText) {
        aiBuildText.textContent = step >= 3 ? '✓ CRM ready' : 'Building CRM…';
      }
    }

    function playAi() {
      clearAiTimers();
      setAiStep(0);
      aiTimers.push(setTimeout(function () { setAiStep(1); }, 350));
      aiTimers.push(setTimeout(function () { setAiStep(2); }, 1700));
      aiTimers.push(setTimeout(function () {
        if (aiBuildText && movieAi.getAttribute('data-step') === '2') {
          aiBuildText.textContent = 'Adding Contacts & Deals…';
        }
      }, 3150));
      aiTimers.push(setTimeout(function () { setAiStep(3); }, 4650));
      aiTimers.push(setTimeout(function () { setAiStep(4); }, 5650));
      aiTimers.push(setTimeout(function () { setAiStep(5); }, 7100));
      aiTimers.push(setTimeout(function () {
        if (aiActive) playAi();
      }, 14500));
    }

    if (aiCheersBtn) {
      aiCheersBtn.addEventListener('click', function () {
        aiCheersBtn.classList.add('is-pop');
        setTimeout(function () { aiCheersBtn.classList.remove('is-pop'); }, 260);
      });
    }
    if (aiReplay) {
      aiReplay.addEventListener('click', function () {
        aiActive = !reduced;
        playAi();
      });
    }

    observeMovie(
      movieAi,
      function () { aiActive = true; playAi(); },
      function () { aiActive = false; clearAiTimers(); }
    );
  }

  // ---- Mini-Movie 5: Already in Your Pocket (Phone + App Store)
  var movieMobile = document.getElementById('movieMobile');
  if (movieMobile) {
    var checkinBtn = document.getElementById('mobileCheckinBtn');
    var getPill = document.getElementById('mobileGetPill');
    var mobileTimers = [];
    var mobileActive = false;

    function clearMobileTimers() {
      mobileTimers.forEach(clearTimeout);
      mobileTimers = [];
    }

    function setMobileStep(step) {
      movieMobile.setAttribute('data-step', String(step));
      if (checkinBtn) {
        checkinBtn.textContent = step >= 2 ? '✓ Checked in · 9:42 AM' : 'Tap to Check in';
      }
      if (getPill) {
        getPill.textContent = step >= 3 ? 'OPEN' : 'GET';
      }
    }

    function playMobile() {
      clearMobileTimers();
      setMobileStep(1);
      mobileTimers.push(setTimeout(function () { setMobileStep(2); }, 1500));
      mobileTimers.push(setTimeout(function () { setMobileStep(3); }, 2900));
      mobileTimers.push(setTimeout(function () {
        if (mobileActive) playMobile();
      }, 5900));
    }

    if (checkinBtn) {
      checkinBtn.addEventListener('click', function () {
        clearMobileTimers();
        var cur = Number(movieMobile.getAttribute('data-step') || '1');
        setMobileStep(cur >= 2 ? 1 : 3);
      });
    }

    observeMovie(
      movieMobile,
      function () { mobileActive = true; playMobile(); },
      function () { mobileActive = false; clearMobileTimers(); }
    );
  }

  // ---- Mini-Movie 6: Two-Way Data Ping-Pong
  var movieSync = document.getElementById('movieSync');
  if (movieSync) {
    var syncSrcSf = document.getElementById('syncSrcSf');
    var syncKpi = document.getElementById('syncKpi');
    var syncLabel = document.getElementById('syncLabel');
    var syncReplay = movieSync.querySelector('[data-replay="sync"]');
    var syncTimers = [];
    var syncActive = false;

    function clearSyncTimers() {
      syncTimers.forEach(clearTimeout);
      syncTimers = [];
    }

    function setSyncStep(step) {
      movieSync.setAttribute('data-step', String(step));
      if (syncSrcSf) {
        syncSrcSf.classList.toggle('is-active', step === 1 || step === 2);
        syncSrcSf.classList.toggle('is-back', step === 3);
      }
      if (syncKpi) {
        syncKpi.textContent = step >= 2 ? '$402K' : '$384K';
      }
      if (syncLabel) {
        if (step === 0) syncLabel.textContent = 'Listening to Salesforce…';
        else if (step === 1) syncLabel.textContent = 'New $18K deal closed…';
        else if (step === 2) syncLabel.textContent = '+$18K deal synced live';
        else syncLabel.textContent = '✓ Edit written back';
      }
    }

    function playSync() {
      clearSyncTimers();
      setSyncStep(0);
      syncTimers.push(setTimeout(function () { setSyncStep(1); }, 550));
      syncTimers.push(setTimeout(function () { setSyncStep(2); }, 1350));
      syncTimers.push(setTimeout(function () { setSyncStep(3); }, 2750));
      syncTimers.push(setTimeout(function () {
        if (syncActive) playSync();
      }, 5600));
    }

    if (syncReplay) {
      syncReplay.addEventListener('click', function () {
        syncActive = !reduced;
        playSync();
      });
    }

    observeMovie(
      movieSync,
      function () { syncActive = true; playSync(); },
      function () { syncActive = false; clearSyncTimers(); }
    );
  }

  // =========================================================================
  // Subpage Mini-Movies (/product, /platform, /security, /pricing)
  // =========================================================================

  // ---- /product: Reusable Building Blocks Auto-Upgrade
  var movieBlocks = document.getElementById('movieBlocks');
  if (movieBlocks) {
    var blockBadges = movieBlocks.querySelectorAll('[data-block-ver]');
    var blockNote = document.getElementById('blockNote');
    var blockBtn = document.getElementById('blockUpgradeBtn');
    var blockTimers = [];
    var blockActive = false;

    function clearBlocks() { blockTimers.forEach(clearTimeout); blockTimers = []; }
    function setBlockStep(step) {
      movieBlocks.setAttribute('data-step', String(step));
      blockBadges.forEach(function (el) {
        if (step >= 2) {
          el.textContent = '✓ v2.4 · Live';
          el.className = 'pill pill-good';
        } else if (step === 1) {
          el.textContent = 'Upgrading…';
          el.className = 'pill pill-sky';
        } else {
          el.textContent = el.getAttribute('data-block-ver');
          el.className = 'pill pill-gold';
        }
      });
      if (blockNote) {
        blockNote.textContent = step >= 2
          ? 'All 3 blocks upgraded · Zero downtime'
          : step === 1 ? 'Applying platform patch v2.4…' : 'New platform update ready';
      }
    }
    function playBlocks() {
      clearBlocks();
      setBlockStep(0);
      blockTimers.push(setTimeout(function () { setBlockStep(1); }, 850));
      blockTimers.push(setTimeout(function () { setBlockStep(2); }, 1850));
      blockTimers.push(setTimeout(function () { if (blockActive) playBlocks(); }, 5400));
    }
    if (blockBtn) {
      blockBtn.addEventListener('click', function () {
        blockActive = !reduced;
        playBlocks();
      });
    }
    observeMovie(
      movieBlocks,
      function () { blockActive = true; playBlocks(); },
      function () { blockActive = false; clearBlocks(); }
    );
  }

  // ---- /product: Dedicated Governance Vault & Masking
  var movieVault = document.getElementById('movieVault');
  if (movieVault) {
    var vaultPii = document.getElementById('vaultPiiVal');
    var vaultNote = document.getElementById('vaultNote');
    var vaultReplay = movieVault.querySelector('[data-replay="vault"]');
    var vaultTimers = [];
    var vaultActive = false;

    function clearVault() { vaultTimers.forEach(clearTimeout); vaultTimers = []; }
    function setVaultStep(step) {
      movieVault.setAttribute('data-step', String(step));
      if (vaultPii) {
        vaultPii.textContent = step >= 2 ? '🔒 ••-••••••• Masked' : '84-2910482 (Internal)';
        vaultPii.className = step >= 2 ? 'pill pill-good mono' : 'pill pill-bad mono';
      }
      if (vaultNote) {
        vaultNote.textContent = step >= 2
          ? 'Guest share safe · PII masked automatically'
          : step === 1 ? 'External link opened · Checking rules…' : 'Internal workspace view';
      }
    }
    function playVault() {
      clearVault();
      setVaultStep(0);
      vaultTimers.push(setTimeout(function () { setVaultStep(1); }, 950));
      vaultTimers.push(setTimeout(function () { setVaultStep(2); }, 1950));
      vaultTimers.push(setTimeout(function () { if (vaultActive) playVault(); }, 5500));
    }
    if (vaultReplay) {
      vaultReplay.addEventListener('click', function () {
        vaultActive = !reduced;
        playVault();
      });
    }
    observeMovie(
      movieVault,
      function () { vaultActive = true; playVault(); },
      function () { vaultActive = false; clearVault(); }
    );
  }

  // ---- /product: Surround & Replace 3-Beat Flow
  var movieMigrate = document.getElementById('movieMigrate');
  if (movieMigrate) {
    var migCards = movieMigrate.querySelectorAll('[data-mig-step]');
    var migIdx = 0;
    var migTimer = null;
    var migManual = false;

    function setMig(idx) {
      migIdx = idx;
      migCards.forEach(function (c, i) {
        c.classList.toggle('is-lit', i === idx);
      });
    }
    migCards.forEach(function (c, i) {
      c.addEventListener('click', function () {
        migManual = true;
        if (migTimer) { clearInterval(migTimer); migTimer = null; }
        setMig(i);
      });
    });
    observeMovie(
      movieMigrate,
      function () {
        if (migManual) return;
        setMig(0);
        migTimer = setInterval(function () {
          setMig((migIdx + 1) % migCards.length);
        }, 2300);
      },
      function () { if (migTimer) { clearInterval(migTimer); migTimer = null; } }
    );
  }

  // ---- /platform: One Governed Door interactive surface tracer
  var movieGate = document.getElementById('movieGate');
  if (movieGate) {
    var gateTabs = movieGate.querySelectorAll('[data-gate-surface]');
    var gateReq = document.getElementById('gateReq');
    var gateBadge = document.getElementById('gateBadge');
    var gateRule = document.getElementById('gateRule');
    var gateTrail = document.getElementById('gateTrail');
    var gateTrace = document.getElementById('gateTrace');
    var gateData = {
      web: {
        req: 'GET /apps/crm/deal',
        badge: '200 OK',
        tone: 'pill pill-good',
        rule: 'Role: sales_rep · Postgres RLS owner == currentUser · internal view allowed',
        trail: 'trl_01jf8x3k · channel: ui'
      },
      slack: {
        req: 'POST /slack/actions/approve',
        badge: 'Approved',
        tone: 'pill pill-good',
        rule: 'Verified Slack identity mapped to workspace role · lifecycle approval gate passed',
        trail: 'trl_01jf8x4m · channel: slack'
      },
      rest: {
        req: 'PATCH /v1/deal/rec_01jf',
        badge: 'ETag "5"',
        tone: 'pill pill-sky',
        rule: 'Bearer swk_… · If-Match "4" · Sharable-Contract: 1 · CEL validations passed',
        trail: 'trl_01jf8x5p · channel: api'
      },
      mcp: {
        req: 'MCP update_record (OAuth 2.1)',
        badge: 'Confirm held',
        tone: 'pill pill-gold',
        rule: 'Untrusted-Content Guard (D24) armed · write routed to Human Confirmation Proposal',
        trail: 'trl_01jf8x6q · channel: mcp'
      },
      export: {
        req: 'POST /v1/_exports (Parquet)',
        badge: 'PII masked',
        tone: 'pill pill-sky',
        rule: 'Export Data rule applied · tax_id masked automatically · logged in workspace audit',
        trail: 'trl_01jf8x7r · channel: export'
      }
    };
    var gateKeys = ['web', 'slack', 'rest', 'mcp', 'export'];
    var gateIdx = 0;
    var gateTimer = null;
    var gateManual = false;

    function setGateSurface(key) {
      var d = gateData[key];
      if (!d) return;
      gateTabs.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-gate-surface') === key ? 'true' : 'false');
      });
      if (gateReq) gateReq.textContent = d.req;
      if (gateBadge) {
        gateBadge.textContent = d.badge;
        gateBadge.className = d.tone;
      }
      if (gateRule) gateRule.textContent = d.rule;
      if (gateTrail) gateTrail.textContent = d.trail;
      if (gateTrace) {
        gateTrace.classList.remove('is-pulse');
        void gateTrace.offsetWidth;
        gateTrace.classList.add('is-pulse');
      }
    }

    gateTabs.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        gateManual = true;
        if (gateTimer) { clearInterval(gateTimer); gateTimer = null; }
        gateIdx = i;
        setGateSurface(btn.getAttribute('data-gate-surface'));
      });
    });

    observeMovie(
      movieGate,
      function () {
        if (gateManual) return;
        setGateSurface(gateKeys[gateIdx]);
        gateTimer = setInterval(function () {
          gateIdx = (gateIdx + 1) % gateKeys.length;
          setGateSurface(gateKeys[gateIdx]);
        }, 2800);
      },
      function () { if (gateTimer) { clearInterval(gateTimer); gateTimer = null; } }
    );
  }

  // ---- /platform: Live YAML -> Surfaces highlighter
  var movieYaml = document.getElementById('movieYaml');
  if (movieYaml) {
    var yLines = movieYaml.querySelectorAll('[data-yaml-group]');
    var yChips = movieYaml.querySelectorAll('[data-yaml-chip]');
    var yNote = document.getElementById('yamlNote');
    var yNotes = {
      schema: 'Validated against schemas.sharable.work/v1 with pinned sharable.lock.yaml and generated TRANSPARENCY.md.',
      mcp: 'One flag turns on caller-scoped OpenAPI 3.1 REST endpoints and an OAuth 2.1 App MCP server.',
      rls: 'Declarative rowFilter compiles straight to Postgres RLS across web UI, Slack, REST, exports, and AI.'
    };
    var yGroups = Array.prototype.map.call(yChips, function (c) {
      return c.getAttribute('data-yaml-chip');
    }).filter(Boolean);
    var yIdx = 0;
    var yTimer = null;

    function setYamlGroup(name) {
      yLines.forEach(function (l) {
        l.classList.toggle('is-hl', l.getAttribute('data-yaml-group') === name);
      });
      yChips.forEach(function (c) {
        c.classList.toggle('is-on', c.getAttribute('data-yaml-chip') === name);
      });
      if (yNote && yNotes[name]) {
        yNote.textContent = yNotes[name];
      }
    }
    yChips.forEach(function (c, i) {
      c.addEventListener('click', function () {
        if (yTimer) { clearInterval(yTimer); yTimer = null; }
        yIdx = i;
        setYamlGroup(c.getAttribute('data-yaml-chip'));
      });
    });
    observeMovie(
      movieYaml,
      function () {
        if (!yGroups.length) return;
        setYamlGroup(yGroups[0]);
        yTimer = setInterval(function () {
          yIdx = (yIdx + 1) % yGroups.length;
          setYamlGroup(yGroups[yIdx]);
        }, 2600);
      },
      function () { if (yTimer) { clearInterval(yTimer); yTimer = null; } }
    );
  }

  // ---- /security: Animated Lovable App Risk Scanner
  var movieScan = document.getElementById('movieScan');
  if (movieScan) {
    var scanStatus = document.getElementById('scanStatus');
    var scanReplay = movieScan.querySelector('[data-replay="scan"]');
    var scanTimers = [];
    var scanActive = false;

    function clearScan() { scanTimers.forEach(clearTimeout); scanTimers = []; }
    function setScanStep(step) {
      movieScan.setAttribute('data-step', String(step));
      if (scanStatus) {
        if (step === 0) { scanStatus.textContent = 'Scanning routes…'; scanStatus.className = 'pill pill-sky'; }
        else if (step === 1) { scanStatus.textContent = '4 risks found'; scanStatus.className = 'pill pill-bad'; }
        else { scanStatus.textContent = 'Migration ready'; scanStatus.className = 'pill pill-good'; }
      }
    }
    function playScan() {
      clearScan();
      setScanStep(0);
      scanTimers.push(setTimeout(function () { setScanStep(1); }, 850));
      scanTimers.push(setTimeout(function () { setScanStep(2); }, 2250));
      scanTimers.push(setTimeout(function () { if (scanActive) playScan(); }, 6000));
    }
    if (scanReplay) {
      scanReplay.addEventListener('click', function () {
        scanActive = !reduced;
        playScan();
      });
    }
    observeMovie(
      movieScan,
      function () { scanActive = true; playScan(); },
      function () { scanActive = false; clearScan(); }
    );
  }

  // ---- /pricing: Annual / Monthly billing toggle
  var billingBtns = document.querySelectorAll('[data-billing-cycle]');
  if (billingBtns.length) {
    var priceEls = document.querySelectorAll('[data-price-annual]');
    var billedEls = document.querySelectorAll('[data-billed-annual]');
    var planCtas = document.querySelectorAll('[data-plan-cta]');

    function applyBillingCycle(cycle) {
      var mode = cycle === 'monthly' ? 'monthly' : 'annual';
      billingBtns.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-billing-cycle') === mode ? 'true' : 'false');
      });
      priceEls.forEach(function (el) {
        var val = el.getAttribute(mode === 'monthly' ? 'data-price-monthly' : 'data-price-annual');
        if (val) el.textContent = val;
      });
      billedEls.forEach(function (el) {
        var val = el.getAttribute(mode === 'monthly' ? 'data-billed-monthly' : 'data-billed-annual');
        if (val !== null) el.textContent = val;
      });
      planCtas.forEach(function (link) {
        var plan = link.getAttribute('data-plan-cta');
        if (!plan) return;
        var base = link.getAttribute('data-plan-authed') === 'true'
          ? APP_ORIGIN + '/billing'
          : APP_ORIGIN + '/sign-up';
        link.setAttribute('href', base + '?plan=' + encodeURIComponent(plan) + '&billing=' + mode);
      });
    }

    billingBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cycle = btn.getAttribute('data-billing-cycle');
        track('pricing_billing_toggled', { cycle: cycle });
        applyBillingCycle(cycle);
      });
    });
  }

  // ---- /pricing: Animated Token Meter vs. Fixed Rate
  var movieMeter = document.getElementById('movieMeter');
  if (movieMeter) {
    var burnNum = document.getElementById('meterBurnNum');
    var burnSub = document.getElementById('meterBurnSub');
    var burnBox = document.getElementById('meterBurnBox');
    var meterSteps = [
      { n: '$14', s: 'Prompt 1: Build the tracker' },
      { n: '$48', s: 'Prompt 9: Move two columns' },
      { n: '$112', s: 'Prompt 22: Fix broken auth' },
      { n: '$184?!', s: 'Prompt 37: Still tweaking UI' }
    ];
    var mIdx = 0;
    var mTimer = null;

    function setMeter(i) {
      var st = meterSteps[i % meterSteps.length];
      if (burnNum) burnNum.textContent = st.n;
      if (burnSub) burnSub.textContent = st.s;
      if (burnBox) burnBox.classList.toggle('is-spike', i === meterSteps.length - 1);
    }
    observeMovie(
      movieMeter,
      function () {
        mIdx = 0;
        setMeter(0);
        mTimer = setInterval(function () {
          mIdx = (mIdx + 1) % meterSteps.length;
          setMeter(mIdx);
        }, 1600);
      },
      function () { if (mTimer) { clearInterval(mTimer); mTimer = null; } }
    );
  }
})();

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
    meta.content = theme === 'dark' ? '#160c1a' : '#faf7f5';
  }

  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next);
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

  // ---- Hero PromptInput (mirrors sharablework/platform packages/web/src/Landing.tsx)
  var form = document.getElementById('heroPromptForm');
  var input = document.getElementById('heroPromptInput');
  var hint = document.getElementById('heroPromptHint');
  var submitBtn = document.getElementById('heroPromptSubmit');
  if (!form || !input) return;

  var LEAD = 'Ask Sharable to build an app that ';
  var TAKEN = 'Build an app that ';
  var IDEAS = [
    'replaces the expenses spreadsheet nobody wants to open',
    'lets clients book a time, then reminds them so they show up',
    'turns our Salesforce pipeline into a live dashboard',
    'collects team requests so they stop arriving by DM',
    'tracks candidates and who still owes interview feedback',
    'warns me before we run out of the 12oz mugs',
    'keeps the launch plan in one place, with owners and dates'
  ];

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Phones and tablets have no Tab key, so the hint offers a tappable "Use this idea" instead.
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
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

  function acceptIdea() {
    input.value = TAKEN + currentIdea();
    resize();
    updateControls();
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

  function goToApp(promptText) {
    var q = (promptText || '').trim();
    var target = isAuthed() ? APP_ORIGIN + '/' : APP_ORIGIN + '/sign-up';
    if (q) target += '?prompt=' + encodeURIComponent(q);
    location.assign(target);
  }

  var typingPulseTimer = null;
  function pulsePetals() {
    form.classList.add('is-typing');
    if (typingPulseTimer) clearTimeout(typingPulseTimer);
    typingPulseTimer = setTimeout(function () {
      form.classList.remove('is-typing');
    }, 340);
  }

  input.addEventListener('input', function () {
    resize();
    updateControls();
    pulsePetals();
    if (input.value.length > 0 && timer) {
      clearTimeout(timer);
      timer = null;
    } else if (input.value.length === 0 && !timer) {
      tick();
    }
  });

  // Colorful "steal an idea" hero chips
  var fillChips = document.querySelectorAll('[data-fill-prompt]');
  fillChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var text = chip.getAttribute('data-fill-prompt');
      if (!text) return;
      input.value = text;
      resize();
      updateControls();
      pulsePetals();
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (!coarse) input.focus();
    });
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && !e.shiftKey && input.value.length === 0) {
      e.preventDefault();
      acceptIdea();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.value.trim()) goToApp(input.value);
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value.trim()) goToApp(input.value);
  });

  // Touch: tapping "Use this idea" in the hint accepts the idea on screen. The textarea is not
  // focused, so the keyboard stays down and the submit arrow stays in view.
  if (hint) {
    hint.addEventListener('click', function (e) {
      var use = e.target.closest ? e.target.closest('[data-accept-idea]') : null;
      if (!use || input.value.length > 0) return;
      acceptIdea();
    });
  }

  // Smooth scroll cue inside the bottom of the hero card
  var cue = document.getElementById('scrollCue');
  var below = document.getElementById('below-fold');
  if (cue && below) {
    cue.addEventListener('click', function () {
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
      goToApp(text);
    });
  });

  // Interactive micro-moments on Example App cards
  var slotGrid = document.querySelector('[data-booking-slots]');
  var slotStatus = document.querySelector('[data-booking-status]');
  if (slotGrid && slotStatus) {
    var slotBtns = slotGrid.querySelectorAll('button');
    slotBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        slotBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        slotStatus.textContent = 'Booked for ' + btn.textContent.trim();
      });
    });
  }

  var miniApprove = document.querySelector('[data-mini-approve]');
  if (miniApprove) {
    miniApprove.addEventListener('click', function () {
      var done = miniApprove.classList.toggle('is-done');
      miniApprove.textContent = done ? '✓ Approved' : 'Approve';
    });
  }

  // =========================================================================
  // Homepage Slack-Style Mini-Movies (IntersectionObserver + Clickable)
  // =========================================================================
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
    }, { threshold: 0.3 });
    io.observe(el);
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

  // ---- Mini-Movie 2: One Link, Two Views
  var movieViews = document.getElementById('movieViews');
  if (movieViews) {
    var roleBtns = movieViews.querySelectorAll('[data-view-role]');
    var vRows = movieViews.querySelectorAll('[data-vrow]');
    var vBudgets = movieViews.querySelectorAll('[data-vbudget]');
    var curRole = 'team';
    var viewsTimer = null;
    var viewsManual = false;

    function applyViewRole(role) {
      curRole = role;
      var guest = role === 'guest';
      roleBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-view-role') === role ? 'true' : 'false');
      });
      vRows.forEach(function (row) {
        var kind = row.getAttribute('data-vrow');
        row.classList.toggle('is-dim', guest && kind === 'internal');
        row.classList.toggle('is-focus', guest && kind === 'assigned');
      });
      vBudgets.forEach(function (el) {
        el.textContent = guest ? '🔒 Hidden' : el.getAttribute('data-vbudget');
        el.classList.toggle('is-locked', guest);
        el.classList.toggle('is-open', !guest);
      });
    }

    roleBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        viewsManual = true;
        if (viewsTimer) { clearInterval(viewsTimer); viewsTimer = null; }
        applyViewRole(b.getAttribute('data-view-role'));
      });
    });

    observeMovie(
      movieViews,
      function () {
        if (viewsManual) return;
        applyViewRole('team');
        viewsTimer = setInterval(function () {
          applyViewRole(curRole === 'team' ? 'guest' : 'team');
        }, 2700);
      },
      function () {
        if (viewsTimer) { clearInterval(viewsTimer); viewsTimer = null; }
      }
    );
  }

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

  // ---- Mini-Movie 4: AI Agent Teammate
  var movieAi = document.getElementById('movieAi');
  if (movieAi) {
    var aiPills = movieAi.querySelectorAll('[data-ai-host]');
    var aiStatuses = movieAi.querySelectorAll('[data-ai-status]');
    var aiConfirmText = document.getElementById('aiConfirmText');
    var aiConfirmBtn = document.getElementById('aiMovieConfirm');
    var aiReplay = movieAi.querySelector('[data-replay="ai"]');
    var aiHosts = ['Claude', 'ChatGPT', 'Codex', 'Gemini'];
    var aiHostIdx = 0;
    var aiTimers = [];
    var aiActive = false;

    function clearAiTimers() {
      aiTimers.forEach(clearTimeout);
      aiTimers = [];
    }

    function setAiHost(name) {
      aiPills.forEach(function (p, i) {
        var on = p.getAttribute('data-ai-host') === name;
        p.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) aiHostIdx = i;
      });
    }

    function setAiStep(step) {
      movieAi.setAttribute('data-step', String(step));
      var host = aiHosts[aiHostIdx % aiHosts.length];
      aiStatuses.forEach(function (el) {
        if (step >= 4) {
          el.textContent = '✓ Follow-up sent';
          el.className = 'pill pill-good';
        } else {
          el.textContent = el.getAttribute('data-ai-status');
          el.className = step >= 2 ? 'pill pill-gold' : 'pill';
        }
      });
      if (aiConfirmText) {
        aiConfirmText.textContent = step >= 4
          ? '3 follow-ups sent via ' + host
          : 'Draft 3 follow-ups via ' + host + '?';
      }
      if (aiConfirmBtn) {
        aiConfirmBtn.textContent = step >= 4 ? '✓ Done' : 'Confirm';
      }
    }

    function playAi() {
      clearAiTimers();
      setAiHost(aiHosts[aiHostIdx % aiHosts.length]);
      setAiStep(0);
      aiTimers.push(setTimeout(function () { setAiStep(1); }, 380));
      aiTimers.push(setTimeout(function () { setAiStep(2); }, 1180));
      aiTimers.push(setTimeout(function () { setAiStep(3); }, 2120));
      aiTimers.push(setTimeout(function () { setAiStep(4); }, 3350));
      aiTimers.push(setTimeout(function () {
        if (aiActive) {
          aiHostIdx = (aiHostIdx + 1) % aiHosts.length;
          playAi();
        }
      }, 6400));
    }

    aiPills.forEach(function (p) {
      p.addEventListener('click', function () {
        setAiHost(p.getAttribute('data-ai-host'));
        setAiStep(Number(movieAi.getAttribute('data-step') || '4'));
      });
    });

    if (aiConfirmBtn) {
      aiConfirmBtn.addEventListener('click', function () {
        clearAiTimers();
        setAiStep(4);
        if (!reduced) {
          aiTimers.push(setTimeout(function () {
            if (aiActive) {
              aiHostIdx = (aiHostIdx + 1) % aiHosts.length;
              playAi();
            }
          }, 3200));
        }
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

  resize();
  updateControls();
  tick();
})();

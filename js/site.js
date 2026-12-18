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
    'routes expenses to a manager for approval',
    'lets clients book a time and sends them reminders',
    'turns our Salesforce pipeline into a live dashboard',
    'collects requests through a form and assigns them to the team',
    'tracks candidates and interview feedback',
    'keeps stock levels and flags what is running low',
    'plans projects on a board with owners and due dates'
  ];

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      if (hasText) {
        hint.innerHTML = isAuthed()
          ? 'Press <kbd class="sharable-kbd">Enter</kbd> to start building in your workspace.'
          : 'Press <kbd class="sharable-kbd">Enter</kbd> to start. We&rsquo;ll keep your idea while you sign up.';
      } else {
        hint.innerHTML = 'Press <kbd class="sharable-kbd">Tab</kbd> to use this idea, or type your own.';
      }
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

  input.addEventListener('input', function () {
    resize();
    updateControls();
    if (input.value.length > 0 && timer) {
      clearTimeout(timer);
      timer = null;
    } else if (input.value.length === 0 && !timer) {
      tick();
    }
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && !e.shiftKey && input.value.length === 0) {
      e.preventDefault();
      input.value = TAKEN + currentIdea();
      resize();
      updateControls();
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.value.trim()) goToApp(input.value);
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value.trim()) goToApp(input.value);
  });

  // Smooth scroll cue inside the bottom of the hero card
  var cue = document.getElementById('scrollCue');
  var below = document.getElementById('below-fold');
  if (cue && below) {
    cue.addEventListener('click', function () {
      below.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  }

  // Example app cards on homepage: fill hero prompt & scroll up smoothly
  var exampleBtns = document.querySelectorAll('[data-use-prompt]');
  exampleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-use-prompt');
      if (!text) return;
      input.value = text;
      resize();
      updateControls();
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      var hero = document.querySelector('.hero-shell');
      if (hero) {
        hero.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
      setTimeout(function () { input.focus(); }, reduced ? 0 : 350);
    });
  });

  resize();
  updateControls();
  tick();
})();
